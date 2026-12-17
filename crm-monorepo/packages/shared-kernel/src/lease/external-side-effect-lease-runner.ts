import { sql } from 'kysely';
import type { ScopedDbTransactionRunner } from '../db/scoped-db-transaction-runner.js';
import type { ScopedDbContext } from '../db/types.js';
import type { WorkerLeaseIdentity } from '../db/worker-lease-identity.js';

export interface ExternalSideEffectLeaseDescriptor {
  readonly tableName: 'outbound_intents';
  readonly statusColumn: 'status';
  readonly activeLeaseState: 'DISPATCHING';
  readonly attemptStampColumn: 'http_attempted_at';
  readonly maxPreSocketReclaims?: number;
  readonly reconcileDueDelayMinutes?: number;
  readonly retryBackoffSeconds?: number;
}

export const OUTBOUND_INTENT_LEASE_DESCRIPTOR: ExternalSideEffectLeaseDescriptor = {
  tableName: 'outbound_intents',
  statusColumn: 'status',
  activeLeaseState: 'DISPATCHING',
  attemptStampColumn: 'http_attempted_at',
  maxPreSocketReclaims: 3,
  reconcileDueDelayMinutes: 15,
  retryBackoffSeconds: 30,
};

export interface LeaseClaimResult {
  readonly claimed: boolean;
  readonly intentId: string;
  readonly leaseOwnerId: string | null;
  readonly leaseToken: string | null;
  readonly leaseExpiresAt: string | null;
  readonly rowVersion: number | null;
}

export interface MicroCommitStampResult {
  readonly stamped: boolean;
  readonly httpAttemptedAt: string | null;
  readonly rowVersion: number | null;
}

export interface ReaperCandidateRow {
  readonly id: string;
  readonly httpAttemptedAt: Date | string | null;
  readonly expiresAt: Date | string;
  readonly allowAutoRetry: boolean;
  readonly preSocketReclaimCount: number;
  readonly attemptCount: number;
  readonly lastAttemptedLeaseToken: string | null;
}

export type ReaperTargetStatus =
  | 'UNKNOWN_OUTCOME'
  | 'EXPIRED_CANCELLED'
  | 'RETRY_WAITING'
  | 'QUEUED'
  | 'FAILED_TERMINAL';

export interface ReaperBranchDecision {
  readonly branchNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  readonly targetStatus: ReaperTargetStatus;
  readonly nextAllowAutoRetry: boolean;
  readonly nextAttemptCount: number;
  readonly nextPreSocketReclaimCount: number;
  readonly blockReasonCode: string | null;
  readonly reconcileDueAt: Date | null;
  readonly nextAttemptAt: Date | null;
  readonly preserveLastAttemptedLeaseToken: boolean;
}

export interface ReapedIntentRecord {
  readonly intentId: string;
  readonly decision: ReaperBranchDecision;
}

/**
 * Canonical Shared 8-Branch Reaper Decision Matrix (`ADR-005 §3`, `INV-26`, `SL00-T03`):
 *
 * - Branches 1..4 (`http_attempted_at IS NOT NULL`, regardless of TTL expired/valid or allow_auto_retry):
 *     -> `UNKNOWN_OUTCOME`, `allow_auto_retry = false`, `reconcile_due_at = now + 15m`, `attempt_count + 1`
 *     (NEVER blindly retry once pre-socket stamp succeeded!)
 * - Branches 5..6 (`http_attempted_at IS NULL` AND `now >= expires_at`, regardless of allow_auto_retry):
 *     -> `EXPIRED_CANCELLED`, `block_reason_code = 'INTENT_TTL_EXPIRED_BEFORE_SOCKET'`, `attempt_count` unchanged
 * - Branch 7 (`http_attempted_at IS NULL` AND `now < expires_at` AND `allow_auto_retry = true`):
 *     -> increment `pre_socket_reclaim_count`; if `> maxPreSocketReclaims (3)` -> `FAILED_TERMINAL`
 *        (`PRE_SOCKET_WORKER_CRASH_LIMIT`), else -> `RETRY_WAITING` with backoff (`attempt_count` unchanged)
 * - Branch 8 (`http_attempted_at IS NULL` AND `now < expires_at` AND `allow_auto_retry = false`):
 *     -> increment `pre_socket_reclaim_count`; if `> maxPreSocketReclaims (3)` -> `FAILED_TERMINAL`
 *        (`PRE_SOCKET_WORKER_CRASH_LIMIT`), else -> `QUEUED` (`attempt_count = 0`)
 */
