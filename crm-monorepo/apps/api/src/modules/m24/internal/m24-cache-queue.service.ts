import { Inject, Injectable, type OnModuleInit } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import type { C23PlatformGovernanceOutboxPort } from '@crm/contracts/c23';
import {
  EnqueueInternalNotificationDispatchInputSchema,
  EnqueueQueueLaneTaskInputSchema,
  ExecuteDryRunAndCommitBulkCommandInputSchema,
  QueryOrInvalidatePermissionCacheInputSchema,
  type C24ProductivityCacheQueuePort,
  type EnqueueInternalNotificationDispatchInput,
  type EnqueueInternalNotificationDispatchOutput,
  type EnqueueQueueLaneTaskInput,
  type EnqueueQueueLaneTaskOutput,
  type ExecuteDryRunAndCommitBulkCommandInput,
  type ExecuteDryRunAndCommitBulkCommandOutput,
  type QueryOrInvalidatePermissionCacheInput,
  type QueryOrInvalidatePermissionCacheOutput,
} from '@crm/contracts/c24';
import { detectSensitiveDataClassesInText } from '@crm/policy';
import {
  generateUuidV7,
  LANE_CODE_TO_NAME,
  ScopedDbTransactionRunner,
  type ScopedDbContext,
} from '@crm/shared-kernel';
import { sql } from 'kysely';
import {
  DI_TOKENS,
  nonDisclosureNotFound,
  unprocessableError,
  type SecurityAlertSink,
} from '../../../common/index.js';

@Injectable()
export class M24CacheQueueService implements C24ProductivityCacheQueuePort, OnModuleInit {
  private c23Port: C23PlatformGovernanceOutboxPort | undefined;
  private alertSink: SecurityAlertSink | undefined;

  constructor(
    @Inject(DI_TOKENS.SCOPED_DB_RUNNER)
    private readonly dbRunner: ScopedDbTransactionRunner,
    @Inject(ModuleRef)
    private readonly moduleRef: ModuleRef,
  ) {}

  public onModuleInit(): void {
    try {
      this.c23Port = this.moduleRef.get<C23PlatformGovernanceOutboxPort>(DI_TOKENS.C23_PORT, {
        strict: false,
      });
    } catch {
      this.c23Port = undefined;
    }
    try {
      this.alertSink = this.moduleRef.get<SecurityAlertSink>(DI_TOKENS.SECURITY_ALERT_SINK, {
        strict: false,
      });
    } catch {
      this.alertSink = undefined;
    }
  }

  private buildSystemCtx(
    tenantId: string,
    workspaceId: string | null,
    principalId: string,
    correlationId: string,
  ): ScopedDbContext {
    return {
      tenantId,
      workspaceId,
      workspaceType: 'SYSTEM',
      principalId,
      permissionVersion: 1,
      actingMode: 'SYSTEM_WORKER',
      correlationId,
    };
  }

  public async executeDryRunAndCommitBulkCommand(
    input: ExecuteDryRunAndCommitBulkCommandInput,
  ): Promise<ExecuteDryRunAndCommitBulkCommandOutput> {
    const parsed = ExecuteDryRunAndCommitBulkCommandInputSchema.parse(input);
    // ENABLE_M24_BULK_ACTIONS is strictly OFF in SL00 (deferred to SL03 per SL00 §2.3 & RV20)
    throw nonDisclosureNotFound(parsed.correlation_id, 'CAPABILITY_DISABLED');
  }

