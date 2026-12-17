import type { QueueLaneCode, QueueLaneName } from '@crm/contracts/common';
import type { M24QueueBackpressureStateChangedEvent } from '@crm/contracts/c24';
import { sql } from 'kysely';
import type { ScopedDbTransactionRunner } from '../db/scoped-db-transaction-runner.js';
import type { DirectListenNotifyClient, ScopedDbContext } from '../db/types.js';
import { generateUuidV7, type WorkerLeaseIdentity } from '../db/worker-lease-identity.js';

export const LANE_CODE_TO_NAME: Readonly<Record<QueueLaneCode, QueueLaneName>> = {
  LANE_1_REALTIME_CRITICAL: 'REALTIME_CRITICAL',
  LANE_2_STANDARD_INTERACTIVE: 'STANDARD_INTERACTIVE',
  LANE_3_HEAVY_BATCH_BACKFILL: 'HEAVY_BATCH_BACKFILL',
};

export const LANE_NAME_TO_CODE: Readonly<Record<QueueLaneName, QueueLaneCode>> = {
  REALTIME_CRITICAL: 'LANE_1_REALTIME_CRITICAL',
  STANDARD_INTERACTIVE: 'LANE_2_STANDARD_INTERACTIVE',
  HEAVY_BATCH_BACKFILL: 'LANE_3_HEAVY_BATCH_BACKFILL',
};

export const DEFAULT_BACKPRESSURE_POLL_INTERVAL_MS = 2_000 as const;
export const DEFAULT_LANE1_LAG_THRESHOLD_MS = 500 as const;
export const DEFAULT_LANE3_THROTTLED_RATIO = 0.25 as const;

export interface ClaimedOutboxQueueItem {
  readonly id: string;
  readonly tenant_id: string;
  readonly workspace_id: string | null;
  readonly lane: QueueLaneName;
  readonly aggregate_type: string;
  readonly aggregate_id: string;
  readonly event_type: string;
  readonly schema_version: string;
  readonly payload_json: Record<string, unknown>;
  readonly retry_count: number;
  readonly idempotency_key: string;
  readonly correlation_id: string;
  readonly row_version: number;
}

export interface BackpressureEvaluationResult {
  readonly lane1OldestPendingAgeMs: number;
  readonly thresholdMs: number;
  readonly throttled: boolean;
  readonly lane3ThrottleRatio: number;
  readonly effectiveLane3Concurrency: number;
  readonly maxLane3Concurrency: number;
  readonly stateChanged: boolean;
  readonly emittedEvent: M24QueueBackpressureStateChangedEvent | null;
}

export interface PgQueueEngineOptions {
  readonly lane1Runner: ScopedDbTransactionRunner;
  readonly lane2Runner: ScopedDbTransactionRunner;
  readonly lane3Runner: ScopedDbTransactionRunner;
  readonly workerIdentity: WorkerLeaseIdentity;
  readonly lane1LagThresholdMs?: number;
  readonly backpressureIntervalMs?: number;
  readonly throttledLane3Ratio?: number;
  readonly pollMinJitterMs?: number;
  readonly pollMaxJitterMs?: number;
  readonly createDirectListenClient?: () => DirectListenNotifyClient;
  readonly onBackpressureChanged?: (
    event: M24QueueBackpressureStateChangedEvent,
  ) => Promise<void> | void;
}

/**
 * Shared-Kernel 3-Lane PostgreSQL Queue Engine (ADR-005 & ADR-010 §4, SL00-T08).
 *
 * Features:
 * - Isolated runner/pool per lane (`LANE_1`, `LANE_2`, `LANE_3`)
 * - `SELECT ... FOR UPDATE SKIP LOCKED` atomic lease claiming under 6-GUC FORCE RLS
 * - Optional direct TCP `LISTEN/NOTIFY` wake-up bypassing PgBouncer + jittered poll fallback (`250ms–1000ms`)
 * - 2-second Backpressure Monitor measuring `lane1_oldest_pending_age_ms`: when `> 500ms`,
 *   automatically throttles `LANE_3` concurrency down to `25%` (`throttle_ratio = 0.25`),
 *   persists to `queue_lane_configs`, and emits `M24.QueueBackpressureStateChanged`.
 */
