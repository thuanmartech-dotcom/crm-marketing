import {
  DbPoolRegistry,
  generateUuidV7,
  PgQueueEngine,
  ScopedDbTransactionRunner,
  WorkerLeaseIdentity,
  type BackpressureEvaluationResult,
  type ScopedDbContext,
} from '@crm/shared-kernel';
import { BreakGlassExpiryWorker } from './break-glass-expiry-worker.js';
import {
  InMemoryConsumerDedupStore,
  InternalOutboxDispatcher,
  type ConsumerDedupStore,
} from './internal-outbox-dispatcher.js';
import { PrivacyErasureLane3Worker } from './privacy-erasure-worker.js';
import { OutboundIntentReaperWorker } from './reaper-worker.js';

export interface Sl00WorkerRuntimeOptions {
  readonly poolRegistry: DbPoolRegistry;
  readonly workerName?: string;
  readonly dedupStore?: ConsumerDedupStore;
  readonly backpressureThresholdMs?: number;
  readonly backpressureIntervalMs?: number;
}

/**
 * SL00 Unified 3-Lane PG Worker Runtime (`ADR-010 §2 & §4`):
 * - `worker_lane1_pool`: Lane 1 (`REALTIME_CRITICAL`)
 * - `worker_lane2_pool`: Lane 2 (`STANDARD_INTERACTIVE` + 8-Branch Reaper + Break-Glass Expiry)
 * - `worker_lane3_pool`: Lane 3 (`HEAVY_BATCH_BACKFILL`, auto-throttled to `25%` when Lane 1 age > 500ms)
 * - `privacy_erasure_pool`: `INV-27` Lane 3 Multi-Subject PII Erasure (`privacy_erasure_system_role`)
 * - Direct TCP `LISTEN/NOTIFY` bypass client (no PgBouncer)
 */
export class Sl00WorkerRuntime {
  public readonly workerIdentity: WorkerLeaseIdentity;
  public readonly leaseIdentity: string;
  public readonly lane1Runner: ScopedDbTransactionRunner;
  public readonly lane2Runner: ScopedDbTransactionRunner;
  public readonly lane3Runner: ScopedDbTransactionRunner;
  public readonly privacyRunner: ScopedDbTransactionRunner;

  public readonly queueEngine: PgQueueEngine;
  public readonly outboxDispatcher: InternalOutboxDispatcher;
  public readonly reaperWorker: OutboundIntentReaperWorker;
  public readonly privacyErasureWorker: PrivacyErasureLane3Worker;
  public readonly breakGlassExpiryWorker: BreakGlassExpiryWorker;

  constructor(options: Sl00WorkerRuntimeOptions) {
    this.workerIdentity = new WorkerLeaseIdentity(options.workerName ?? 'sl00-worker');
    this.leaseIdentity = this.workerIdentity.asVarchar80();

    this.lane1Runner = new ScopedDbTransactionRunner(
      options.poolRegistry.getPool('worker_lane1_pool'),
      { enforceLocalRole: 'worker_runtime_role' },
    );
    this.lane2Runner = new ScopedDbTransactionRunner(
      options.poolRegistry.getPool('worker_lane2_pool'),
      { enforceLocalRole: 'worker_runtime_role' },
    );
    this.lane3Runner = new ScopedDbTransactionRunner(
      options.poolRegistry.getPool('worker_lane3_pool'),
      { enforceLocalRole: 'worker_runtime_role' },
    );
    this.privacyRunner = new ScopedDbTransactionRunner(
      options.poolRegistry.getPool('privacy_erasure_pool'),
      { enforceLocalRole: 'privacy_erasure_system_role' },
    );

    this.queueEngine = new PgQueueEngine({
      lane1Runner: this.lane1Runner,
      lane2Runner: this.lane2Runner,
      lane3Runner: this.lane3Runner,
      workerIdentity: this.workerIdentity,
      ...(options.backpressureThresholdMs !== undefined
        ? { lane1LagThresholdMs: options.backpressureThresholdMs }
        : {}),
      ...(options.backpressureIntervalMs !== undefined
        ? { backpressureIntervalMs: options.backpressureIntervalMs }
        : {}),
      createDirectListenClient: () => options.poolRegistry.createDirectListenNotifyClient(),
    });

    const dedup = options.dedupStore ?? new InMemoryConsumerDedupStore();
    this.outboxDispatcher = new InternalOutboxDispatcher(
      this.queueEngine,
      this.leaseIdentity,
      'sl00-default-consumer',
      dedup,
    );

    this.reaperWorker = new OutboundIntentReaperWorker(this.lane2Runner, this.workerIdentity);
    this.privacyErasureWorker = new PrivacyErasureLane3Worker(this.privacyRunner);
    this.breakGlassExpiryWorker = new BreakGlassExpiryWorker(this.lane2Runner);
  }

  /**
   * Evaluates Lane 1 oldest pending age & applies `25%` throttle to Lane 3 (`ADR-010 §4`, `SL00-T08`).
   * Persists to `queue_lane_configs` and emits `M24.QueueBackpressureStateChanged` on transition.
   */
  public async evaluateBackpressureOnce(params: {
    tenantId: string;
    actorId: string;
    overrideLane1AgeMs?: number;
  }): Promise<BackpressureEvaluationResult> {
    const ctx: ScopedDbContext = {
      tenantId: params.tenantId,
      workspaceId: null,
      workspaceType: 'SYSTEM',
      principalId: params.actorId,
      permissionVersion: 1,
      actingMode: 'SYSTEM_WORKER',
      correlationId: generateUuidV7(),
    };

    return this.queueEngine.evaluateBackpressureCycle({
      ctx,
      ...(params.overrideLane1AgeMs !== undefined
        ? { overrideLane1AgeMs: params.overrideLane1AgeMs }
        : {}),
    });
  }

  public async startMonitors(params: {
    tenantId: string;
    actorId: string;
    onNotifyChannel?: (channel: string, payload: string | undefined) => void;
  }): Promise<void> {
    await this.queueEngine.startBackgroundMonitors({
      ctxProvider: () => ({
        tenantId: params.tenantId,
        workspaceId: null,
        workspaceType: 'SYSTEM',
        principalId: params.actorId,
        permissionVersion: 1,
        actingMode: 'SYSTEM_WORKER',
        correlationId: generateUuidV7(),
      }),
      ...(params.onNotifyChannel ? { onNotifyChannel: params.onNotifyChannel } : {}),
    });
  }

  public async stop(): Promise<void> {
    await this.queueEngine.stopBackgroundMonitors();
  }
}
