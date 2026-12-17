import {
  generateUuidV7,
  ScopedDbTransactionRunner,
  type ScopedDbContext,
} from '@crm/shared-kernel';
import { sql } from 'kysely';

export interface BreakGlassExpiryResult {
  readonly expiredGrantIds: readonly string[];
  readonly revokedSessionsCount: number;
  readonly bumpedUserIds: readonly string[];
}

/**
 * Break-Glass Auto-Expiry Worker (`GM-08`, `SL00-T07`):
 * Finds `ACTIVE` `Break_Glass_Grants` whose `ttl_expires_at <= now`, marks them `EXPIRED`,
 * bumps `Principal_Permission_Versions`, appends `Security_Revocation_Ledger` (`Nhóm C`),
 * revokes active break-glass `User_Sessions`, and emits `M14.PermissionVersionBumped`.
 */
export class BreakGlassExpiryWorker {
  constructor(private readonly workerDbRunner: ScopedDbTransactionRunner) {}

  public async expireElapsedGrants(params: {
    tenantId: string;
    workspaceId: string;
    actorId: string;
    now?: Date;
  }): Promise<BreakGlassExpiryResult> {
    const now = params.now ?? new Date();
    const correlationId = generateUuidV7();
    const ctx: ScopedDbContext = {
      tenantId: params.tenantId,
      workspaceId: params.workspaceId,
      workspaceType: 'AGENCY',
      principalId: params.actorId,
      permissionVersion: 1,
      actingMode: 'SYSTEM_WORKER',
      correlationId,
    };

    return this.workerDbRunner.run(ctx, async ({ db }) => {
      const expiredGrants = await db
        .selectFrom('break_glass_grants')
        .select(['id', 'user_id', 'break_glass_request_id'])
        .where('tenant_id', '=', params.tenantId)
        .where('workspace_id', '=', params.workspaceId)
        .where('status', '=', 'ACTIVE')
        .where('revoked_at', 'is', null)
        .where('ttl_expires_at', '<=', now)
        .execute();

      const expiredGrantIds: string[] = [];
      const bumpedUserIds: string[] = [];
      let revokedSessionsCount = 0;

      for (const grant of expiredGrants) {
        await db
          .updateTable('break_glass_grants')
          .set({
            status: 'EXPIRED',
            revoked_at: now,
            updated_at: now,
            updated_by: params.actorId,
            row_version: sql`row_version + 1`,
          })
          .where('id', '=', grant.id)
          .execute();

        await db
          .updateTable('break_glass_requests')
          .set({
            status: 'EXPIRED',
            revoked_at: now,
            updated_at: now,
            updated_by: params.actorId,
            row_version: sql`row_version + 1`,
          })
          .where('id', '=', grant.break_glass_request_id)
          .where('status', '=', 'APPROVED')
          .execute();

        const ppvRes = await sql<{ acl_epoch: string; permission_version: string }>`
          INSERT INTO public.principal_permission_versions (
            tenant_id, workspace_id, principal_type, principal_id,
            acl_epoch, permission_version, last_bump_reason, last_bumped_at,
            created_by, updated_by
          ) VALUES (
            ${params.tenantId}::uuid,
            NULL,
            'USER',
            ${grant.user_id}::uuid,
            1,
            2,
            'BREAK_GLASS_EXPIRED',
            now(),
            ${params.actorId}::uuid,
            ${params.actorId}::uuid
          )
          ON CONFLICT (tenant_id, principal_type, principal_id)
          DO UPDATE SET
            permission_version = public.principal_permission_versions.permission_version + 1,
            last_bump_reason = 'BREAK_GLASS_EXPIRED',
            last_bumped_at = now(),
            updated_at = now(),
            updated_by = ${params.actorId}::uuid,
            row_version = public.principal_permission_versions.row_version + 1
          RETURNING acl_epoch::text, permission_version::text
        `.execute(db);

        const newVersion = Number(ppvRes.rows[0]?.permission_version ?? 2);
        const aclEpoch = Number(ppvRes.rows[0]?.acl_epoch ?? 1);

        await db
          .insertInto('security_revocation_ledger')
          .values({
            tenant_id: params.tenantId,
            workspace_id: params.workspaceId,
            event_kind: 'BREAK_GLASS_REVOKED',
            principal_type: 'USER',
            principal_id: grant.user_id,
            acl_epoch: String(aclEpoch),
            permission_version_at_event: String(newVersion),
            revoked_grant_id: grant.id,
            reason_redacted: 'Break-glass TTL expired automatically',
            created_by: params.actorId,
            correlation_id: correlationId,
          })
          .execute();

        const revokedSessions = await db
          .updateTable('user_sessions')
          .set({
            status: 'REVOKED',
            revoked_at: now,
            revoked_reason: 'BREAK_GLASS_EXPIRED',
            pwa_offline_cache_epoch: sql`pwa_offline_cache_epoch + 1`,
            updated_at: now,
            updated_by: params.actorId,
            row_version: sql`row_version + 1`,
          })
          .where('tenant_id', '=', params.tenantId)
          .where('user_id', '=', grant.user_id)
          .where('is_break_glass_session', '=', true)
          .where('status', '=', 'ACTIVE')
          .returning(['id'])
          .execute();

        revokedSessionsCount += revokedSessions.length;

        await db
          .insertInto('internal_outbox_events')
          .values({
            tenant_id: params.tenantId,
            workspace_id: params.workspaceId,
            lane: 'REALTIME_CRITICAL',
            aggregate_type: 'PRINCIPAL',
            aggregate_id: grant.user_id,
            event_type: 'M14.PermissionVersionBumped',
            schema_version: '1.1',
            payload_json: JSON.stringify({
              principal_type: 'USER',
              principal_id: grant.user_id,
              acl_epoch: aclEpoch,
              new_permission_version: newVersion,
              reason: 'BREAK_GLASS_EXPIRED',
              revoked_grant_ids: [grant.id],
            }),
            idempotency_key: `bg-expired-${grant.id}`,
            correlation_id: correlationId,
            status: 'PENDING',
            created_by: params.actorId,
            updated_by: params.actorId,
          })
          .onConflict((oc) => oc.columns(['tenant_id', 'idempotency_key']).doNothing())
          .execute();

        expiredGrantIds.push(grant.id);
        bumpedUserIds.push(grant.user_id);
      }

      return {
        expiredGrantIds,
        revokedSessionsCount,
        bumpedUserIds,
      };
    });
  }
}