export function decideReaperBranch(
  row: ReaperCandidateRow,
  now: Date = new Date(),
  options?: {
    maxPreSocketReclaims?: number;
    reconcileDueDelayMinutes?: number;
    retryBackoffSeconds?: number;
  },
): ReaperBranchDecision {
  const maxReclaims = options?.maxPreSocketReclaims ?? 3;
  const reconcileMinutes = options?.reconcileDueDelayMinutes ?? 15;
  const retryBackoffSeconds = options?.retryBackoffSeconds ?? 30;

  const hasHttpAttempt = row.httpAttemptedAt !== null;
  const expiresMs =
    row.expiresAt instanceof Date ? row.expiresAt.getTime() : Date.parse(row.expiresAt);
  const ttlExpired = now.getTime() >= expiresMs;

  if (hasHttpAttempt) {
    let branchNumber: 1 | 2 | 3 | 4;
    if (!ttlExpired && row.allowAutoRetry) {
      branchNumber = 1;
    } else if (!ttlExpired && !row.allowAutoRetry) {
      branchNumber = 2;
    } else if (ttlExpired && row.allowAutoRetry) {
      branchNumber = 3;
    } else {
      branchNumber = 4;
    }

    return {
      branchNumber,
      targetStatus: 'UNKNOWN_OUTCOME',
      nextAllowAutoRetry: false,
      nextAttemptCount: row.attemptCount + 1,
      nextPreSocketReclaimCount: row.preSocketReclaimCount,
      blockReasonCode: 'REAPER_LEASE_EXPIRED_AFTER_HTTP_ATTEMPT',
      reconcileDueAt: new Date(now.getTime() + reconcileMinutes * 60_000),
      nextAttemptAt: null,
      preserveLastAttemptedLeaseToken: true,
    };
  }

  if (ttlExpired) {
    const branchNumber: 5 | 6 = row.allowAutoRetry ? 5 : 6;
    return {
      branchNumber,
      targetStatus: 'EXPIRED_CANCELLED',
      nextAllowAutoRetry: row.allowAutoRetry,
      nextAttemptCount: row.attemptCount,
      nextPreSocketReclaimCount: row.preSocketReclaimCount,
      blockReasonCode: 'INTENT_TTL_EXPIRED_BEFORE_SOCKET',
      reconcileDueAt: null,
      nextAttemptAt: null,
      preserveLastAttemptedLeaseToken: false,
    };
  }

  const nextReclaimCount = row.preSocketReclaimCount + 1;
  if (row.allowAutoRetry) {
    // Branch 7
    if (nextReclaimCount > maxReclaims) {
      return {
        branchNumber: 7,
        targetStatus: 'FAILED_TERMINAL',
        nextAllowAutoRetry: false,
        nextAttemptCount: row.attemptCount,
        nextPreSocketReclaimCount: nextReclaimCount,
        blockReasonCode: 'PRE_SOCKET_WORKER_CRASH_LIMIT',
        reconcileDueAt: null,
        nextAttemptAt: null,
        preserveLastAttemptedLeaseToken: false,
      };
    }
    return {
      branchNumber: 7,
      targetStatus: 'RETRY_WAITING',
      nextAllowAutoRetry: true,
      nextAttemptCount: row.attemptCount,
      nextPreSocketReclaimCount: nextReclaimCount,
      blockReasonCode: null,
      reconcileDueAt: null,
      nextAttemptAt: new Date(now.getTime() + retryBackoffSeconds * 1_000),
      preserveLastAttemptedLeaseToken: false,
    };
  }

  // Branch 8 (`allow_auto_retry = false`, pre-socket, TTL valid)
  if (nextReclaimCount > maxReclaims) {
    return {
      branchNumber: 8,
      targetStatus: 'FAILED_TERMINAL',
      nextAllowAutoRetry: false,
      nextAttemptCount: row.attemptCount,
      nextPreSocketReclaimCount: nextReclaimCount,
      blockReasonCode: 'PRE_SOCKET_WORKER_CRASH_LIMIT',
      reconcileDueAt: null,
      nextAttemptAt: null,
      preserveLastAttemptedLeaseToken: false,
    };
  }

  return {
    branchNumber: 8,
    targetStatus: 'QUEUED',
    nextAllowAutoRetry: false,
    nextAttemptCount: 0,
    nextPreSocketReclaimCount: nextReclaimCount,
    blockReasonCode: null,
    reconcileDueAt: null,
    nextAttemptAt: now,
    preserveLastAttemptedLeaseToken: false,
  };
}

