import pg from 'pg';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { runSl00Migrations } from '../src/migrator.js';

const GM08_TENANT_ID = '00000000-0000-4000-8000-000000000001';
const GM08_ACTOR_ID = '00000000-0000-4000-8000-000000000002';
const GM08_LE_ID = '00000000-0000-4000-8000-000000000010';
const GM08_AGENCY_WS_ID = '00000000-0000-4000-8000-000000000020';

const TENANT_B_ID = '00000000-0000-4000-8000-000000000099';
const TENANT_B_ACTOR_ID = '00000000-0000-4000-8000-000000000098';
const TENANT_B_WS_ID = '00000000-0000-4000-8000-000000000097';
const TENANT_B_LE_ID = '00000000-0000-4000-8000-000000000096';

const CLIENT_WS_ID = '00000000-0000-4000-8000-000000000021';
const PORTAL_PRINCIPAL_ID = '00000000-0000-4000-8000-000000000022';
const AGENCY_USER_ID = '00000000-0000-4000-8000-000000000023';

const NHOM_C_TABLES = [
  'security_revocation_ledger',
  'approval_decisions',
  'audit_logs',
  'backup_drill_logs',
  'consent_logs',
  'deletion_ledger',
  'send_attempts',
] as const;

const RUNTIME_ROLES = [
  'app_runtime_role',
  'worker_runtime_role',
  'privacy_erasure_system_role',
  'maintenance_compliance_role',
] as const;

async function bindSixGucs(
  client: pg.Client,
  ctx: {
    tenantId: string;
    workspaceId: string | null;
    workspaceType: 'AGENCY' | 'CLIENT' | 'SYSTEM';
    principalId: string;
    permissionVersion: number;
    actingMode: 'DIRECT' | 'DELEGATED' | 'BREAK_GLASS' | 'SYSTEM_WORKER';
  },
): Promise<void> {
  await client.query(
    `SELECT
      set_config('app.current_tenant_id', $1, true),
      set_config('app.current_workspace_id', $2, true),
      set_config('app.current_workspace_type', $3, true),
      set_config('app.current_principal_id', $4, true),
      set_config('app.current_permission_version', $5, true),
      set_config('app.current_acting_mode', $6, true)`,
    [
      ctx.tenantId,
      ctx.workspaceId ?? '',
      ctx.workspaceType,
      ctx.principalId,
      String(ctx.permissionVersion),
      ctx.actingMode,
    ],
  );
}

