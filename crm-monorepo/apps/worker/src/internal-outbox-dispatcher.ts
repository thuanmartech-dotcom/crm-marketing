import type { QueueLaneCode } from '@crm/contracts/common';
import { redactStructuredObject } from '@crm/policy';
import {
  generateUuidV7,
  PgQueueEngine,
  ScopedDbTransactionRunner,
  type ClaimedOutboxQueueItem,
  type ScopedDbContext,
} from '@crm/shared-kernel';
import { sql } from 'kysely';

export type OutboxEventHandler = (
  event: ClaimedOutboxQueueItem,
  ctx: ScopedDbContext,
) => Promise<void>;

/**
 * Consumer-side idempotency store (SL00-T12).
 * Guarantees that if a worker crashes AFTER executing side effects and BEFORE ACK (`PUBLISHED`),
 * the next worker reclaiming the expired lease does not execute duplicate side effects.
 */
export interface ConsumerDedupStore {
  hasProcessed(consumerName: string, tenantId: string, idempotencyKey: string): Promise<boolean>;
  markProcessed(consumerName: string, tenantId: string, idempotencyKey: string): Promise<void>;
}

export class InMemoryConsumerDedupStore implements ConsumerDedupStore {
  private readonly processed = new Set<string>();

  public async hasProcessed(
    consumerName: string,
    tenantId: string,
    idempotencyKey: string,
  ): Promise<boolean> {
    return this.processed.has(`${consumerName}:${tenantId}:${idempotencyKey}`);
  }

  public async markProcessed(
    consumerName: string,
    tenantId: string,
    idempotencyKey: string,
  ): Promise<void> {
    this.processed.add(`${consumerName}:${tenantId}:${idempotencyKey}`);
  }

  public size(): number {
    return this.processed.size;
  }
}

export interface OutboxDispatchBatchResult {
  readonly claimedCount: number;
  readonly publishedCount: number;
  readonly deduplicatedCount: number;
  readonly retriedCount: number;
  readonly dlqCount: number;
}

/**
 * M23-F12 Internal Outbox Dispatcher running on isolated worker lane pools (`ADR-010 §4`, `SL00-T12`).
 */
export class InternalOutboxDispatcher {
  private readonly handlers = new Map<string, OutboxEventHandler>();

  constructor(
    private readonly queueEngine: PgQueueEngine,
    private readonly workerLeaseOwnerId: string,
    private readonly consumerName: string = 'sl00-default-consumer',
    private readonly dedupStore: ConsumerDedupStore = new InMemoryConsumerDedupStore(),
    private readonly maxRetries: number = 3,
  ) {
    this.registerBuiltInSl00Handlers();
  }

  public registerHandler(eventType: string, handler: OutboxEventHandler): void {
    this.handlers.set(eventType, handler);
  }

