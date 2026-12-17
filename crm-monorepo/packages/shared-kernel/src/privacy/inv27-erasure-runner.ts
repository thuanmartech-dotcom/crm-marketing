import crypto from 'node:crypto';
import { sql } from 'kysely';
import type { ScopedDbTransactionRunner } from '../db/scoped-db-transaction-runner.js';
import type { ScopedDbContext } from '../db/types.js';

export interface Inv27ContentImmutableTableDescriptor {
  /** Validated SQL identifier (schema.table or table) of a Nhóm A Content-Immutable table */
  readonly tableName: string;
  readonly contentColumn: string;
}

export interface Inv27ScrubResult {
  readonly recordId: string;
  readonly outcome:
    | 'SCRUBBED'
    | 'DEFERRED_LEGAL_HOLD'
    | 'ALREADY_REDACTED_IDEMPOTENT'
    | 'NOT_FOUND';
  readonly originalContentSha256: string | null;
  readonly redactedContentSha256: string | null;
  readonly privacyRedactionCount: number;
  readonly redactedDeletionLedgerIds: readonly string[];
  readonly pendingErasureLedgerIds: readonly string[];
}

const SAFE_IDENT_RE = /^[a-z_][a-z0-9_]*$/;

function assertSafeIdent(ident: string, label: string): void {
  if (!SAFE_IDENT_RE.test(ident)) {
    throw new Error(`INV-27 invalid SQL identifier for ${label}: ${ident}`);
  }
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

/**
 * Shared INV-27 Multi-Subject PII Erasure Runner (`ADR-004`, `ADR-010 §4`, `SL00-T04`).
 *
 * Strictly executes via `ScopedDbTransactionRunner` backed by `privacy_erasure_pool`
 * (`privacy_erasure_system_role`):
 * 1. Short-tx row lock (`SELECT ... FOR UPDATE`).
 * 2. NEVER uses single-shot `privacy_redacted_at IS NULL`; checks per-ledger idempotency
 *    via `redacted_deletion_ledger_ids uuid[]`.
 * 3. If `cardinality(active_legal_hold_ids) > 0`: queues `deletionLedgerId` into
 *    `pending_erasure_ledger_ids[]` without modifying content.
 * 4. When clear of Legal Holds: scrubs PII, preserves `content_sha256` immutably,
 *    updates `redacted_content_sha256`, appends `deletionLedgerId` to
 *    `redacted_deletion_ledger_ids[]`, sets `privacy_redaction_count = cardinality(...)`,
 *    and removes `deletionLedgerId` from `pending_erasure_ledger_ids[]`.
 */
export class Inv27MultiSubjectErasureRunner {
  constructor(private readonly privacyErasureRunner: ScopedDbTransactionRunner) {}

  public async executeSubjectErasureOnRecord(params: {
    ctx: ScopedDbContext;
    descriptor: Inv27ContentImmutableTableDescriptor;
    recordId: string;
    deletionLedgerId: string;
    scrubContent: (currentContent: string) => string;
  }): Promise<Inv27ScrubResult> {
    assertSafeIdent(params.descriptor.tableName, 'tableName');
    assertSafeIdent(params.descriptor.contentColumn, 'contentColumn');

    const tbl = sql.ref(`public.${params.descriptor.tableName}`);
    const contentCol = sql.ref(params.descriptor.contentColumn);

    return this.privacyErasureRunner.run(params.ctx, async ({ db }) => {
      const lockRes = await sql<{
        id: string;
        content_value: string;
        content_sha256: string;
        redacted_content_sha256: string | null;
        active_legal_hold_ids: string[];
        redacted_deletion_ledger_ids: string[];
        pending_erasure_ledger_ids: string[];
        privacy_redaction_count: number;
      }>`
        SELECT
          id,
          ${contentCol} AS content_value,
          content_sha256,
          redacted_content_sha256,
          active_legal_hold_ids,
          redacted_deletion_ledger_ids,
          pending_erasure_ledger_ids,
          privacy_redaction_count
        FROM ${tbl}
        WHERE id = ${params.recordId}::uuid
        FOR UPDATE
      `.execute(db);

      const row = lockRes.rows[0];
      if (!row) {
        return {
          recordId: params.recordId,
          outcome: 'NOT_FOUND',
          originalContentSha256: null,
          redactedContentSha256: null,
          privacyRedactionCount: 0,
          redactedDeletionLedgerIds: [],
          pendingErasureLedgerIds: [],
        };
      }

      if (row.redacted_deletion_ledger_ids.includes(params.deletionLedgerId)) {
        return {
          recordId: row.id,
          outcome: 'ALREADY_REDACTED_IDEMPOTENT',
          originalContentSha256: row.content_sha256,
          redactedContentSha256: row.redacted_content_sha256,
          privacyRedactionCount: row.privacy_redaction_count,
          redactedDeletionLedgerIds: row.redacted_deletion_ledger_ids,
          pendingErasureLedgerIds: row.pending_erasure_ledger_ids,
        };
      }

      // Active Legal Hold -> DO NOT scrub; record in pending_erasure_ledger_ids[] for release sweep
      if (row.active_legal_hold_ids.length > 0) {
        const nextPending = row.pending_erasure_ledger_ids.includes(params.deletionLedgerId)
          ? row.pending_erasure_ledger_ids
          : [...row.pending_erasure_ledger_ids, params.deletionLedgerId];

        const updatedHold = await sql<{
          pending_erasure_ledger_ids: string[];
        }>`
          UPDATE ${tbl}
          SET pending_erasure_ledger_ids = ${nextPending}::uuid[],
              updated_at = now(),
              updated_by = ${params.ctx.principalId}::uuid,
              row_version = row_version + 1
          WHERE id = ${row.id}::uuid
          RETURNING pending_erasure_ledger_ids
        `.execute(db);

        return {
          recordId: row.id,
          outcome: 'DEFERRED_LEGAL_HOLD',
          originalContentSha256: row.content_sha256,
          redactedContentSha256: row.redacted_content_sha256,
          privacyRedactionCount: row.privacy_redaction_count,
          redactedDeletionLedgerIds: row.redacted_deletion_ledger_ids,
          pendingErasureLedgerIds:
            updatedHold.rows[0]?.pending_erasure_ledger_ids ?? nextPending,
        };
      }

      // Clear of Legal Hold -> scrub content, preserve original content_sha256, compute redacted_content_sha256
      const scrubbed = params.scrubContent(row.content_value);
      const nextRedactedSha = sha256Hex(scrubbed);
      const nextRedactedIds = [...row.redacted_deletion_ledger_ids, params.deletionLedgerId];
      const nextPendingIds = row.pending_erasure_ledger_ids.filter(
        (id) => id !== params.deletionLedgerId,
      );

      const updated = await sql<{
        content_sha256: string;
        redacted_content_sha256: string;
        privacy_redaction_count: number;
        redacted_deletion_ledger_ids: string[];
        pending_erasure_ledger_ids: string[];
      }>`
        UPDATE ${tbl}
        SET ${contentCol} = ${scrubbed},
            redacted_content_sha256 = ${nextRedactedSha},
            redacted_deletion_ledger_ids = ${nextRedactedIds}::uuid[],
            pending_erasure_ledger_ids = ${nextPendingIds}::uuid[],
            privacy_redaction_count = ${nextRedactedIds.length},
            privacy_redacted_at = now(),
            updated_at = now(),
            updated_by = ${params.ctx.principalId}::uuid,
            row_version = row_version + 1
        WHERE id = ${row.id}::uuid
        RETURNING
          content_sha256,
          redacted_content_sha256,
          privacy_redaction_count,
          redacted_deletion_ledger_ids,
          pending_erasure_ledger_ids
      `.execute(db);

      const out = updated.rows[0];
      return {
        recordId: row.id,
        outcome: 'SCRUBBED',
        originalContentSha256: out?.content_sha256 ?? row.content_sha256,
        redactedContentSha256: out?.redacted_content_sha256 ?? nextRedactedSha,
        privacyRedactionCount: out?.privacy_redaction_count ?? nextRedactedIds.length,
        redactedDeletionLedgerIds: out?.redacted_deletion_ledger_ids ?? nextRedactedIds,
        pendingErasureLedgerIds: out?.pending_erasure_ledger_ids ?? nextPendingIds,
      };
    });
  }

  /**
   * Release-triggered sweep (`M20.LegalHoldChanged (RELEASED)`):
   * Finds rows with `cardinality(active_legal_hold_ids) = 0 AND cardinality(pending_erasure_ledger_ids) > 0`
   * and executes every pending erasure ledger id sequentially under `SELECT ... FOR UPDATE`.
   */
  public async sweepPendingErasuresAfterHoldRelease(params: {
    ctx: ScopedDbContext;
    descriptor: Inv27ContentImmutableTableDescriptor;
    scrubForLedger: (deletionLedgerId: string, currentContent: string) => string;
    limit?: number;
  }): Promise<Inv27ScrubResult[]> {
    assertSafeIdent(params.descriptor.tableName, 'tableName');
    const tbl = sql.ref(`public.${params.descriptor.tableName}`);
    const limit = params.limit ?? 50;

    const candidates = await this.privacyErasureRunner.run(params.ctx, async ({ db }) => {
      const res = await sql<{ id: string; pending_erasure_ledger_ids: string[] }>`
        SELECT id, pending_erasure_ledger_ids
        FROM ${tbl}
        WHERE cardinality(active_legal_hold_ids) = 0
          AND cardinality(pending_erasure_ledger_ids) > 0
        ORDER BY updated_at ASC
        LIMIT ${limit}
      `.execute(db);
      return res.rows;
    });

    const results: Inv27ScrubResult[] = [];
    for (const row of candidates) {
      for (const ledgerId of row.pending_erasure_ledger_ids) {
        const res = await this.executeSubjectErasureOnRecord({
          ctx: params.ctx,
          descriptor: params.descriptor,
          recordId: row.id,
          deletionLedgerId: ledgerId,
          scrubContent: (current) => params.scrubForLedger(ledgerId, current),
        });
        results.push(res);
      }
    }
    return results;
  }
}