export interface Phase3CommitInput {
  readonly ctx: ScopedDbContext;
  readonly intentId: string;
  readonly leaseToken: string;
  readonly attemptNo: number;
  readonly requestRef: string;
  readonly httpStatus: number | null;
  readonly providerResponseRef: string | null;
  readonly outcome:
    | 'ACCEPTED'
    | 'CONFLICT'
    | 'TRANSIENT_ERROR'
    | 'RATE_LIMITED'
    | 'AUTH_ERROR'
    | 'TERMINAL_ERROR'
    | 'TIMEOUT_UNKNOWN';
  readonly targetIntentStatus:
    | 'ACCEPTED'
    | 'CONFLICT'
    | 'RETRY_WAITING'
    | 'BLOCKED_BY_POLICY'
    | 'EXPIRED_CANCELLED'
    | 'UNKNOWN_OUTCOME'
    | 'FAILED_TERMINAL';
  readonly providerMessageId: string | null;
  readonly errorCodeRedacted: string | null;
  readonly nextAttemptAt: Date | null;
  readonly reconcileDueAt: Date | null;
  readonly startedAt: Date;
  readonly completedAt: Date;
}

export interface Phase3CommitResult {
  readonly committed: boolean;
  readonly lateMergedFromUnknown: boolean;
  readonly sendAttemptId: string | null;
  readonly finalStatus: string | null;
}

/**
 * Shared INV-26 3-Phase CAS Lease Runner & 8-Branch Reaper (`ADR-005 §3`, `ADR-010 §4`, `SL00-T03`).
 * Every DB write runs in a short transaction via `ScopedDbTransactionRunner` and releases DB locks
 * completely before opening any external HTTP socket (`INV-06`).
 */
export class ExternalSideEffectLeaseRunner<
  TDescriptor extends ExternalSideEffectLeaseDescriptor = ExternalSideEffectLeaseDescriptor,