describe('SL00 Physical DDL 60 Tables, FORCE RLS, Roles, Nhóm C, INV-27 & GM-08 on REAL PostgreSQL 16', () => {
  let container: StartedPostgreSqlContainer | null = null;
  let adminConnectionString = '';
  let adminClient: pg.Client;

  beforeAll(async () => {
    const externalAdminUrl = process.env.PG_TEST_ADMIN_URL;
    if (externalAdminUrl) {
      adminConnectionString = externalAdminUrl;
    } else {
      container = await new PostgreSqlContainer('postgres:16.4-alpine')
        .withDatabase('crm_sl00_test')
        .withUsername('postgres')
        .withPassword('postgres')
        .start();
      adminConnectionString = container.getConnectionUri();
    }

    adminClient = new pg.Client({ connectionString: adminConnectionString });
    await adminClient.connect();
  }, 120_000);

  afterAll(async () => {
    if (adminClient) {
      await adminClient.end();
    }
    if (container) {
      await container.stop();
    }
  });

  it('1. Clean Install 0001..0006 under migration_owner_role + idempotent re-run + exact 60 tables + 24 partitions + 4 extensions (NO vector)', async () => {
    const firstRun = await runSl00Migrations({ adminConnectionString });
    expect(firstRun.serverVersionNum).toBeGreaterThanOrEqual(160000);
    expect(firstRun.records).toHaveLength(6);

    // Re-run must be 100% idempotent (0 newly applied, 6 skipped)
    const secondRun = await runSl00Migrations({ adminConnectionString });
    expect(secondRun.appliedCount).toBe(0);
    expect(secondRun.skippedCount).toBe(6);

    // Exact 60 logical tables in public schema (excluding child partitions)
    const tableRes = await adminClient.query<{ relname: string; relkind: string }>(
      `SELECT c.relname, c.relkind
       FROM pg_class c
       JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE n.nspname = 'public'
         AND c.relkind IN ('r', 'p')
         AND c.relispartition = false
       ORDER BY c.relname`,
    );
    expect(tableRes.rows).toHaveLength(60);

    // Exact 24 monthly partitions for audit_logs (2026_01..2027_12)
    const partRes = await adminClient.query<{ child_name: string }>(
      `SELECT child.relname AS child_name
       FROM pg_inherits i
       JOIN pg_class parent ON parent.oid = i.inhparent
       JOIN pg_class child ON child.oid = i.inhrelid
       WHERE parent.relname = 'audit_logs'
       ORDER BY child.relname`,
    );
    expect(partRes.rows).toHaveLength(24);
    expect(partRes.rows[0]?.child_name).toBe('audit_logs_2026_01');
    expect(partRes.rows[23]?.child_name).toBe('audit_logs_2027_12');

    // Exact 4 SL00 extensions installed, vector strictly absent
    const extRes = await adminClient.query<{ extname: string }>(
      `SELECT extname FROM pg_extension WHERE extname IN ('pgcrypto', 'btree_gist', 'pg_trgm', 'unaccent', 'vector') ORDER BY extname`,
    );
    expect(extRes.rows.map((r) => r.extname)).toEqual([
      'btree_gist',
      'pg_trgm',
      'pgcrypto',
      'unaccent',
    ]);
  });

  it('2. 60/60 tables have ENABLE + FORCE ROW LEVEL SECURITY and are owned by migration_owner_role', async () => {
    const rlsRes = await adminClient.query<{
      relname: string;
      relrowsecurity: boolean;
      relforcerowsecurity: boolean;
      owner_name: string;
    }>(
      `SELECT c.relname, c.relrowsecurity, c.relforcerowsecurity, pg_get_userbyid(c.relowner) AS owner_name
       FROM pg_class c
       JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE n.nspname = 'public'
         AND c.relkind IN ('r', 'p')
         AND c.relispartition = false`,
    );

    expect(rlsRes.rows).toHaveLength(60);
    for (const row of rlsRes.rows) {
      expect(row.relrowsecurity, `${row.relname} missing ENABLE RLS`).toBe(true);
      expect(row.relforcerowsecurity, `${row.relname} missing FORCE RLS`).toBe(true);
      expect(row.owner_name, `${row.relname} owner mismatch`).toBe('migration_owner_role');
    }
  });

  it('3. All 5 PG roles exist; 4 runtime roles are NOSUPERUSER NOBYPASSRLS; maintenance_compliance_role is NOINHERIT', async () => {
    const roleRes = await adminClient.query<{
      rolname: string;
      rolsuper: boolean;
      rolbypassrls: boolean;
      rolinherit: boolean;
    }>(
      `SELECT rolname, rolsuper, rolbypassrls, rolinherit
       FROM pg_roles
       WHERE rolname IN (
         'migration_owner_role',
         'app_runtime_role',
         'worker_runtime_role',
         'privacy_erasure_system_role',
         'maintenance_compliance_role'
       )
       ORDER BY rolname`,
    );

    expect(roleRes.rows).toHaveLength(5);
    for (const row of roleRes.rows) {
      expect(row.rolsuper, `${row.rolname} must be NOSUPERUSER`).toBe(false);
      expect(row.rolbypassrls, `${row.rolname} must be NOBYPASSRLS`).toBe(false);
      if (row.rolname === 'maintenance_compliance_role') {
        expect(row.rolinherit).toBe(false);
      }
    }
  });

  it('4. Negative RLS Smoke Tests: missing 6-GUC fail-closed, cross-tenant isolation, CLIENT blocked from Nhóm B-Gov & Users Membership RLS, 2-way Contract_Workspace_Grants', async () => {
    // Prepare fixture records inside Tenant A (CLIENT workspace + Agency user + Portal client + active grant) and Tenant B
    await adminClient.query('BEGIN');
    try {
      await adminClient.query('SET LOCAL ROLE migration_owner_role');
      await bindSixGucs(adminClient, {
        tenantId: GM08_TENANT_ID,
        workspaceId: GM08_AGENCY_WS_ID,
        workspaceType: 'SYSTEM',
        principalId: GM08_ACTOR_ID,
        permissionVersion: 1,
        actingMode: 'SYSTEM_WORKER',
      });

      await adminClient.query(
        `INSERT INTO public.workspaces (
           id, tenant_id, code, name, workspace_type, client_account_id,
           default_legal_entity_id, processing_scope, status, created_by, updated_by
         )
         VALUES (
           $1, $2, 'WS_CLIENT_DEMO', 'Client Demo Portal', 'CLIENT',
           '00000000-0000-4000-8000-000000000555', $4, 'AGGREGATE_ONLY', 'ACTIVE', $3, $3
         )
         ON CONFLICT (tenant_id, code) DO NOTHING`,
        [CLIENT_WS_ID, GM08_TENANT_ID, GM08_ACTOR_ID, GM08_LE_ID],
      );

      await adminClient.query(
        `INSERT INTO public.principals (id, tenant_id, workspace_id, principal_type, status, display_label_redacted, created_by, updated_by)
         VALUES ($1, $2, NULL, 'USER', 'ACTIVE', 'Agency Staff A', $3, $3)
         ON CONFLICT (tenant_id, id) DO NOTHING`,
        [AGENCY_USER_ID, GM08_TENANT_ID, GM08_ACTOR_ID],
      );

      // Provision PORTAL_CLIENT principal inside its own CLIENT workspace scope (ADR-002 fan-out)
      await bindSixGucs(adminClient, {
        tenantId: GM08_TENANT_ID,
        workspaceId: CLIENT_WS_ID,
        workspaceType: 'SYSTEM',
        principalId: GM08_ACTOR_ID,
        permissionVersion: 1,
        actingMode: 'SYSTEM_WORKER',
      });
      await adminClient.query(
        `INSERT INTO public.principals (id, tenant_id, workspace_id, principal_type, status, display_label_redacted, created_by, updated_by)
         VALUES ($1, $2, $3, 'PORTAL_CLIENT', 'ACTIVE', 'Portal Client A', $4, $4)
         ON CONFLICT (tenant_id, id) DO NOTHING`,
        [PORTAL_PRINCIPAL_ID, GM08_TENANT_ID, CLIENT_WS_ID, GM08_ACTOR_ID],
      );

      // Switch back to AGENCY workspace scope for Agency Staff A membership & grant
      await bindSixGucs(adminClient, {
        tenantId: GM08_TENANT_ID,
        workspaceId: GM08_AGENCY_WS_ID,
        workspaceType: 'SYSTEM',
        principalId: GM08_ACTOR_ID,
        permissionVersion: 1,
        actingMode: 'SYSTEM_WORKER',
      });

      await adminClient.query(
        `INSERT INTO public.users (id, tenant_id, principal_type, auth_subject, email, display_name, status, created_by, updated_by)
         VALUES ($1, $2, 'USER', 'oidc|staff-a', 'staff.a@agency.local', 'Agency Staff A', 'ACTIVE', $3, $3)
         ON CONFLICT (tenant_id, id) DO NOTHING`,
        [AGENCY_USER_ID, GM08_TENANT_ID, GM08_ACTOR_ID],
      );

      await adminClient.query(
        `INSERT INTO public.memberships (tenant_id, workspace_id, principal_id, principal_type, status, created_by, updated_by)
         VALUES ($1, $2, $3, 'USER', 'ACTIVE', $4, $4)
         ON CONFLICT DO NOTHING`,
        [GM08_TENANT_ID, GM08_AGENCY_WS_ID, AGENCY_USER_ID, GM08_ACTOR_ID],
      );

      await adminClient.query(
        `INSERT INTO public.contract_workspace_grants (
           tenant_id, workspace_id, contract_id, agency_workspace_id, client_workspace_id,
           allowed_relations, valid_from, created_by, updated_by
         )
         VALUES (
           $1, $2, '00000000-0000-4000-8000-000000000777', $2, $3,
           '["DELIVERABLE","REPORT_SNAPSHOT"]'::jsonb,
           now() - interval '1 hour', $4, $4
         )
         ON CONFLICT DO NOTHING`,
        [GM08_TENANT_ID, GM08_AGENCY_WS_ID, CLIENT_WS_ID, GM08_ACTOR_ID],
      );

      // Provision Tenant B for cross-tenant isolation proof
      await bindSixGucs(adminClient, {
        tenantId: TENANT_B_ID,
        workspaceId: TENANT_B_WS_ID,
        workspaceType: 'SYSTEM',
        principalId: TENANT_B_ACTOR_ID,
        permissionVersion: 1,
        actingMode: 'SYSTEM_WORKER',
      });
      await adminClient.query(
        `INSERT INTO public.tenants (id, tenant_id, code, name, operating_mode, default_timezone, status, created_by, updated_by)
         VALUES ($1, $1, 'TENANT_B', 'Tenant B Isolated', 'SOLO_PILOT', 'Asia/Ho_Chi_Minh', 'ACTIVE', $2, $2)
         ON CONFLICT (code) DO NOTHING`,
        [TENANT_B_ID, TENANT_B_ACTOR_ID],
      );
      await adminClient.query(
        `INSERT INTO public.principals (id, tenant_id, principal_type, status, display_label_redacted, created_by, updated_by)
         VALUES ($1, $2, 'SERVICE_PRINCIPAL', 'ACTIVE', 'Tenant B Orchestrator', $1, $1)
         ON CONFLICT (tenant_id, id) DO NOTHING`,
        [TENANT_B_ACTOR_ID, TENANT_B_ID],
      );
      await adminClient.query(
        `INSERT INTO public.legal_entities (id, tenant_id, code, legal_name, tax_code, default_currency, status, created_by, updated_by)
         VALUES ($1, $2, 'LE_B', 'Tenant B Legal Entity', 'TAX-B-01', 'VND', 'ACTIVE', $3, $3)
         ON CONFLICT (tenant_id, code) DO NOTHING`,
        [TENANT_B_LE_ID, TENANT_B_ID, TENANT_B_ACTOR_ID],
      );
      await adminClient.query(
        `INSERT INTO public.workspaces (id, tenant_id, code, name, workspace_type, default_legal_entity_id, status, created_by, updated_by)
         VALUES ($1, $2, 'WS_B', 'Tenant B Agency', 'AGENCY', $4, 'ACTIVE', $3, $3)
         ON CONFLICT (tenant_id, code) DO NOTHING`,
        [TENANT_B_WS_ID, TENANT_B_ID, TENANT_B_ACTOR_ID, TENANT_B_LE_ID],
      );

      await adminClient.query('COMMIT');
    } catch (err) {
      await adminClient.query('ROLLBACK');
      throw err;
    }

    // 4a. Missing 6-GUC under app_runtime_role -> fail-closed 0 rows
    await adminClient.query('BEGIN');
    try {
      await adminClient.query('SET LOCAL ROLE app_runtime_role');
      const r1 = await adminClient.query<{ cnt: string }>('SELECT count(*)::text AS cnt FROM public.tenants');
      const r2 = await adminClient.query<{ cnt: string }>('SELECT count(*)::text AS cnt FROM public.policy_versions');
      const r3 = await adminClient.query<{ cnt: string }>('SELECT count(*)::text AS cnt FROM public.feature_flag_configs');
      expect(r1.rows[0]?.cnt).toBe('0');
      expect(r2.rows[0]?.cnt).toBe('0');
      expect(r3.rows[0]?.cnt).toBe('0');
      await adminClient.query('ROLLBACK');
    } finally {
      // tx rolled back
    }

    // 4b. Cross-tenant isolation: Tenant B AGENCY sees 0 rows of Tenant A
    await adminClient.query('BEGIN');
    try {
      await adminClient.query('SET LOCAL ROLE app_runtime_role');
      await bindSixGucs(adminClient, {
        tenantId: TENANT_B_ID,
        workspaceId: TENANT_B_WS_ID,
        workspaceType: 'AGENCY',
        principalId: TENANT_B_ACTOR_ID,
        permissionVersion: 1,
        actingMode: 'DIRECT',
      });
      const leCodes = await adminClient.query<{ code: string }>('SELECT code FROM public.legal_entities');
      const brCount = await adminClient.query<{ cnt: string }>('SELECT count(*)::text AS cnt FROM public.branches');
      const ffCount = await adminClient.query<{ cnt: string }>('SELECT count(*)::text AS cnt FROM public.feature_flag_configs');
      expect(leCodes.rows.map((r) => r.code)).toEqual(['LE_B']);
      expect(brCount.rows[0]?.cnt).toBe('0');
      expect(ffCount.rows[0]?.cnt).toBe('0');
      await adminClient.query('ROLLBACK');
    } finally {
      // tx rolled back
    }

    // 4c. CLIENT workspace blocked from Nhóm B-Gov & Agency Users, allowed Nhóm B-Catalog SELECT & 2-way Grant SELECT (not write)
    await adminClient.query('BEGIN');
    try {
      await adminClient.query('SET LOCAL ROLE app_runtime_role');
      await bindSixGucs(adminClient, {
        tenantId: GM08_TENANT_ID,
        workspaceId: CLIENT_WS_ID,
        workspaceType: 'CLIENT',
        principalId: PORTAL_PRINCIPAL_ID,
        permissionVersion: 1,
        actingMode: 'DIRECT',
      });

      // Nhóm B-Gov MUST return 0 rows to CLIENT workspace
      for (const govTable of [
        'policy_versions',
        'feature_flag_configs',
        'privacy_requests',
        'legal_holds',
        'break_glass_requests',
        'users',
      ]) {
        const res = await adminClient.query<{ cnt: string }>(
          `SELECT count(*)::text AS cnt FROM public.${govTable}`,
        );
        expect(res.rows[0]?.cnt, `CLIENT workspace leaked ${govTable}`).toBe('0');
      }

      // Nhóm B-Catalog MUST be readable by CLIENT workspace
      const branches = await adminClient.query<{ cnt: string }>('SELECT count(*)::text AS cnt FROM public.branches');
      expect(Number(branches.rows[0]?.cnt)).toBe(2);

      // 2-way Contract_Workspace_Grants SELECT succeeds for target client_workspace_id
      const grants = await adminClient.query<{ cnt: string }>(
        'SELECT count(*)::text AS cnt FROM public.contract_workspace_grants',
      );
      expect(grants.rows[0]?.cnt).toBe('1');

      // CLIENT workspace write to Contract_Workspace_Grants MUST fail RLS WITH CHECK (42501)
      await expect(
        adminClient.query(
          `INSERT INTO public.contract_workspace_grants (
             tenant_id, workspace_id, contract_id, agency_workspace_id, client_workspace_id,
             allowed_relations, valid_from, created_by, updated_by
           )
           VALUES (
             $1, $2, '00000000-0000-4000-8000-000000000888', $2, $4,
             '["DELIVERABLE"]'::jsonb, now(), $3, $3
           )`,
          [GM08_TENANT_ID, CLIENT_WS_ID, PORTAL_PRINCIPAL_ID, GM08_AGENCY_WS_ID],
        ),
      ).rejects.toMatchObject({ code: '42501' });

      await adminClient.query('ROLLBACK');
    } finally {
      // tx rolled back
    }
  });

  it('5. Nhóm C Append-Only immutability: REVOKE UPDATE/DELETE across ALL 7 tables & ALL 4 runtime roles + direct child partition locked', async () => {
    for (const role of RUNTIME_ROLES) {
      for (const table of NHOM_C_TABLES) {
        await adminClient.query('BEGIN');
        try {
          await adminClient.query(`SET LOCAL ROLE ${role}`);
          await bindSixGucs(adminClient, {
            tenantId: GM08_TENANT_ID,
            workspaceId: GM08_AGENCY_WS_ID,
            workspaceType: 'SYSTEM',
            principalId: GM08_ACTOR_ID,
            permissionVersion: 1,
            actingMode: 'SYSTEM_WORKER',
          });

          await expect(
            adminClient.query(`DELETE FROM public.${table}`),
            `${role} MUST fail DELETE on ${table}`,
          ).rejects.toMatchObject({ code: '42501' });
        } finally {
          await adminClient.query('ROLLBACK');
        }

        await adminClient.query('BEGIN');
        try {
          await adminClient.query(`SET LOCAL ROLE ${role}`);
          await bindSixGucs(adminClient, {
            tenantId: GM08_TENANT_ID,
            workspaceId: GM08_AGENCY_WS_ID,
            workspaceType: 'SYSTEM',
            principalId: GM08_ACTOR_ID,
            permissionVersion: 1,
            actingMode: 'SYSTEM_WORKER',
          });

          await expect(
            adminClient.query(`UPDATE public.${table} SET correlation_id = correlation_id`),
            `${role} MUST fail UPDATE on ${table}`,
          ).rejects.toMatchObject({ code: '42501' });
        } finally {
          await adminClient.query('ROLLBACK');
        }
      }

      // Direct access to child partition audit_logs_2026_12 MUST also fail with 42501
      await adminClient.query('BEGIN');
      try {
        await adminClient.query(`SET LOCAL ROLE ${role}`);
        await expect(
          adminClient.query('SELECT count(*) FROM public.audit_logs_2026_12'),
          `${role} MUST NOT access child partition audit_logs_2026_12 directly`,
        ).rejects.toMatchObject({ code: '42501' });
      } finally {
        await adminClient.query('ROLLBACK');
      }
    }

    // privacy_erasure_system_role MUST NOT INSERT on Nhóm C
    await adminClient.query('BEGIN');
    try {
      await adminClient.query('SET LOCAL ROLE privacy_erasure_system_role');
      await bindSixGucs(adminClient, {
        tenantId: GM08_TENANT_ID,
        workspaceId: GM08_AGENCY_WS_ID,
        workspaceType: 'SYSTEM',
        principalId: GM08_ACTOR_ID,
        permissionVersion: 1,
        actingMode: 'SYSTEM_WORKER',
      });
      await expect(
        adminClient.query(
          `INSERT INTO public.audit_logs (
             tenant_id, workspace_id, actor_id, actor_type, action, target_type,
             occurred_at, created_by, correlation_id
           ) VALUES ($1, $2, $3, 'SYSTEM', 'FORBIDDEN_INSERT', 'TENANT', TIMESTAMPTZ '2026-12-16T00:00:00Z', $3, $3)`,
          [GM08_TENANT_ID, GM08_AGENCY_WS_ID, GM08_ACTOR_ID],
        ),
      ).rejects.toMatchObject({ code: '42501' });
    } finally {
      await adminClient.query('ROLLBACK');
    }
  });

  it('6. Global cross-tenant anti-hijack index on channel_connections (SEC-U02) blocks duplicate active external account across tenants', async () => {
    await adminClient.query('BEGIN');
    try {
      await adminClient.query('SET LOCAL ROLE app_runtime_role');
      await bindSixGucs(adminClient, {
        tenantId: GM08_TENANT_ID,
        workspaceId: GM08_AGENCY_WS_ID,
        workspaceType: 'AGENCY',
        principalId: GM08_ACTOR_ID,
        permissionVersion: 1,
        actingMode: 'DIRECT',
      });

      await adminClient.query(
        `INSERT INTO public.channel_connections (
           tenant_id, workspace_id, provider, provider_category, provider_namespace,
           external_account_id, webhook_endpoint_token, display_name, capability_profile,
           api_version, status, owner_user_id, created_by, updated_by
         ) VALUES (
           $1, $2, 'ZALO_OA', 'MESSAGING', 'oa_global_01',
           'ext_acc_01', repeat('a', 64), 'Tenant A OA', 'STANDARD',
           'v3.0', 'ACTIVE', $3, $3, $3
         )`,
        [GM08_TENANT_ID, GM08_AGENCY_WS_ID, GM08_ACTOR_ID],
      );

      await bindSixGucs(adminClient, {
        tenantId: TENANT_B_ID,
        workspaceId: TENANT_B_WS_ID,
        workspaceType: 'AGENCY',
        principalId: TENANT_B_ACTOR_ID,
        permissionVersion: 1,
        actingMode: 'DIRECT',
      });

      await expect(
        adminClient.query(
          `INSERT INTO public.channel_connections (
             tenant_id, workspace_id, provider, provider_category, provider_namespace,
             external_account_id, webhook_endpoint_token, display_name, capability_profile,
             api_version, status, owner_user_id, created_by, updated_by
           ) VALUES (
             $1, $2, 'ZALO_OA', 'MESSAGING', 'oa_global_01',
             'ext_acc_01', repeat('b', 64), 'Tenant B Hijack OA', 'STANDARD',
             'v3.0', 'ACTIVE', $3, $3, $3
           )`,
          [TENANT_B_ID, TENANT_B_WS_ID, TENANT_B_ACTOR_ID],
        ),
      ).rejects.toMatchObject({ code: '23505' });
    } finally {
      await adminClient.query('ROLLBACK');
    }
  });

  it('7. audit_logs monthly RANGE partitioning routes 2026-12-16 into audit_logs_2026_12 and internal_notifications enforces UNIQUE NULLS NOT DISTINCT', async () => {
    await adminClient.query('BEGIN');
    try {
      await adminClient.query('SET LOCAL ROLE app_runtime_role');
      await bindSixGucs(adminClient, {
        tenantId: GM08_TENANT_ID,
        workspaceId: GM08_AGENCY_WS_ID,
        workspaceType: 'AGENCY',
        principalId: GM08_ACTOR_ID,
        permissionVersion: 1,
        actingMode: 'SYSTEM_WORKER',
      });

      const auditIns = await adminClient.query<{ part_name: string }>(
        `INSERT INTO public.audit_logs (
           tenant_id, workspace_id, actor_id, actor_type, action, target_type,
           occurred_at, created_by, correlation_id
         ) VALUES (
           $1, $2, $3, 'SYSTEM', 'SL00_PARTITION_SMOKE', 'TENANT',
           TIMESTAMPTZ '2026-12-16T02:00:00Z', $3, $3
         )
         RETURNING tableoid::regclass::text AS part_name`,
        [GM08_TENANT_ID, GM08_AGENCY_WS_ID, GM08_ACTOR_ID],
      );
      expect(auditIns.rows[0]?.part_name).toBe('audit_logs_2026_12');

      // internal_notifications UNIQUE NULLS NOT DISTINCT (tenant_id, workspace_id, dedup_key) when workspace_id IS NULL
      await adminClient.query(
        `INSERT INTO public.internal_notifications (
           tenant_id, workspace_id, recipient_id, source_module, source_event_id,
           source_resource_type, source_resource_id, priority_tier, title_redacted,
           deep_link_ref, dedup_key, status, expires_at, created_by, updated_by
         ) VALUES (
           $1, NULL, $2, 'M23', $2,
           'TENANT', $1, 'URGENT', 'Tenant mode alert',
           '/ops/settings', 'dedup-null-ws-01', 'PENDING', now() + interval '1 hour', $2, $2
         )`,
        [GM08_TENANT_ID, GM08_ACTOR_ID],
      );

      await expect(
        adminClient.query(
          `INSERT INTO public.internal_notifications (
             tenant_id, workspace_id, recipient_id, source_module, source_event_id,
             source_resource_type, source_resource_id, priority_tier, title_redacted,
             deep_link_ref, dedup_key, status, expires_at, created_by, updated_by
           ) VALUES (
             $1, NULL, $2, 'M23', $2,
             'TENANT', $1, 'URGENT', 'Duplicate tenant mode alert',
             '/ops/settings', 'dedup-null-ws-01', 'PENDING', now() + interval '1 hour', $2, $2
           )`,
          [GM08_TENANT_ID, GM08_ACTOR_ID],
        ),
      ).rejects.toMatchObject({ code: '23505' });
    } finally {
      await adminClient.query('ROLLBACK');
    }
  });

  it('8. enforce_inv27_content_immutable_guard() enforces immutable content_sha256, role lock, Legal Hold lock, and multi-subject 1 -> 2 scrub', async () => {
    const ledger1 = '11111111-1111-4111-8111-111111111101';
    const ledger2 = '11111111-1111-4111-8111-111111111102';
    const hold1 = '22222222-2222-4222-8222-222222222201';
    const origSha = 'a'.repeat(64);
    const scrubSha1 = 'b'.repeat(64);
    const scrubSha2 = 'c'.repeat(64);

    await adminClient.query('BEGIN');
    try {
      await adminClient.query(`
        CREATE TEMP TABLE inv27_test_fixture (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          body_text text NOT NULL,
          content_sha256 char(64) NOT NULL,
          active_legal_hold_ids uuid[] NOT NULL DEFAULT '{}',
          redacted_deletion_ledger_ids uuid[] NOT NULL DEFAULT '{}',
          privacy_redaction_count int NOT NULL DEFAULT 0,
          redacted_content_sha256 char(64) NULL,
          privacy_redacted_at timestamptz NULL
        ) ON COMMIT DROP
      `);
      await adminClient.query(`
        CREATE TRIGGER trg_inv27_fixture
        BEFORE UPDATE ON inv27_test_fixture
        FOR EACH ROW EXECUTE FUNCTION public.enforce_inv27_content_immutable_guard()
      `);
      await adminClient.query(
        `GRANT SELECT, INSERT, UPDATE ON inv27_test_fixture TO app_runtime_role, privacy_erasure_system_role`,
      );
      const inserted = await adminClient.query<{ id: string }>(
        `INSERT INTO inv27_test_fixture (body_text, content_sha256, active_legal_hold_ids)
         VALUES ('Subject A + Subject B text', $1, ARRAY[$2::uuid])
         RETURNING id`,
        [origSha, hold1],
      );
      const rowId = inserted.rows[0]?.id;
      expect(rowId).toBeDefined();

      // (a) app_runtime_role CANNOT scrub PII
      await adminClient.query('SAVEPOINT sp_role_check');
      await adminClient.query('SET LOCAL ROLE app_runtime_role');
      await expect(
        adminClient.query(
          `UPDATE inv27_test_fixture
           SET body_text = 'scrubbed',
               active_legal_hold_ids = '{}',
               redacted_deletion_ledger_ids = ARRAY[$1::uuid],
               privacy_redaction_count = 1,
               redacted_content_sha256 = $2,
               privacy_redacted_at = now()
           WHERE id = $3`,
          [ledger1, scrubSha1, rowId],
        ),
      ).rejects.toMatchObject({ code: '42501' });
      await adminClient.query('ROLLBACK TO SAVEPOINT sp_role_check');

      // (b) privacy_erasure_system_role CANNOT scrub while active_legal_hold_ids is non-empty
      await adminClient.query('SAVEPOINT sp_hold_check');
      await adminClient.query('SET LOCAL ROLE privacy_erasure_system_role');
      await expect(
        adminClient.query(
          `UPDATE inv27_test_fixture
           SET body_text = 'scrubbed while held',
               redacted_deletion_ledger_ids = ARRAY[$1::uuid],
               privacy_redaction_count = 1,
               redacted_content_sha256 = $2,
               privacy_redacted_at = now()
           WHERE id = $3`,
          [ledger1, scrubSha1, rowId],
        ),
      ).rejects.toMatchObject({ code: '42501' });
      await adminClient.query('ROLLBACK TO SAVEPOINT sp_hold_check');

      // Release Legal Hold first
      await adminClient.query(`UPDATE inv27_test_fixture SET active_legal_hold_ids = '{}' WHERE id = $1`, [rowId]);

      // (c) privacy_erasure_system_role CANNOT alter original content_sha256
      await adminClient.query('SAVEPOINT sp_sha_check');
      await adminClient.query('SET LOCAL ROLE privacy_erasure_system_role');
      await expect(
        adminClient.query(
          `UPDATE inv27_test_fixture SET content_sha256 = $1 WHERE id = $2`,
          [scrubSha1, rowId],
        ),
      ).rejects.toMatchObject({ code: '42501' });
      await adminClient.query('ROLLBACK TO SAVEPOINT sp_sha_check');

      // (d) Sequential multi-subject scrub (1 -> 2) SUCCEEDS under privacy_erasure_system_role
      await adminClient.query('SET LOCAL ROLE privacy_erasure_system_role');
      await adminClient.query(
        `UPDATE inv27_test_fixture
         SET body_text = '[REDACTED-A] + Subject B text',
             redacted_deletion_ledger_ids = ARRAY[$1::uuid],
             privacy_redaction_count = 1,
             redacted_content_sha256 = $2,
             privacy_redacted_at = now()
         WHERE id = $3`,
        [ledger1, scrubSha1, rowId],
      );
      await adminClient.query(
        `UPDATE inv27_test_fixture
         SET body_text = '[REDACTED-A] + [REDACTED-B] text',
             redacted_deletion_ledger_ids = array_append(redacted_deletion_ledger_ids, $1::uuid),
             privacy_redaction_count = 2,
             redacted_content_sha256 = $2,
             privacy_redacted_at = now()
         WHERE id = $3`,
        [ledger2, scrubSha2, rowId],
      );

      const finalRow = await adminClient.query<{
        content_sha256: string;
        redacted_content_sha256: string;
        privacy_redaction_count: number;
        ledger_len: number;
      }>(
        `SELECT content_sha256, redacted_content_sha256, privacy_redaction_count,
                cardinality(redacted_deletion_ledger_ids) AS ledger_len
         FROM inv27_test_fixture WHERE id = $1`,
        [rowId],
      );
      expect(finalRow.rows[0]).toEqual({
        content_sha256: origSha,
        redacted_content_sha256: scrubSha2,
        privacy_redaction_count: 2,
        ledger_len: 2,
      });
    } finally {
      await adminClient.query('ROLLBACK');
    }
  });

  it('9. GM-08 seed integrity: 1 Legal Entity (VND), 2 Branches (HCM/HN), SOLO_PILOT, Break-Glass <= 240m, TEAM >= 3, hmac_key_version=v1, GAP-16 DRAFT, SL01..SL11 flags=OFF', async () => {
    await adminClient.query('BEGIN');
    try {
      await adminClient.query('SET LOCAL ROLE app_runtime_role');
      await bindSixGucs(adminClient, {
        tenantId: GM08_TENANT_ID,
        workspaceId: GM08_AGENCY_WS_ID,
        workspaceType: 'AGENCY',
        principalId: GM08_ACTOR_ID,
        permissionVersion: 1,
        actingMode: 'DIRECT',
      });

      const tenant = await adminClient.query<{
        operating_mode: string;
        default_timezone: string;
      }>('SELECT operating_mode, default_timezone FROM public.tenants');
      expect(tenant.rows).toEqual([
        { operating_mode: 'SOLO_PILOT', default_timezone: 'Asia/Ho_Chi_Minh' },
      ]);

      const les = await adminClient.query<{ code: string; default_currency: string }>(
        'SELECT code, default_currency FROM public.legal_entities',
      );
      expect(les.rows).toEqual([{ code: 'LE_VN_MAIN', default_currency: 'VND' }]);

      const branches = await adminClient.query<{ code: string }>(
        'SELECT code FROM public.branches ORDER BY code',
      );
      expect(branches.rows.map((r) => r.code)).toEqual(['HCM', 'HN']);

      const cal = await adminClient.query<{ calendar_code: string; status: string }>(
        'SELECT calendar_code, status FROM public.system_calendars',
      );
      expect(cal.rows).toEqual([{ calendar_code: 'VN_DEFAULT', status: 'DRAFT' }]);

      const policies = await adminClient.query<{
        policy_code: string;
        status: string;
        config_payload: Record<string, unknown>;
      }>(
        `SELECT pd.policy_code, pv.status, pv.config_payload
         FROM public.policy_versions pv
         JOIN public.policy_definitions pd ON pd.id = pv.policy_definition_id
         ORDER BY pd.policy_code`,
      );
      const policyMap = new Map(policies.rows.map((r) => [r.policy_code, r]));
      expect(policyMap.get('M23_OPERATING_MODE_GOVERNANCE')?.status).toBe('ACTIVE');
      expect(policyMap.get('M23_OPERATING_MODE_GOVERNANCE')?.config_payload).toMatchObject({
        initial_operating_mode: 'SOLO_PILOT',
        team_mode_min_approvers: 3,
        break_glass_max_ttl_minutes: 240,
      });
      expect(policyMap.get('M20_HMAC_KEY_POLICY')?.config_payload).toMatchObject({
        active_hmac_key_version: 'v1',
      });
      expect(policyMap.get('M23_DLP_THRESHOLDS')?.status).toBe('DRAFT');
      expect(policyMap.get('M14_CLIENT_WORKSPACE_DATA_MODE')?.status).toBe('DRAFT');
      expect(policyMap.get('M23_SHARED_CALENDAR_QUIET_HOURS')?.status).toBe('DRAFT');

      const flags = await adminClient.query<{ flag_key: string; state: string }>(
        'SELECT flag_key, state FROM public.feature_flag_configs',
      );
      const sl00Flag = flags.rows.find((f) => f.flag_key === 'SL00_CORE_KERNEL');
      const nonSl00Flags = flags.rows.filter((f) => f.flag_key !== 'SL00_CORE_KERNEL');
      expect(sl00Flag?.state).toBe('ON');
      expect(nonSl00Flags.length).toBeGreaterThanOrEqual(65);
      expect(nonSl00Flags.every((f) => f.state === 'OFF')).toBe(true);
    } finally {
      await adminClient.query('ROLLBACK');
    }
  });
});