export class PgQueueEngine {
  private readonly laneRunners: Record<QueueLaneCode, ScopedDbTransactionRunner>;
  private readonly workerIdentity: WorkerLeaseIdentity;
  private readonly lane1LagThresholdMs: number;
  private readonly backpressureIntervalMs: number;
  private readonly throttledLane3Ratio: number;
  private readonly pollMinJitterMs: number;
  private readonly pollMaxJitterMs: number;
  private readonly createDirectListenClient: (() => DirectListenNotifyClient) | undefined;
  private readonly onBackpressureChanged:
    | ((event: M24QueueBackpressureStateChangedEvent) => Promise<void> | void)
    | undefined;

  private currentLane3ThrottleRatio = 1.0;
  private lastKnownLane1AgeMs = 0;
  private backpressureTimer: ReturnType<typeof setInterval> | null = null;
  private listenClient: DirectListenNotifyClient | null = null;

  constructor(options: PgQueueEngineOptions) {
    this.laneRunners = {
      LANE_1_REALTIME_CRITICAL: options.lane1Runner,
      LANE_2_STANDARD_INTERACTIVE: options.lane2Runner,
      LANE_3_HEAVY_BATCH_BACKFILL: options.lane3Runner,
    };
    this.workerIdentity = options.workerIdentity;
    this.lane1LagThresholdMs = options.lane1LagThresholdMs ?? DEFAULT_LANE1_LAG_THRESHOLD_MS;
    this.backpressureIntervalMs =
      options.backpressureIntervalMs ?? DEFAULT_BACKPRESSURE_POLL_INTERVAL_MS;
    this.throttledLane3Ratio = options.throttledLane3Ratio ?? DEFAULT_LANE3_THROTTLED_RATIO;
    this.pollMinJitterMs = options.pollMinJitterMs ?? 250;
    this.pollMaxJitterMs = options.pollMaxJitterMs ?? 1_000;
    this.createDirectListenClient = options.createDirectListenClient;
    this.onBackpressureChanged = options.onBackpressureChanged;
  }

  public getRunnerForLane(lane: QueueLaneCode): ScopedDbTransactionRunner {
    return this.laneRunners[lane];
  }

  public getCurrentLane3ThrottleRatio(): number {
    return this.currentLane3ThrottleRatio;
  }

  public getLastKnownLane1AgeMs(): number {
    return this.lastKnownLane1AgeMs;
  }

  public computeJitteredPollDelayMs(): number {
    const span = Math.max(0, this.pollMaxJitterMs - this.pollMinJitterMs);
    return this.pollMinJitterMs + Math.floor(Math.random() * (span + 1));
  }

  public computeEffectiveConcurrency(lane: QueueLaneCode, maxConcurrency: number): number {
    if (lane === 'LANE_3_HEAVY_BATCH_BACKFILL') {
      return Math.max(1, Math.floor(maxConcurrency * this.currentLane3ThrottleRatio));
    }
    return Math.max(1, maxConcurrency);
  }