  /**
   * C24-P02: Enqueues internal notification with `UNIQUE NULLS NOT DISTINCT` dedup & PII guard.
   */
  public async enqueueInternalNotificationDispatch(
    input: EnqueueInternalNotificationDispatchInput,
  ): Promise<EnqueueInternalNotificationDispatchOutput> {
    const parsed = EnqueueInternalNotificationDispatchInputSchema.parse(input);

    // Block raw CCCD/Bank/Payroll/Phone/Email leakage inside notification titles (`C24 §1`)
    const detectedPii = detectSensitiveDataClassesInText(parsed.title_redacted);
    if (detectedPii.length > 0) {
      throw unprocessableError(
        'NOTIFICATION_PII_REDACTION_VIOLATION',
        `Notification title_redacted contains unredacted sensitive data (${detectedPii.join(', ')})`,
        { correlationId: parsed.correlation_id },
      );
    }

    const ctx = this.buildSystemCtx(
      parsed.tenant_id,
      parsed.workspace_id,
      parsed.recipient_id,
      parsed.correlation_id,
    );

    return this.dbRunner.run(ctx, async ({ db }) => {
      const existing = await db
        .selectFrom('internal_notifications')
        .select(['id', 'status'])
        .where('tenant_id', '=', parsed.tenant_id)
        .where('dedup_key', '=', parsed.dedup_key)
        .where((eb) =>
          parsed.workspace_id === null
            ? eb('workspace_id', 'is', null)
            : eb('workspace_id', '=', parsed.workspace_id),
        )
        .executeTakeFirst();

      if (existing) {
        return {
          notification_id: existing.id,
          recipient_id: parsed.recipient_id,
          status: 'DUPLICATE_DEDUP_NOOP' as const,
          scheduled_deliver_at: null,
          requires_acl_recheck_on_open: true as const,
          idempotent_replay: true,
          correlation_id: parsed.correlation_id,
          schema_version: '1.0' as const,
        };
      }

      const inserted = await db
        .insertInto('internal_notifications')
        .values({
          tenant_id: parsed.tenant_id,
          workspace_id: parsed.workspace_id,
          recipient_id: parsed.recipient_id,
          source_module: parsed.source_module,
          source_event_id: parsed.source_event_id,
          source_resource_type: parsed.source_resource_type,
          source_resource_id: parsed.source_resource_id,
          priority_tier: parsed.priority_tier,
          title_redacted: parsed.title_redacted,
          deep_link_ref: parsed.deep_link_ref,
          dedup_key: parsed.dedup_key,
          status: 'PENDING',
          expires_at: new Date(parsed.expires_at),
          created_by: parsed.recipient_id,
          updated_by: parsed.recipient_id,
        })
        .returning(['id', 'next_attempt_at'])
        .executeTakeFirstOrThrow();

      return {
        notification_id: inserted.id,
        recipient_id: parsed.recipient_id,
        status: 'PENDING' as const,
        scheduled_deliver_at: new Date(inserted.next_attempt_at).toISOString(),
        requires_acl_recheck_on_open: true as const,
        idempotent_replay: false,
        correlation_id: parsed.correlation_id,
        schema_version: '1.0' as const,
      };
    });
  }

