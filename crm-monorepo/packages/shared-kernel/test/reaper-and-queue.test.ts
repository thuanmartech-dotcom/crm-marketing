import { describe, expect, it } from 'vitest';
import { decideReaperBranch, type ReaperCandidateRow } from '../src/lease/external-side-effect-lease-runner.js';

const NOW = new Date('2026-12-16T10:00:00.000Z');
const FUTURE = new Date('2026-12-16T11:00:00.000Z');
const PAST = new Date('2026-12-16T09:00:00.000Z');
const ATTEMPTED = new Date('2026-12-16T09:59:00.000Z');
const LEASE_TOKEN = '0193c000-0000-7000-8000-000000000001';

function makeRow(overrides: Partial<ReaperCandidateRow>): ReaperCandidateRow {
  return {
    id: '0193c000-0000-7000-8000-000000000099',
    httpAttemptedAt: null,
    expiresAt: FUTURE,
    allowAutoRetry: true,
    preSocketReclaimCount: 0,
    attemptCount: 0,
    lastAttemptedLeaseToken: LEASE_TOKEN,
    ...overrides,
  };
}

describe('INV-26 Shared 8-Branch Reaper Decision Matrix (ADR-005 §3 & SL00-T03)', () => {
  it('Branches 1..4: http_attempted_at IS NOT NULL always locks UNKNOWN_OUTCOME with allow_auto_retry=false and +15m reconcile', () => {
    const cases: Array<{ branch: 1 | 2 | 3 | 4; expiresAt: Date; allowAutoRetry: boolean }> = [
      { branch: 1, expiresAt: FUTURE, allowAutoRetry: true },
      { branch: 2, expiresAt: FUTURE, allowAutoRetry: false },
      { branch: 3, expiresAt: PAST, allowAutoRetry: true },
      { branch: 4, expiresAt: PAST, allowAutoRetry: false },
    ];

    for (const c of cases) {
      const dec = decideReaperBranch(
        makeRow({
          httpAttemptedAt: ATTEMPTED,
          expiresAt: c.expiresAt,
          allowAutoRetry: c.allowAutoRetry,
          attemptCount: 1,
        }),
        NOW,
      );
      expect(dec.branchNumber).toBe(c.branch);
      expect(dec.targetStatus).toBe('UNKNOWN_OUTCOME');
      expect(dec.nextAllowAutoRetry).toBe(false);
      expect(dec.nextAttemptCount).toBe(2);
      expect(dec.preserveLastAttemptedLeaseToken).toBe(true);
      expect(dec.reconcileDueAt?.toISOString()).toBe('2026-12-16T10:15:00.000Z');
    }
  });

  it('Branches 5..6: http_attempted_at IS NULL and TTL expired -> EXPIRED_CANCELLED', () => {
    for (const [allowAutoRetry, branch] of [
      [true, 5],
      [false, 6],
    ] as const) {
      const dec = decideReaperBranch(
        makeRow({ httpAttemptedAt: null, expiresAt: PAST, allowAutoRetry }),
        NOW,
      );
      expect(dec.branchNumber).toBe(branch);
      expect(dec.targetStatus).toBe('EXPIRED_CANCELLED');
      expect(dec.blockReasonCode).toBe('INTENT_TTL_EXPIRED_BEFORE_SOCKET');
      expect(dec.nextAttemptCount).toBe(0);
    }
  });

  it('Branch 7: pre-socket, TTL valid, allow_auto_retry=true -> RETRY_WAITING up to 3 reclaims, then FAILED_TERMINAL', () => {
    const reclaim1 = decideReaperBranch(
      makeRow({ httpAttemptedAt: null, expiresAt: FUTURE, allowAutoRetry: true, preSocketReclaimCount: 0 }),
      NOW,
    );
    expect(reclaim1.branchNumber).toBe(7);
    expect(reclaim1.targetStatus).toBe('RETRY_WAITING');
    expect(reclaim1.nextPreSocketReclaimCount).toBe(1);
    expect(reclaim1.nextAttemptCount).toBe(0);

    const reclaim4 = decideReaperBranch(
      makeRow({ httpAttemptedAt: null, expiresAt: FUTURE, allowAutoRetry: true, preSocketReclaimCount: 3 }),
      NOW,
    );
    expect(reclaim4.branchNumber).toBe(7);
    expect(reclaim4.targetStatus).toBe('FAILED_TERMINAL');
    expect(reclaim4.blockReasonCode).toBe('PRE_SOCKET_WORKER_CRASH_LIMIT');
  });

  it('Branch 8: pre-socket, TTL valid, allow_auto_retry=false -> QUEUED up to 3 reclaims, then FAILED_TERMINAL', () => {
    const reclaim1 = decideReaperBranch(
      makeRow({ httpAttemptedAt: null, expiresAt: FUTURE, allowAutoRetry: false, preSocketReclaimCount: 2 }),
      NOW,
    );
    expect(reclaim1.branchNumber).toBe(8);
    expect(reclaim1.targetStatus).toBe('QUEUED');
    expect(reclaim1.nextPreSocketReclaimCount).toBe(3);
    expect(reclaim1.nextAttemptCount).toBe(0);

    const reclaim4 = decideReaperBranch(
      makeRow({ httpAttemptedAt: null, expiresAt: FUTURE, allowAutoRetry: false, preSocketReclaimCount: 3 }),
      NOW,
    );
    expect(reclaim4.branchNumber).toBe(8);
    expect(reclaim4.targetStatus).toBe('FAILED_TERMINAL');
    expect(reclaim4.blockReasonCode).toBe('PRE_SOCKET_WORKER_CRASH_LIMIT');
  });
});