  /**
   * Claims a batch of ready events for a specific lane using `SELECT ... FOR UPDATE SKIP LOCKED`.
   */
  public async claimOutboxBatchSkipLocked(params: {
    ctx: ScopedDbContext;
    lane: QueueLaneCode;
    batchSize: number;
    leaseTtlSeconds?: number;
  }): Promise<ClaimedOutboxQueueItem[]> {
    const laneName = LANE_CODE_TO_NAME[params.lane];
    const leaseOwner = this.workerIdentity.asVarchar80();
    const leaseTtlSeconds = params.leaseTtlSeconds ?? 60;
    const effectiveLimit = this.computeEffectiveConcurrency(params.lane, params.batchSize);
    const runner = this.getRunnerForLane(params.lane);

    return runner.run(params.ctx, async ({ db }) => {
      const result = await sql<{
        id: string;
        tenant_id: string;
        workspace_id: string | null;
        lane: QueueLaneName;
        aggregate_type: string;
        aggregate_id: string;
        event_type: string;
        schema_version: string;
        payload_json: Record<string, unknown>;
        retry_count: number;
        idempotency_key: string;
        correlation_id: string;
        row_version: string | number;
      }>`
        WITH candidate AS (
          SELECT id
          FROM public.internal_outbox_events
          WHERE lane = ${laneName}
            AND (
              (status IN ('PENDING', 'RETRY_WAITING') AND next_attempt_at <= now())
              OR (status = 'LEASED' AND lease_expires_at IS NOT NULL AND lease_expires_at < now())
            )
          ORDER BY next_attempt_at ASC, created_at ASC
          FOR UPDATE SKIP LOCKED
          LIMIT ${effectiveLimit}
        )
        UPDATE public.internal_outbox_events e
        SET status = 'LEASED',
            lease_owner_id = ${leaseOwner},
            lease_expires_at = now() + (${leaseTtlSeconds} * interval '1 second'),
            updated_at = now(),
            updated_by = ${params.ctx.principalId}::uuid,
            row_version = e.row_version + 1
        FROM candidate
        WHERE e.id = candidate.id
        RETURNING
          e.id, e.tenant_id, e.workspace_id, e.lane, e.aggregate_type,
          e.aggregate_id, e.event_type, e.schema_version, e.payload_json,
          e.retry_count, e.idempotency_key, e.correlation_id, e.row_version
      `.execute(db);

      return result.rows.map((r) => ({
        ...r,
        row_version: Number(r.row_version),
      }));
    });
  }

  /**
   * Measures `lane1_oldest_pending_age_ms` directly in PostgreSQL (on `worker_lane1_pool`)
   * and dynamically adjusts `LANE_3` throttle_ratio (`0.25` when `> 500ms`, `1.00` when recovered).
   */
  public async evaluateBackpressureCycle(params: {
    ctx: ScopedDbContext;
    overrideLane1AgeMs?: number;
  }): Promise<BackpressureEvaluationResult> {
    const lane1Runner = this.getRunnerForLane('LANE_1_REALTIME_CRITICAL');

    const evaluation = await lane1Runner.run(params.ctx, async ({ db }) => {
      const cfgRows = await db
        .selectFrom('queue_lane_configs')
        .selectAll()
        .where('tenant_id', '=', params.ctx.tenantId)
        .execute();

      const lane1Cfg = cfgRows.find((r) => r.lane_code === 'LANE_1_REALTIME_CRITICAL');
      const lane3Cfg = cfgRows.find((r) => r.lane_code === 'LANE_3_HEAVY_BATCH_BACKFILL');

      const thresholdMs = lane1Cfg?.backpressure_lag_threshold_ms ?? this.lane1LagThresholdMs;
      const maxLane3Concurrency = lane3Cfg?.max_concurrency ?? 6;
      const previousRatio = lane3Cfg ? Number(lane3Cfg.throttle_ratio) : this.currentLane3ThrottleRatio;

      let lane1OldestPendingAgeMs = params.overrideLane1AgeMs;
      if (lane1OldestPendingAgeMs === undefined) {
        const ageRes = await sql<{ age_ms: string | number | null }>`
          SELECT COALESCE(
            FLOOR(EXTRACT(EPOCH FROM (now() - MIN(next_attempt_at))) * 1000),
            0
          ) AS age_ms
          FROM public.internal_outbox_events
          WHERE tenant_id = ${params.ctx.tenantId}::uuid
            AND lane = 'REALTIME_CRITICAL'
            AND status IN ('PENDING', 'RETRY_WAITING')
            AND next_attempt_at <= now()
        `.execute(db);
        lane1OldestPendingAgeMs = Math.max(0, Number(ageRes.rows[0]?.age_ms ?? 0));
      }

      const throttled = lane1OldestPendingAgeMs > thresholdMs;
      const targetRatio = throttled ? this.throttledLane3Ratio : 1.0;
      const targetCbState: 'CLOSED' | 'HALF_OPEN' = throttled ? 'HALF_OPEN' : 'CLOSED';
      const stateChanged = Math.abs(previousRatio - targetRatio) > 0.001;

      let emittedEvent: M24QueueBackpressureStateChangedEvent | null = null;

      if (lane3Cfg && stateChanged) {
        const updated = await db
          .updateTable('queue_lane_configs')
          .set({
            throttle_ratio: targetRatio.toFixed(2),
            circuit_breaker_state: targetCbState,
            updated_at: new Date(),
            updated_by: params.ctx.principalId,
            row_version: sql`row_version + 1`,
          })
          .where('id', '=', lane3Cfg.id)
          .returning(['id', 'row_version'])
          .executeTakeFirst();

        const nowIso = new Date().toISOString();
        const eventId = generateUuidV7();
        const aggVersion = Number(updated?.row_version ?? Number(lane3Cfg.row_version) + 1);

        emittedEvent = {
          event_id: eventId,
          event_type: 'M24.QueueBackpressureStateChanged',
          aggregate_type: 'QUEUE_LANE_CONFIG',
          aggregate_id: lane3Cfg.id,
          aggregate_version: aggVersion,
          schema_version: '1.0',
          tenant_id: params.ctx.tenantId,
          workspace_id: null,
          occurred_at: nowIso,
          correlation_id: params.ctx.correlationId,
          causation_id: null,
          payload: {
            lane_code: 'LANE_3_HEAVY_BATCH_BACKFILL',
            circuit_breaker_state: targetCbState,
            throttle_ratio: targetRatio,
            lane1_oldest_pending_age_ms: lane1OldestPendingAgeMs,
            changed_at: nowIso,
          },
        };

        await db
          .insertInto('internal_outbox_events')
          .values({
            id: eventId,
            tenant_id: params.ctx.tenantId,
            workspace_id: null,
            lane: 'STANDARD_INTERACTIVE',
            aggregate_type: 'QUEUE_LANE_CONFIG',
            aggregate_id: lane3Cfg.id,
            event_type: 'M24.QueueBackpressureStateChanged',
            schema_version: '1.0',
            payload_json: JSON.stringify(emittedEvent.payload),
            status: 'PENDING',
            idempotency_key: `m24-bp-${lane3Cfg.id}-v${aggVersion}`,
            correlation_id: params.ctx.correlationId,
            created_by: params.ctx.principalId,
            updated_by: params.ctx.principalId,
          })
          .onConflict((oc) => oc.columns(['tenant_id', 'idempotency_key']).doNothing())
          .execute();
      }

      this.currentLane3ThrottleRatio = targetRatio;
      this.lastKnownLane1AgeMs = lane1OldestPendingAgeMs;

      return {
        lane1OldestPendingAgeMs,
        thresholdMs,
        throttled,
        lane3ThrottleRatio: targetRatio,
        effectiveLane3Concurrency: Math.max(1, Math.floor(maxLane3Concurrency * targetRatio)),
        maxLane3Concurrency,
        stateChanged,
        emittedEvent,
      };
    });

    if (evaluation.emittedEvent && this.onBackpressureChanged) {
      await this.onBackpressureChanged(evaluation.emittedEvent);
    }

    return evaluation;
  }