  /**
   * C24-P03 (`M24-F06`, `ADR-003`, `INV-25`, `SL00-T05`, `SL00-T08`):
   * - Monotonic `MAX(permission_version)` against out-of-order events (`IGNORED_OUT_OF_ORDER`).
   * - DR Rollback Guard: ALWAYS verifies against authoritative Primary DB `M14.Principal_Permission_Versions`
   *   when `authoritative_db_version` is absent or cache missed, returning `BLOCK_DR_ROLLBACK_401`
   *   (`requires_primary_db_reload: false`, `requires_session_revoke_401: true`) when `client > db`.
   * - Full DR cache wipe (`WIPE_ALL_DR_RESET`).
   */
  public async queryOrInvalidatePermissionCache(
    input: QueryOrInvalidatePermissionCacheInput,
  ): Promise<QueryOrInvalidatePermissionCacheOutput> {
    const parsed = QueryOrInvalidatePermissionCacheInputSchema.parse(input);
    const nowIso = new Date().toISOString();
    const actorId = parsed.principal_id ?? '00000000-0000-4000-8000-000000000002';
    const ctx = this.buildSystemCtx(parsed.tenant_id, null, actorId, parsed.correlation_id);

    if (parsed.operation === 'WIPE_ALL_DR_RESET') {
      const wiped = await this.dbRunner.run(ctx, async ({ db }) => {
        const deleted = await db
          .deleteFrom('permission_cache_versions')
          .where('tenant_id', '=', parsed.tenant_id)
          .returning(['id'])
          .execute();
        return deleted.length;
      });

      return {
        cache_status: 'DR_CACHE_WIPED',
        principal_type: null,
        principal_id: null,
        effective_cache_version: null,
        effective_acl_epoch: parsed.acl_epoch,
        requires_primary_db_reload: true,
        requires_session_revoke_401: false,
        wiped_entries_count: wiped,
        evaluated_at: nowIso,
        correlation_id: parsed.correlation_id,
        schema_version: '1.0',
      };
    }

    const principalType = parsed.principal_type!;
    const principalId = parsed.principal_id!;

    if (parsed.operation === 'INVALIDATE_AND_BUMP_MIRROR') {
      const incomingVersion = parsed.observed_permission_version ?? 1;
      const incomingEpoch = parsed.acl_epoch ?? 1;

      return this.dbRunner.run(ctx, async ({ db }) => {
        const current = await db
          .selectFrom('permission_cache_versions')
          .selectAll()
          .where('tenant_id', '=', parsed.tenant_id)
          .where('principal_type', '=', principalType)
          .where('principal_id', '=', principalId)
          .executeTakeFirst();

        if (!current) {
          await db
            .insertInto('permission_cache_versions')
            .values({
              tenant_id: parsed.tenant_id,
              principal_type: principalType,
              principal_id: principalId,
              permission_version: String(incomingVersion),
              acl_epoch: String(incomingEpoch),
              cache_status: 'VALID',
              created_by: actorId,
              updated_by: actorId,
            })
            .execute();

          return {
            cache_status: 'MONOTONIC_UPDATED' as const,
            principal_type: principalType,
            principal_id: principalId,
            effective_cache_version: incomingVersion,
            effective_acl_epoch: incomingEpoch,
            requires_primary_db_reload: false,
            requires_session_revoke_401: false,
            wiped_entries_count: null,
            evaluated_at: nowIso,
            correlation_id: parsed.correlation_id,
            schema_version: '1.0' as const,
          };
        }

        const currentVer = Number(current.permission_version);
        const currentEpoch = Number(current.acl_epoch);

        // Out-of-order guard: strictly keep MAX(permission_version) & MAX(acl_epoch) (`SL00-T08`)
        if (incomingEpoch < currentEpoch || (incomingEpoch === currentEpoch && incomingVersion <= currentVer)) {
          return {
            cache_status: 'IGNORED_OUT_OF_ORDER' as const,
            principal_type: principalType,
            principal_id: principalId,
            effective_cache_version: currentVer,
            effective_acl_epoch: currentEpoch,
            requires_primary_db_reload: false,
            requires_session_revoke_401: false,
            wiped_entries_count: null,
            evaluated_at: nowIso,
            correlation_id: parsed.correlation_id,
            schema_version: '1.0' as const,
          };
        }

        await db
          .updateTable('permission_cache_versions')
          .set({
            permission_version: String(incomingVersion),
            acl_epoch: String(Math.max(currentEpoch, incomingEpoch)),
            cache_status: 'VALID',
            synced_at: new Date(),
            updated_at: new Date(),
            updated_by: actorId,
            row_version: sql`row_version + 1`,
          })
          .where('id', '=', current.id)
          .execute();

        return {
          cache_status: 'MONOTONIC_UPDATED' as const,
          principal_type: principalType,
          principal_id: principalId,
          effective_cache_version: incomingVersion,
          effective_acl_epoch: Math.max(currentEpoch, incomingEpoch),
          requires_primary_db_reload: false,
          requires_session_revoke_401: false,
          wiped_entries_count: null,
          evaluated_at: nowIso,
          correlation_id: parsed.correlation_id,
          schema_version: '1.0' as const,
        };
      });
    }

    // Operation: QUERY_VERSION — Check authoritative Primary DB version against client_permission_version
    const outcome = await this.dbRunner.run(ctx, async ({ db }) => {
      const cacheRow = await db
        .selectFrom('permission_cache_versions')
        .selectAll()
        .where('tenant_id', '=', parsed.tenant_id)
        .where('principal_type', '=', principalType)
        .where('principal_id', '=', principalId)
        .executeTakeFirst();

      let authoritativeDbVersion = parsed.authoritative_db_version;
      let authoritativeEpoch = cacheRow ? Number(cacheRow.acl_epoch) : 1;

      if (authoritativeDbVersion === null) {
        // Fallback read to Primary DB M14.Principal_Permission_Versions (ADR-003 & C24 §2.3)
        const primary = await db
          .selectFrom('principal_permission_versions')
          .select(['permission_version', 'acl_epoch'])
          .where('tenant_id', '=', parsed.tenant_id)
          .where('principal_type', '=', principalType)
          .where('principal_id', '=', principalId)
          .executeTakeFirst();
        if (primary) {
          authoritativeDbVersion = Number(primary.permission_version);
          authoritativeEpoch = Number(primary.acl_epoch);
        }
      }

      if (
        parsed.client_permission_version !== null &&
        authoritativeDbVersion !== null &&
        parsed.client_permission_version > authoritativeDbVersion
      ) {
        return {
          cache_status: 'BLOCK_DR_ROLLBACK_401' as const,
          principal_type: principalType,
          principal_id: principalId,
          effective_cache_version: authoritativeDbVersion,
          effective_acl_epoch: authoritativeEpoch,
          requires_primary_db_reload: false,
          requires_session_revoke_401: true,
          wiped_entries_count: null,
          evaluated_at: nowIso,
          correlation_id: parsed.correlation_id,
          schema_version: '1.0' as const,
        };
      }

      if (!cacheRow || cacheRow.cache_status === 'INVALIDATED') {
        return {
          cache_status: 'MISS_FALLBACK_PRIMARY_DB' as const,
          principal_type: principalType,
          principal_id: principalId,
          effective_cache_version: authoritativeDbVersion,
          effective_acl_epoch: authoritativeEpoch,
          requires_primary_db_reload: true,
          requires_session_revoke_401: false,
          wiped_entries_count: null,
          evaluated_at: nowIso,
          correlation_id: parsed.correlation_id,
          schema_version: '1.0' as const,
        };
      }

      const cachedVer = Number(cacheRow.permission_version);
      if (
        (parsed.client_permission_version !== null && parsed.client_permission_version < cachedVer) ||
        (authoritativeDbVersion !== null && cachedVer < authoritativeDbVersion)
      ) {
        return {
          cache_status: 'STALE_INVALIDATED' as const,
          principal_type: principalType,
          principal_id: principalId,
          effective_cache_version: authoritativeDbVersion ?? cachedVer,
          effective_acl_epoch: authoritativeEpoch,
          requires_primary_db_reload: true,
          requires_session_revoke_401: false,
          wiped_entries_count: null,
          evaluated_at: nowIso,
          correlation_id: parsed.correlation_id,
          schema_version: '1.0' as const,
        };
      }

      return {
        cache_status: 'HIT' as const,
        principal_type: principalType,
        principal_id: principalId,
        effective_cache_version: cachedVer,
        effective_acl_epoch: Number(cacheRow.acl_epoch),
        requires_primary_db_reload: false,
        requires_session_revoke_401: false,
        wiped_entries_count: null,
        evaluated_at: nowIso,
        correlation_id: parsed.correlation_id,
        schema_version: '1.0' as const,
      };
    });

    if (outcome.cache_status === 'BLOCK_DR_ROLLBACK_401' && this.alertSink) {
      await this.alertSink
        .raiseHardAlert({
          tenantId: parsed.tenant_id,
          workspaceId: null,
          actorId: principalId,
          alertCode: 'BLOCK_DR_ROLLBACK_401',
          severity: 'CRITICAL',
          sourceModule: 'M24',
          evidenceSummary: {
            client_permission_version: parsed.client_permission_version,
            authoritative_db_version: outcome.effective_cache_version,
          },
          dedupBucketKey: `dr-rollback-401:${parsed.tenant_id}:${principalId}`,
          correlationId: parsed.correlation_id,
        })
        .catch(() => {});
    }

    return outcome;
  }

