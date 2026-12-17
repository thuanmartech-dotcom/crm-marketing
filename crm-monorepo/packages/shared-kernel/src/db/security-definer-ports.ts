import type {
  ResolveConnectionScopeByWebhookEndpointInput,
  ResolveConnectionScopeByWebhookEndpointOutput,
} from '@crm/contracts/c14';
import { sql } from 'kysely';
import pg from 'pg';
import type { ScopedDbTransactionRunner } from './scoped-db-transaction-runner.js';
import type { ScopedDbContext } from './types.js';

export interface PortalClientWriteGrantCheckResult {
  readonly authorized: boolean;
  readonly agencyWorkspaceId: string | null;
  readonly clientWorkspaceId: string | null;
  readonly portalPrincipalId: string | null;
}

/**
 * Sanctioned SECURITY DEFINER Bootstrap Port #1 (ADR-002 & ADR-010 §2):
 * Resolves (connection_id, tenant_id, workspace_id, workspace_type, acting_principal_id, permission_version)
 * before a webhook request has 6-GUC session context.
 */
export async function callResolveConnectionScopeByWebhookEndpoint(
  pool: pg.Pool,
  input: ResolveConnectionScopeByWebhookEndpointInput,
  options?: { enforceLocalRole?: 'app_runtime_role' | 'worker_runtime_role' },
): Promise<ResolveConnectionScopeByWebhookEndpointOutput | null> {
  const client = await pool.connect();
  let txActive = false;
  try {
    await client.query('BEGIN');
    txActive = true;
    if (options?.enforceLocalRole) {
      await client.query(`SET LOCAL ROLE ${options.enforceLocalRole}`);
    }
    const res = await client.query<{
      connection_id: string;
      tenant_id: string;
      workspace_id: string;
      workspace_type: 'AGENCY' | 'CLIENT';
      connection_status: ResolveConnectionScopeByWebhookEndpointOutput['connection_status'];
      acting_principal_id: string;
      permission_version: string | number;
    }>(
      `SELECT connection_id, tenant_id, workspace_id, workspace_type, connection_status, acting_principal_id, permission_version
       FROM public.resolve_connection_scope_by_webhook_endpoint($1::varchar, $2::text, $3::char(64))`,
      [input.provider, input.provider_namespace, input.webhook_endpoint_token],
    );
    await client.query('COMMIT');
    txActive = false;

    const row = res.rows[0];
    if (!row) return null;

    return {
      connection_id: row.connection_id,
      tenant_id: row.tenant_id,
      workspace_id: row.workspace_id,
      workspace_type: row.workspace_type,
      connection_status: row.connection_status,
      acting_principal_id: row.acting_principal_id,
      permission_version: Number(row.permission_version),
      resolved_via: 'SECURITY_DEFINER_BOOTSTRAP_PORT',
      correlation_id: input.correlation_id,
    };
  } catch (err) {
    if (txActive) {
      try {
        await client.query('ROLLBACK');
      } catch {
        // preserve original error
      }
    }
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Sanctioned SECURITY DEFINER Controlled Write Port #2 (ADR-002 & ADR-009):
 * Executes strictly inside ScopedDbTransactionRunner (6-GUC bound) to verify PORTAL_CLIENT
 * identity & active Contract_Workspace_Grants relation.
 */
export async function callVerifyPortalClientWriteGrant(
  runner: ScopedDbTransactionRunner,
  ctx: ScopedDbContext,
  contractGrantId: string,
  requiredRelation: string,
): Promise<PortalClientWriteGrantCheckResult> {
  return runner.run(ctx, async ({ db }) => {
    const result = await sql<{
      authorized: boolean;
      agency_workspace_id: string | null;
      client_workspace_id: string | null;
      portal_principal_id: string | null;
    }>`
      SELECT authorized, agency_workspace_id, client_workspace_id, portal_principal_id
      FROM public.verify_portal_client_write_grant(${contractGrantId}::uuid, ${requiredRelation}::text)
    `.execute(db);

    const row = result.rows[0];
    if (!row || !row.authorized) {
      return {
        authorized: false,
        agencyWorkspaceId: null,
        clientWorkspaceId: null,
        portalPrincipalId: null,
      };
    }

    return {
      authorized: true,
      agencyWorkspaceId: row.agency_workspace_id,
      clientWorkspaceId: row.client_workspace_id,
      portalPrincipalId: row.portal_principal_id,
    };
  });
}

/**
 * Pool factory kept strictly inside packages/shared-kernel/src/db/** so apps/api and
 * apps/worker never import raw `pg` (enforced by ESLint `crm/no-raw-pg-pool-query`).
 */
export function createManagedPgPool(config: {
  connectionString: string;
  max?: number;
  applicationName?: string;
}): pg.Pool {
  return new pg.Pool({
    connectionString: config.connectionString,
    max: config.max ?? 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    allowExitOnIdle: true,
    application_name: config.applicationName ?? 'crm_sl00_pool',
  });
}