  /**
   * Starts the 2-second backpressure monitor loop and optional direct-TCP LISTEN/NOTIFY listener.
   */
  public async startBackgroundMonitors(params: {
    ctxProvider: () => ScopedDbContext;
    onNotifyChannel?: (channel: string, payload: string | undefined) => void;
  }): Promise<void> {
    if (!this.backpressureTimer) {
      this.backpressureTimer = setInterval(() => {
        void this.evaluateBackpressureCycle({ ctx: params.ctxProvider() }).catch(() => {
          // Swallow transient poll error; next 2s cycle will retry
        });
      }, this.backpressureIntervalMs);
      this.backpressureTimer.unref();
    }

    if (this.createDirectListenClient && !this.listenClient) {
      const client = this.createDirectListenClient();
      await client.connect();
      client.on('notification', (msg) => {
        params.onNotifyChannel?.(msg.channel, msg.payload);
      });
      await client.query('LISTEN crm_queue_lane_realtime_critical');
      await client.query('LISTEN crm_queue_lane_standard_interactive');
      await client.query('LISTEN crm_queue_lane_heavy_batch_backfill');
      this.listenClient = client;
    }
  }

  public async stopBackgroundMonitors(): Promise<void> {
    if (this.backpressureTimer) {
      clearInterval(this.backpressureTimer);
      this.backpressureTimer = null;
    }
    if (this.listenClient) {
      try {
        await this.listenClient.end();
      } finally {
        this.listenClient = null;
      }
    }
  }
}