  /**
   * C24-P04 (`M24-F07`, `ADR-010 §4`, `SL00-T08`):
   * Enqueues tasks into the 3 isolated PG lanes & enforces Lane 3 Backpressure (25% when Lane 1 > 500ms).
   */
  public async enqueueQueueLaneTask(
    input: EnqueueQueueLaneTaskInput,
  ): Promise<EnqueueQueueLaneTaskOutput> {
    const parsed = EnqueueQueueLaneTaskInputSchema.parse(input);
    const actorId = parsed.actor_id ?? '00000000-0000-4000-8000-000000000002';
    const ctx = this.buildSystemCtx(parsed.tenant_id, parsed.workspace_id, actorId, parsed.correlation_id);

    const laneEval = await this.dbRunner.run(ctx, async ({ db }) => {
      const laneConfigs = await db
        .selectFrom('queue_lane_configs')
        .selectAll()
        .where('tenant_id', '=', parsed.tenant_id)
        .execute();

      const lane1Cfg = laneConfigs.find((l) => l.lane_code === 'LANE_1_REALTIME_CRITICAL');
      const targetCfg = laneConfigs.find((l) => l.lane_code === parsed.lane_code);
      const thresholdMs = lane1Cfg?.backpressure_lag_threshold_ms ?? 500;

      const ageRes = await sql<{ age_ms: string | number | null }>`
        SELECT COALESCE(
          FLOOR(EXTRACT(EPOCH FROM (now() - MIN(next_attempt_at))) * 1000),
          0
        ) AS age_ms
        FROM public.internal_outbox_events
        WHERE tenant_id = ${parsed.tenant_id}::uuid
          AND lane = 'REALTIME_CRITICAL'
          AND status IN ('PENDING', 'RETRY_WAITING')
          AND next_attempt_at <= now()
      `.execute(db);

      const lane1AgeMs = Math.max(0, Number(ageRes.rows[0]?.age_ms ?? 0));
      const shouldThrottleLane3 =
        parsed.lane_code === 'LANE_3_HEAVY_BATCH_BACKFILL' && lane1AgeMs > thresholdMs;

      if (targetCfg?.circuit_breaker_state === 'OPEN') {
        return {
          backpressure: 'REJECTED_CIRCUIT_OPEN' as const,
          lane1AgeMs,
          estimatedDelayMs: 60_000,
        };
      }

      if (shouldThrottleLane3 && targetCfg && Number(targetCfg.throttle_ratio) > 0.25) {
        await db
          .updateTable('queue_lane_configs')
          .set({
            throttle_ratio: '0.25',
            circuit_breaker_state: 'HALF_OPEN',
            updated_at: new Date(),
            updated_by: actorId,
            row_version: sql`row_version + 1`,
          })
          .where('id', '=', targetCfg.id)
          .execute();
      }

      return {
        backpressure: shouldThrottleLane3 ? ('THROTTLED_DEFERRED' as const) : ('ACCEPTED' as const),
        lane1AgeMs,
        estimatedDelayMs: shouldThrottleLane3 ? 2_000 : 0,
      };
    });

    const jobId = generateUuidV7();
    let outboxId = jobId;
    let idempotentReplay = false;

    if (this.c23Port && laneEval.backpressure !== 'REJECTED_CIRCUIT_OPEN') {
      const published = await this.c23Port.publishInternalOutboxEvent({
        tenant_id: parsed.tenant_id,
        workspace_id: parsed.workspace_id,
        lane: LANE_CODE_TO_NAME[parsed.lane_code],
        aggregate_type: 'QUEUE_LANE_CONFIG',
        aggregate_id: jobId,
        aggregate_version: 1,
        event_type: 'M24.QueueBackpressureStateChanged',
        envelope_schema_version: '1.0',
        contract_version: '1.0',
        payload_json: {
          task_type: parsed.task_type,
          lane_code: parsed.lane_code,
          payload_ref: parsed.payload_ref,
          priority_weight: parsed.priority_weight,
          backpressure_applied: laneEval.backpressure,
        },
        idempotency_key: `m24-lane-${parsed.lane_code}-${parsed.idempotency_key}`,
        correlation_id: parsed.correlation_id,
        causation_id: null,
        available_at:
          laneEval.estimatedDelayMs > 0
            ? new Date(Date.now() + laneEval.estimatedDelayMs).toISOString()
            : null,
      });
      outboxId = published.outbox_event_id;
      idempotentReplay = published.idempotent_replay;
    }

    return {
      queued_job_id: outboxId,
      assigned_lane: parsed.lane_code,
      backpressure_applied: laneEval.backpressure,
      lane1_oldest_pending_age_ms: laneEval.lane1AgeMs,
      estimated_delay_ms: laneEval.estimatedDelayMs,
      idempotent_replay: idempotentReplay,
      queued_at: new Date().toISOString(),
      correlation_id: parsed.correlation_id,
      schema_version: '1.0',
    };
  }

  public async listQueueLanesAndNotifications(ctx: ScopedDbContext) {
    return this.dbRunner.run(ctx, async ({ db }) => {
      const [lanes, notifications, cacheVersions] = await Promise.all([
        db
          .selectFrom('queue_lane_configs')
          .selectAll()
          .where('tenant_id', '=', ctx.tenantId)
          .orderBy('lane_code', 'asc')
          .execute(),
        db
          .selectFrom('internal_notifications')
          .selectAll()
          .where('tenant_id', '=', ctx.tenantId)
          .orderBy('created_at', 'desc')
          .limit(30)
          .execute(),
        db
          .selectFrom('permission_cache_versions')
          .selectAll()
          .where('tenant_id', '=', ctx.tenantId)
          .orderBy('updated_at', 'desc')
          .limit(30)
          .execute(),
      ]);
      return {
        queue_lane_configs: lanes,
        internal_notifications: notifications,
        permission_cache_versions: cacheVersions,
      };
    });
  }
}