  private registerBuiltInSl00Handlers(): void {
    // 1. M14.PermissionVersionBumped -> Monotonic MAX upsert into M24.Permission_Cache_Versions (SL00-T08)
    this.handlers.set('M14.PermissionVersionBumped', async (event, ctx) => {
      const payload = event.payload_json;
      const principalId =
        typeof payload['principal_id'] === 'string' ? payload['principal_id'] : null;
      const principalType =
        typeof payload['principal_type'] === 'string' ? payload['principal_type'] : 'USER';
      const newVersion = Number(payload['new_permission_version'] ?? 0);
      const aclEpoch = Number(payload['acl_epoch'] ?? 1);
      if (!principalId || !Number.isFinite(newVersion) || newVersion < 1) {
        return;
      }

      const runner = this.queueEngine.getRunnerForLane('LANE_1_REALTIME_CRITICAL');
      await runner.run(ctx, async ({ db }) => {
        await sql`
          INSERT INTO public.permission_cache_versions (
            tenant_id, workspace_id, principal_type, principal_id,
            acl_epoch, permission_version, cache_status, synced_at,
            created_by, updated_by
          ) VALUES (
            ${event.tenant_id}::uuid,
            ${event.workspace_id}::uuid,
            ${principalType}::varchar,
            ${principalId}::uuid,
            ${aclEpoch}::bigint,
            ${newVersion}::bigint,
            'WARM',
            now(),
            ${ctx.principalId}::uuid,
            ${ctx.principalId}::uuid
          )
          ON CONFLICT (tenant_id, principal_type, principal_id)
          DO UPDATE SET
            acl_epoch = GREATEST(public.permission_cache_versions.acl_epoch, EXCLUDED.acl_epoch),
            permission_version = GREATEST(public.permission_cache_versions.permission_version, EXCLUDED.permission_version),
            cache_status = 'WARM',
            synced_at = now(),
            updated_at = now(),
            updated_by = EXCLUDED.updated_by,
            row_version = public.permission_cache_versions.row_version + 1
        `.execute(db);
      });
    });

    // 2. M14.UserOffboardingLocked -> Revoke active User_Sessions on OFFBOARD (SL00-T11)
    this.handlers.set('M14.UserOffboardingLocked', async (event, ctx) => {
      const payload = event.payload_json;
      if (payload['case_type'] !== 'OFFBOARD') {
        return;
      }
      const userId = typeof payload['user_id'] === 'string' ? payload['user_id'] : null;
      if (!userId) return;

      const runner = this.queueEngine.getRunnerForLane('LANE_1_REALTIME_CRITICAL');
      await runner.run(ctx, async ({ db }) => {
        await db
          .updateTable('user_sessions')
          .set({
            status: 'REVOKED',
            revoked_at: new Date(),
            revoked_reason: 'OFFBOARD_EVENT_LOCK',
            pwa_offline_cache_epoch: sql`pwa_offline_cache_epoch + 1`,
            updated_at: new Date(),
            updated_by: ctx.principalId,
            row_version: sql`row_version + 1`,
          })
          .where('tenant_id', '=', event.tenant_id)
          .where('user_id', '=', userId)
          .where('status', '=', 'ACTIVE')
          .execute();
      });
    });
  }

  public async dispatchBatch(params: {
    tenantId: string;
    workspaceId: string | null;
    actorId: string;
    lane: QueueLaneCode;
    batchSize?: number;
    leaseTtlSeconds?: number;
    /** Optional fault-injection hook for SL00-T12 crash-after-side-effect-before-ACK testing. */
    afterHandlerBeforeAck?: (event: ClaimedOutboxQueueItem) => Promise<void>;
  }): Promise<OutboxDispatchBatchResult> {
    const correlationId = generateUuidV7();
    const scopeCtx: ScopedDbContext = {
      tenantId: params.tenantId,
      workspaceId: params.workspaceId,
      workspaceType: params.workspaceId ? 'AGENCY' : 'SYSTEM',
      principalId: params.actorId,
      permissionVersion: 1,
      actingMode: 'SYSTEM_WORKER',
      correlationId,
    };

    const runner = this.queueEngine.getRunnerForLane(params.lane);
    const claimed = await this.queueEngine.claimOutboxBatchSkipLocked({
      ctx: scopeCtx,
      lane: params.lane,
      batchSize: params.batchSize ?? 10,
      ...(params.leaseTtlSeconds !== undefined ? { leaseTtlSeconds: params.leaseTtlSeconds } : {}),
    });

    let publishedCount = 0;
    let deduplicatedCount = 0;
    let retriedCount = 0;
    let dlqCount = 0;

    for (const event of claimed) {
      const eventCtx: ScopedDbContext = {
        ...scopeCtx,
        workspaceId: event.workspace_id,
        workspaceType: event.workspace_id ? 'AGENCY' : 'SYSTEM',
        correlationId: event.correlation_id,
      };

      const alreadyProcessed = await this.dedupStore.hasProcessed(
        this.consumerName,
        event.tenant_id,
        event.idempotency_key,
      );

      if (alreadyProcessed) {
        await this.markPublished(runner, eventCtx, event.id);
        deduplicatedCount++;
        publishedCount++;
        continue;
      }

      const handler = this.handlers.get(event.event_type);
      try {
        if (handler) {
          await handler(event, eventCtx);
        }
        await this.dedupStore.markProcessed(
          this.consumerName,
          event.tenant_id,
          event.idempotency_key,
        );

        if (params.afterHandlerBeforeAck) {
          await params.afterHandlerBeforeAck(event);
        }

        await this.markPublished(runner, eventCtx, event.id);
        publishedCount++;
      } catch (err) {
        const errMessage = err instanceof Error ? err.message : 'OUTBOX_HANDLER_ERROR';
        if (errMessage === 'SIMULATED_WORKER_CRASH_BEFORE_ACK') {
          throw err;
        }

        const nextRetry = event.retry_count + 1;
        if (nextRetry >= this.maxRetries) {
          await this.moveToDlq(runner, eventCtx, event, nextRetry, errMessage);
          dlqCount++;
        } else {
          await this.requeueForRetry(runner, eventCtx, event, nextRetry);
          retriedCount++;
        }
      }
    }

    return {
      claimedCount: claimed.length,
      publishedCount,
      deduplicatedCount,
      retriedCount,
      dlqCount,
    };
  }