> {
  public readonly descriptor: TDescriptor;

  constructor(
    private readonly runner: ScopedDbTransactionRunner,
    private readonly workerIdentity: WorkerLeaseIdentity,
    descriptor: TDescriptor,
  ) {
    this.descriptor = descriptor;
  }

  /**
   * Phase 1 (Claim): CAS transitions `QUEUED | RETRY_WAITING -> DISPATCHING`,
   * sets `lease_owner_id`, mints a fresh UUIDv7 `lease_token`, sets `lease_expires_at`,
   * increments `row_version`, and releases DB lock immediately.
   */
  public async claimLease(params: {
    ctx: ScopedDbContext;
    intentId: string;
    expectedRowVersion: number;
    leaseTtlSeconds?: number;
  }): Promise<LeaseClaimResult> {
    const leaseOwnerId = this.workerIdentity.asUuid();
    const leaseToken = this.workerIdentity.mintFencingToken();
    const leaseTtlSeconds = params.leaseTtlSeconds ?? 30;

    return this.runner.run(params.ctx, async ({ db }) => {
      const updated = await db
        .updateTable('outbound_intents')
        .set({
          status: this.descriptor.activeLeaseState,
          lease_owner_id: leaseOwnerId,
          lease_token: leaseToken,
          lease_expires_at: sql`now() + (${leaseTtlSeconds} * interval '1 second')`,
          updated_at: new Date(),
          updated_by: params.ctx.principalId,
          row_version: sql`row_version + 1`,
        })
        .where('id', '=', params.intentId)
        .where('status', 'in', ['QUEUED', 'RETRY_WAITING'])
        .where('row_version', '=', String(params.expectedRowVersion))
        .returning(['id', 'lease_owner_id', 'lease_token', 'lease_expires_at', 'row_version'])
        .executeTakeFirst();

      if (!updated) {
        return {
          claimed: false,
          intentId: params.intentId,
          leaseOwnerId: null,
          leaseToken: null,
          leaseExpiresAt: null,
          rowVersion: null,
        };
      }

      return {
        claimed: true,
        intentId: updated.id,
        leaseOwnerId: updated.lease_owner_id,
        leaseToken: updated.lease_token,
        leaseExpiresAt: updated.lease_expires_at ? new Date(updated.lease_expires_at).toISOString() : null,
        rowVersion: Number(updated.row_version),
      };
    });
  }

  /**
   * Phase 2 (Pre-Socket Micro-Commit CAS):
   * MUST return `stamped: true` (`affected_rows == 1`) BEFORE the worker opens an external socket.
   * If `stamped: false`, the lease was expired or reclaimed by the Reaper -> worker MUST abort immediately!
   */
  public async stampPreSocketMicroCommit(params: {
    ctx: ScopedDbContext;
    intentId: string;
    leaseOwnerId: string;
    leaseToken: string;
  }): Promise<MicroCommitStampResult> {
    return this.runner.run(params.ctx, async ({ db }) => {
      const updated = await db
        .updateTable('outbound_intents')
        .set({
          http_attempted_at: sql`now()`,
          last_attempted_lease_token: params.leaseToken,
          updated_at: new Date(),
          updated_by: params.ctx.principalId,
          row_version: sql`row_version + 1`,
        })
        .where('id', '=', params.intentId)
        .where('status', '=', this.descriptor.activeLeaseState)
        .where('lease_owner_id', '=', params.leaseOwnerId)
        .where('lease_token', '=', params.leaseToken)
        .where(sql<boolean>`lease_expires_at > now()`)
        .returning(['http_attempted_at', 'row_version'])
        .executeTakeFirst();

      if (!updated) {
        return {
          stamped: false,
          httpAttemptedAt: null,
          rowVersion: null,
        };
      }

      return {
        stamped: true,
        httpAttemptedAt: updated.http_attempted_at
          ? new Date(updated.http_attempted_at).toISOString()
          : null,
        rowVersion: Number(updated.row_version),
      };
    });
  }

  /**
   * Phase 3 (Result Commit & Conditional Late-Response Merge):
   * 1. Normal path: updates `outbound_intents` matching `status = 'DISPATCHING' AND lease_token = $leaseToken`.
   * 2. Late-Response Merge path (`ADR-005 §3`, `INV-26`): if the Reaper already moved the row to `UNKNOWN_OUTCOME`
   *    while HTTP was in flight and a 2xx response with `providerMessageId` arrives late matching
   *    `last_attempted_lease_token = $leaseToken`, atomically reconciles `UNKNOWN_OUTCOME -> ACCEPTED`!
   * 3. Appends immutable `send_attempts` (`Nhóm C`) record in the same transaction.
   */
  public async commitResultOrLateMerge(input: Phase3CommitInput): Promise<Phase3CommitResult> {
    return this.runner.run(input.ctx, async ({ db }) => {
      const normalUpdate = await db
        .updateTable('outbound_intents')
        .set({
          status: input.targetIntentStatus,
          provider_message_id: input.providerMessageId,
          block_reason_code: input.errorCodeRedacted,
          next_attempt_at: input.nextAttemptAt,
          reconcile_due_at: input.reconcileDueAt,
          allow_auto_retry:
            input.targetIntentStatus === 'UNKNOWN_OUTCOME'
              ? false
              : sql`allow_auto_retry`,
          attempt_count: sql`attempt_count + 1`,
          lease_owner_id: null,
          lease_token: null,
          lease_expires_at: null,
          updated_at: new Date(),
          updated_by: input.ctx.principalId,
          row_version: sql`row_version + 1`,
        })
        .where('id', '=', input.intentId)
        .where('status', '=', this.descriptor.activeLeaseState)
        .where('lease_token', '=', input.leaseToken)
        .returning(['id', 'status', 'workspace_id'])
        .executeTakeFirst();

      if (normalUpdate) {
        const attempt = await db
          .insertInto('send_attempts')
          .values({
            tenant_id: input.ctx.tenantId,
            workspace_id: normalUpdate.workspace_id,
            outbound_intent_id: input.intentId,
            attempt_no: input.attemptNo,
            lease_token: input.leaseToken,
            request_ref: input.requestRef,
            http_status: input.httpStatus,
            provider_response_ref: input.providerResponseRef,
            outcome: input.outcome,
            error_code_redacted: input.errorCodeRedacted,
            started_at: input.startedAt,
            completed_at: input.completedAt,
            created_by: input.ctx.principalId,
            correlation_id: input.ctx.correlationId,
          })
          .returning(['id'])
          .executeTakeFirst();

        return {
          committed: true,
          lateMergedFromUnknown: false,
          sendAttemptId: attempt?.id ?? null,
          finalStatus: normalUpdate.status,
        };
      }

      // Conditional Late Merge from UNKNOWN_OUTCOME -> ACCEPTED when 2xx providerMessageId arrives late
      if (
        input.targetIntentStatus === 'ACCEPTED' &&
        input.providerMessageId !== null &&
        input.providerMessageId.length > 0
      ) {
        const lateMerged = await db
          .updateTable('outbound_intents')
          .set({
            status: 'ACCEPTED',
            provider_message_id: input.providerMessageId,
            block_reason_code: null,
            reconcile_due_at: null,
            updated_at: new Date(),
            updated_by: input.ctx.principalId,
            row_version: sql`row_version + 1`,
          })
          .where('id', '=', input.intentId)
          .where('status', '=', 'UNKNOWN_OUTCOME')
          .where('last_attempted_lease_token', '=', input.leaseToken)
          .returning(['id', 'status', 'workspace_id'])
          .executeTakeFirst();

        if (lateMerged) {
          const attempt = await db
            .insertInto('send_attempts')
            .values({
              tenant_id: input.ctx.tenantId,
              workspace_id: lateMerged.workspace_id,
              outbound_intent_id: input.intentId,
              attempt_no: input.attemptNo,
              lease_token: input.leaseToken,
              request_ref: input.requestRef,
              http_status: input.httpStatus,
              provider_response_ref: input.providerResponseRef,
              outcome: 'ACCEPTED',
              error_code_redacted: null,
              started_at: input.startedAt,
              completed_at: input.completedAt,
              created_by: input.ctx.principalId,
              correlation_id: input.ctx.correlationId,
            })
            .onConflict((oc) =>
              oc
                .columns(['tenant_id', 'workspace_id', 'outbound_intent_id', 'attempt_no'])
                .doNothing(),
            )
            .returning(['id'])
            .executeTakeFirst();

          return {
            committed: true,
            lateMergedFromUnknown: true,
            sendAttemptId: attempt?.id ?? null,
            finalStatus: lateMerged.status,
          };
        }
      }

      return {
        committed: false,
        lateMergedFromUnknown: false,
        sendAttemptId: null,
        finalStatus: null,
      };
    });
  }

  /**
   * Runs the shared 8-Branch Reaper against expired `DISPATCHING` leases in PostgreSQL.
   */
  public async reapExpiredLeases(params: {
    ctx: ScopedDbContext;
    now?: Date;
    limit?: number;
  }): Promise<ReapedIntentRecord[]> {
    const now = params.now ?? new Date();
    const limit = params.limit ?? 100;

    return this.runner.run(params.ctx, async ({ db }) => {
      const expiredRows = await sql<{
        id: string;
        http_attempted_at: Date | null;
        expires_at: Date;
        allow_auto_retry: boolean;
        pre_socket_reclaim_count: number;
        attempt_count: number;
        last_attempted_lease_token: string | null;
      }>`
        SELECT
          id,
          http_attempted_at,
          expires_at,
          allow_auto_retry,
          pre_socket_reclaim_count,
          attempt_count,
          last_attempted_lease_token
        FROM public.outbound_intents
        WHERE status = ${this.descriptor.activeLeaseState}
          AND lease_expires_at IS NOT NULL
          AND lease_expires_at < ${now.toISOString()}::timestamptz
        ORDER BY lease_expires_at ASC
        FOR UPDATE SKIP LOCKED
        LIMIT ${limit}
      `.execute(db);

      const reaped: ReapedIntentRecord[] = [];
      for (const row of expiredRows.rows) {
        const decision = decideReaperBranch(
          {
            id: row.id,
            httpAttemptedAt: row.http_attempted_at,
            expiresAt: row.expires_at,
            allowAutoRetry: row.allow_auto_retry,
            preSocketReclaimCount: row.pre_socket_reclaim_count,
            attemptCount: row.attempt_count,
            lastAttemptedLeaseToken: row.last_attempted_lease_token,
          },
          now,
          {
            maxPreSocketReclaims: this.descriptor.maxPreSocketReclaims ?? 3,
            reconcileDueDelayMinutes: this.descriptor.reconcileDueDelayMinutes ?? 15,
            retryBackoffSeconds: this.descriptor.retryBackoffSeconds ?? 30,
          },
        );

        await db
          .updateTable('outbound_intents')
          .set({
            status: decision.targetStatus,
            allow_auto_retry: decision.nextAllowAutoRetry,
            attempt_count: decision.nextAttemptCount,
            pre_socket_reclaim_count: decision.nextPreSocketReclaimCount,
            block_reason_code: decision.blockReasonCode,
            reconcile_due_at: decision.reconcileDueAt,
            next_attempt_at: decision.nextAttemptAt,
            lease_owner_id: null,
            lease_token: null,
            lease_expires_at: null,
            last_attempted_lease_token: decision.preserveLastAttemptedLeaseToken
              ? row.last_attempted_lease_token
              : null,
            updated_at: now,
            updated_by: params.ctx.principalId,
            row_version: sql`row_version + 1`,
          })
          .where('id', '=', row.id)
          .execute();

        reaped.push({ intentId: row.id, decision });
      }

      return reaped;
    });
  }
}