  private async markPublished(
    runner: ScopedDbTransactionRunner,
    ctx: ScopedDbContext,
    eventId: string,
  ): Promise<void> {
    await runner.run(ctx, async ({ db }) => {
      await db
        .updateTable('internal_outbox_events')
        .set({
          status: 'PUBLISHED',
          lease_owner_id: null,
          lease_expires_at: null,
          updated_at: new Date(),
          updated_by: ctx.principalId,
          row_version: sql`row_version + 1`,
        })
        .where('id', '=', eventId)
        .where('lease_owner_id', '=', this.workerLeaseOwnerId)
        .execute();
    });
  }

  private async requeueForRetry(
    runner: ScopedDbTransactionRunner,
    ctx: ScopedDbContext,
    event: ClaimedOutboxQueueItem,
    nextRetryCount: number,
  ): Promise<void> {
    const backoffSeconds = Math.min(60, Math.pow(2, nextRetryCount) * 2);
    const nextAttempt = new Date(Date.now() + backoffSeconds * 1000);
    await runner.run(ctx, async ({ db }) => {
      await db
        .updateTable('internal_outbox_events')
        .set({
          status: 'RETRY_WAITING',
          retry_count: nextRetryCount,
          lease_owner_id: null,
          lease_expires_at: null,
          next_attempt_at: nextAttempt,
          updated_at: new Date(),
          updated_by: ctx.principalId,
          row_version: sql`row_version + 1`,
        })
        .where('id', '=', event.id)
        .where('lease_owner_id', '=', this.workerLeaseOwnerId)
        .execute();
    });
  }

  private async moveToDlq(
    runner: ScopedDbTransactionRunner,
    ctx: ScopedDbContext,
    event: ClaimedOutboxQueueItem,
    retryCount: number,
    reason: string,
  ): Promise<void> {
    const redactedPayload = redactStructuredObject(event.payload_json);
    await runner.run(ctx, async ({ db }) => {
      await db
        .insertInto('internal_dead_letter_queue')
        .values({
          tenant_id: event.tenant_id,
          workspace_id: event.workspace_id,
          outbox_event_id: event.id,
          lane: event.lane,
          event_type: event.event_type,
          payload_redacted_json: JSON.stringify(redactedPayload),
          failure_reason_code: 'MAX_RETRIES_EXCEEDED',
          failure_detail_redacted: reason.slice(0, 500),
          retry_count: retryCount,
          status: 'OPEN',
          created_by: ctx.principalId,
          updated_by: ctx.principalId,
        })
        .onConflict((oc) => oc.columns(['tenant_id', 'outbox_event_id']).doNothing())
        .execute();

      await db
        .updateTable('internal_outbox_events')
        .set({
          status: 'DEAD_LETTERED',
          retry_count: retryCount,
          lease_owner_id: null,
          lease_expires_at: null,
          updated_at: new Date(),
          updated_by: ctx.principalId,
          row_version: sql`row_version + 1`,
        })
        .where('id', '=', event.id)
        .execute();
    });
  }
}
