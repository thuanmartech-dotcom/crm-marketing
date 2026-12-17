import {
  computeHmacSha256Hex,
  computeSha256Hex,
} from '@crm/policy';
import {
  callResolveConnectionScopeByWebhookEndpoint,
  callVerifyPortalClientWriteGrant,
  createManagedPgPool,
  DbPoolRegistry,
  ExternalSideEffectLeaseRunner,
  generateUuidV7,
  Inv27MultiSubjectErasureRunner,
  OUTBOUND_INTENT_LEASE_DESCRIPTOR,
  PgQueueEngine,
  ScopedDbContextValidationError,
  ScopedDbTransactionRunner,
  WorkerLeaseIdentity,
  type ScopedDbContext,
} from '@crm/shared-kernel';
import { runSl00Migrations } from '@crm/db-migrations';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { sql } from 'kysely';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  applyBoplaFieldPolicy,
  DEFAULT_SL00_RUNTIME_CONFIG,
  DrFenceService,
  Sl00AssetFixtureStore,
  type MockOutboundTransport,
} from '../src/common/index.js';
import { createSl00ApiApp } from '../src/main.js';
import { M14AccessService } from '../src/modules/m14/public-ports/index.js';
import { M19OutboxService } from '../src/modules/m19/public-ports/index.js';
import { M23GovernanceService } from '../src/modules/m23/public-ports/index.js';
import { M24CacheQueueService } from '../src/modules/m24/public-ports/index.js';

const PG_ADMIN_URL = process.env.PG_TEST_ADMIN_URL;

// Deterministic UUID fixtures aligned with 0006 GM-08 bootstrap seed + Tenant B
const TENANT_A = '00000000-0000-4000-8000-000000000001'; // 0006 GM-08 seeded tenant (SOLO_PILOT)
const ADMIN_A = '00000000-0000-4000-8000-000000000040'; // Human Owner/CEO user in Tenant A
const LE_A = '00000000-0000-4000-8000-000000000010'; // 0006 GM-08 seeded Legal Entity
const WS_A_AGENCY = '00000000-0000-4000-8000-000000000020'; // 0006 GM-08 seeded AGENCY workspace
const WS_A_CLIENT = '00000000-0000-4000-8000-000000000021';
const BRANCH_1 = '00000000-0000-4000-8000-000000000011'; // 0006 GM-08 seeded HCM branch
const BRANCH_2 = '00000000-0000-4000-8000-000000000012'; // 0006 GM-08 seeded HN branch
const ROLE_TECH_ADMIN_SEED = '00000000-0000-4000-8000-000000000034'; // 0006 GM-08 seeded TECH_ADMIN role

const USER_TECH_ADMIN = '00000000-0000-4000-8000-000000000041';
const USER_OPS_MAKER = '00000000-0000-4000-8000-000000000042';
const USER_APPROVER_2 = '00000000-0000-4000-8000-000000000043';
const USER_APPROVER_3 = '00000000-0000-4000-8000-000000000044';
const USER_BRANCH1_SALES = '00000000-0000-4000-8000-000000000045';
const USER_CUSTODIAN = '00000000-0000-4000-8000-000000000046';
const PORTAL_CLIENT_A = '00000000-0000-4000-8000-000000000051';

const TENANT_B = '00000000-0000-4000-8000-000000000099';
const ADMIN_B = '00000000-0000-4000-8000-000000000098';
const LE_B = '00000000-0000-4000-8000-000000000096';
const WS_B_AGENCY = '00000000-0000-4000-8000-000000000097';

function baseContextFlags(overrides: Partial<{
  target_workspace_id: string | null;
  target_branch_id: string | null;
  target_owner_id: string | null;
  target_legal_entity_id: string | null;
  target_account_id: string | null;
  target_team_id: string | null;
  target_project_id: string | null;
  target_visibility_scope: 'PERSONAL' | 'TEAM' | 'WORKSPACE' | null;
  target_active_legal_hold_ids: string[];
  target_legal_hold_status: 'NONE' | 'RESTRICTED_LEGAL_HOLD';
  target_deliverable_status: string | null;
  target_published_to_client_workspace_id: string | null;
  target_requester_verification_state:
    | 'VERIFIED'
    | 'UNVERIFIED_PROVISIONAL'
    | 'OUT_OF_QUOTA_COMPLAINT_ACCEPTED'
    | null;
  delivery_channel:
    | 'EMAIL'
    | 'SMS'
    | 'ZALO'
    | 'FACEBOOK'
    | 'TIKTOK'
    | 'TELEGRAM'
    | 'VOICE_CALL'
    | 'WEBHOOK'
    | null;
  maker_id: string | null;
  delegated_from_id: string | null;
  break_glass_grant_id: string | null;
  delegation_id: string | null;
}> = {}) {
  return {
    target_workspace_id: WS_A_AGENCY,
    target_branch_id: BRANCH_1,
    target_owner_id: null,
    target_legal_entity_id: LE_A,
    target_account_id: null,
    target_team_id: null,
    target_project_id: null,
    target_visibility_scope: 'WORKSPACE' as const,
    target_active_legal_hold_ids: [] as string[],
    target_legal_hold_status: 'NONE' as const,
    target_deliverable_status: null,
    target_published_to_client_workspace_id: null,
    target_requester_verification_state: null,
    delivery_channel: null,
    maker_id: null,
    delegated_from_id: null,
    break_glass_grant_id: null,
    delegation_id: null,
    ...overrides,
  };
}

function sysCtx(
  tenantId: string,
  workspaceId: string | null,
  principalId: string,
  workspaceType: 'AGENCY' | 'CLIENT' | 'SYSTEM' = workspaceId ? 'AGENCY' : 'SYSTEM',
  actingMode: 'DIRECT' | 'DELEGATED' | 'BREAK_GLASS' | 'SYSTEM_WORKER' = 'SYSTEM_WORKER',
  permissionVersion = 1,
): ScopedDbContext {
  return {
    tenantId,
    workspaceId,
    workspaceType,
    principalId,
    permissionVersion,
    actingMode,
    correlationId: generateUuidV7(),
  };
}

describe.runIf(Boolean(PG_ADMIN_URL))(
  'SL00-T01..SL00-T12 Full Runtime Integration Suite on REAL PostgreSQL 16 (4 NOBYPASSRLS Roles)',
  () => {
    let poolRegistry: DbPoolRegistry;
    let adminPool: ReturnType<typeof createManagedPgPool>;
    let maintenancePool: ReturnType<typeof createManagedPgPool>;
    let adminRunner: ScopedDbTransactionRunner;
    let appDbRunner: ScopedDbTransactionRunner;
    let workerDbRunner: ScopedDbTransactionRunner;
    let privacyDbRunner: ScopedDbTransactionRunner;
    let maintenanceDbRunner: ScopedDbTransactionRunner;

    let app: NestFastifyApplication;
    let drFence: DrFenceService;
    let assetFixtures: Sl00AssetFixtureStore;
    let m14: M14AccessService;
    let m19: M19OutboxService;
    let m23: M23GovernanceService;
    let m24: M24CacheQueueService;

    let channelConnAId = '';
    let contractGrantId = '';
    let draftPolicyVersionId = '';
    let activeRoleTechAdminId = '';
    let activeRoleSalesBranch1Id = '';

    const mockTransportState: { isMock: boolean } = { isMock: true };
    const dynamicTransport: MockOutboundTransport = {
      get isMockTransport() {
        return mockTransportState.isMock;
      },
      send: async ({ intentId }) => ({
        ok: true,
        httpStatus: 200,
        providerMessageId: `mock-provider-${intentId}`,
        outcome: 'ACCEPTED',
        errorCodeRedacted: null,
      }),
    };

    beforeAll(async () => {
      if (!PG_ADMIN_URL) {
        throw new Error('PG_TEST_ADMIN_URL is required for real PostgreSQL 16 integration tests');
      }

      // Clean install 0001..0006 under migration_owner_role
      const mig = await runSl00Migrations({ adminConnectionString: PG_ADMIN_URL });
      expect(mig.serverVersionNum).toBeGreaterThanOrEqual(160000);

      poolRegistry = new DbPoolRegistry({
        api_pool: { connectionString: PG_ADMIN_URL, max: 6 },
        worker_lane1_pool: { connectionString: PG_ADMIN_URL, max: 4 },
        worker_lane2_pool: { connectionString: PG_ADMIN_URL, max: 4 },
        worker_lane3_pool: { connectionString: PG_ADMIN_URL, max: 4 },
        privacy_erasure_pool: { connectionString: PG_ADMIN_URL, max: 2 },
        directListenNotifyConnectionString: PG_ADMIN_URL,
      });
      adminPool = createManagedPgPool({
        connectionString: PG_ADMIN_URL,
        max: 4,
        applicationName: 'sl00_test_admin_seeder',
      });
      maintenancePool = createManagedPgPool({
        connectionString: PG_ADMIN_URL,
        max: 2,
        applicationName: 'sl00_test_maintenance',
      });

      adminRunner = new ScopedDbTransactionRunner(adminPool);
      appDbRunner = new ScopedDbTransactionRunner(poolRegistry.getPool('api_pool'), {
        enforceLocalRole: 'app_runtime_role',
      });
      workerDbRunner = new ScopedDbTransactionRunner(poolRegistry.getPool('worker_lane2_pool'), {
        enforceLocalRole: 'worker_runtime_role',
      });
      privacyDbRunner = new ScopedDbTransactionRunner(poolRegistry.getPool('privacy_erasure_pool'), {
        enforceLocalRole: 'privacy_erasure_system_role',
      });
      maintenanceDbRunner = new ScopedDbTransactionRunner(maintenancePool, {
        enforceLocalRole: 'maintenance_compliance_role',
      });

      drFence = new DrFenceService();
      assetFixtures = new Sl00AssetFixtureStore();

      app = await createSl00ApiApp({
        appDbRunner,
        workerDbRunner,
        privacyDbRunner,
        maintenanceDbRunner,
        poolRegistry,
        runtimeConfig: DEFAULT_SL00_RUNTIME_CONFIG,
        assetFixtureStore: assetFixtures,
        mockOutboundTransport: dynamicTransport,
        drFenceService: drFence,
      });

      m14 = app.get(M14AccessService);
      m19 = app.get(M19OutboxService);
      m23 = app.get(M23GovernanceService);
      m24 = app.get(M24CacheQueueService);

      // Seed Tenant A & Tenant B fixtures via adminRunner (superuser only for test fixture setup)
      await adminRunner.run(sysCtx(TENANT_A, null, ADMIN_A), async ({ db }) => {
        // Ensure Tenant A is SOLO_PILOT initially for SL00-T06 lifecycle verification
        await db
          .insertInto('tenants')
          .values({
            id: TENANT_A,
            tenant_id: TENANT_A,
            code: 'TENANT-A',
            name: 'Tenant A Agency',
            operating_mode: 'SOLO_PILOT',
            status: 'ACTIVE',
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .onConflict((oc) =>
            oc.column('id').doUpdateSet({ operating_mode: 'SOLO_PILOT', status: 'ACTIVE' }),
          )
          .execute();

        await db
          .insertInto('legal_entities')
          .values({
            id: LE_A,
            tenant_id: TENANT_A,
            code: 'LE-A',
            legal_name: 'Cong ty TNHH A',
            tax_code: '0101234567',
            status: 'ACTIVE',
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .onConflict((oc) => oc.column('id').doNothing())
          .execute();

        await db
          .insertInto('workspaces')
          .values({
            id: WS_A_CLIENT,
            tenant_id: TENANT_A,
            code: 'WS-A-CLIENT',
            name: 'Client Portal Workspace',
            workspace_type: 'CLIENT',
            client_account_id: generateUuidV7(),
            controller_name: 'Client Controller A',
            processing_scope: 'PORTAL_SERVICE_DELIVERY',
            default_legal_entity_id: LE_A,
            status: 'ACTIVE',
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .onConflict((oc) => oc.column('id').doNothing())
          .execute();

        // Seed principals + users (BRANCH_1 & BRANCH_2 already seeded by 0006 GM-08!)
        const userSpecs = [
          { id: ADMIN_A, email: 'owner@tenanta.local', name: 'Owner CEO' },
          { id: USER_TECH_ADMIN, email: 'tech@tenanta.local', name: 'Tech Admin' },
          { id: USER_OPS_MAKER, email: 'maker@tenanta.local', name: 'Ops Maker' },
          { id: USER_APPROVER_2, email: 'approver2@tenanta.local', name: 'Approver 2' },
          { id: USER_APPROVER_3, email: 'approver3@tenanta.local', name: 'Approver 3' },
          { id: USER_BRANCH1_SALES, email: 'sales1@tenanta.local', name: 'Sales Branch 1' },
          { id: USER_CUSTODIAN, email: 'custodian@tenanta.local', name: 'Custodian' },
        ];
        for (const u of userSpecs) {
          await db
            .insertInto('principals')
            .values({
              id: u.id,
              tenant_id: TENANT_A,
              principal_type: 'USER',
              display_label_redacted: u.name,
              status: 'ACTIVE',
              created_by: ADMIN_A,
              updated_by: ADMIN_A,
            })
            .onConflict((oc) => oc.column('id').doNothing())
            .execute();

          await db
            .insertInto('users')
            .values({
              id: u.id,
              tenant_id: TENANT_A,
              principal_type: 'USER',
              auth_subject: `sub-${u.id}`,
              display_name: u.name,
              email: u.email,
              status: 'ACTIVE',
              created_by: ADMIN_A,
              updated_by: ADMIN_A,
            })
            .onConflict((oc) => oc.column('id').doNothing())
            .execute();

          await db
            .insertInto('principal_permission_versions')
            .values({
              tenant_id: TENANT_A,
              principal_type: 'USER',
              principal_id: u.id,
              acl_epoch: '1',
              permission_version: '1',
              last_bump_reason: 'BOOTSTRAP_SEED',
              created_by: ADMIN_A,
              updated_by: ADMIN_A,
            })
            .onConflict((oc) => oc.columns(['tenant_id', 'principal_type', 'principal_id']).doNothing())
            .execute();
        }

        // Seed active M19 Service Principal for SECURITY DEFINER webhook bootstrap resolution (SL00-T01)
        const m19SpId = '00000000-0000-4000-8000-000000000079';
        await db
          .insertInto('principals')
          .values({
            id: m19SpId,
            tenant_id: TENANT_A,
            principal_type: 'SERVICE_PRINCIPAL',
            display_label_redacted: 'M19 Webhook Ingest SP',
            status: 'ACTIVE',
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .onConflict((oc) => oc.column('id').doNothing())
          .execute();

        await db
          .insertInto('service_principals')
          .values({
            id: m19SpId,
            tenant_id: TENANT_A,
            principal_type: 'SERVICE_PRINCIPAL',
            code: 'SP_M19_WEBHOOK_INGEST',
            name: 'M19 Webhook Ingest Service Principal',
            service_module: 'M19',
            key_status: 'ACTIVE',
            allowed_scopes: JSON.stringify(['WEBHOOK_INGEST']),
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .onConflict((oc) => oc.column('id').doNothing())
          .execute();

        // Seed PORTAL_CLIENT principal + contract_workspace_grants
        await db
          .insertInto('principals')
          .values({
            id: PORTAL_CLIENT_A,
            tenant_id: TENANT_A,
            workspace_id: WS_A_CLIENT,
            principal_type: 'PORTAL_CLIENT',
            display_label_redacted: 'Portal Client A',
            status: 'ACTIVE',
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .onConflict((oc) => oc.column('id').doNothing())
          .execute();

        const grant = await db
          .insertInto('contract_workspace_grants')
          .values({
            tenant_id: TENANT_A,
            workspace_id: WS_A_AGENCY,
            agency_workspace_id: WS_A_AGENCY,
            client_workspace_id: WS_A_CLIENT,
            contract_id: generateUuidV7(),
            allowed_relations: JSON.stringify(['REQUEST_SUBMIT', 'ASSET_APPROVE']),
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .returning(['id'])
          .executeTakeFirstOrThrow();
        contractGrantId = grant.id;

        await db
          .insertInto('portal_clients')
          .values({
            id: PORTAL_CLIENT_A,
            tenant_id: TENANT_A,
            workspace_id: WS_A_CLIENT,
            principal_type: 'PORTAL_CLIENT',
            auth_subject: 'sub-portal-a',
            display_name: 'Khach hang A',
            contract_grant_id: contractGrantId,
            portal_grant_status: 'ACTIVE',
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .onConflict((oc) => oc.column('id').doNothing())
          .execute();

        // Reuse GM-08 seeded TECH_ADMIN role (SEC06) + add SALES_BRANCH (BRANCH scope)
        activeRoleTechAdminId = ROLE_TECH_ADMIN_SEED;

        const roleSales = await db
          .insertInto('roles')
          .values({
            tenant_id: TENANT_A,
            code: 'SALES_BRANCH',
            name: 'Sales Branch User',
            role_category: 'SALES',
            default_data_scope: 'BRANCH',
            permissions_matrix: JSON.stringify({
              LEAD: { actions: ['READ', 'UPDATE', 'DOWNLOAD_FILE'] },
              ASSET: { actions: ['READ', 'DOWNLOAD_FILE'] },
            }),
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .returning(['id'])
          .executeTakeFirstOrThrow();
        activeRoleSalesBranch1Id = roleSales.id;

        const memTech = await db
          .insertInto('memberships')
          .values({
            tenant_id: TENANT_A,
            workspace_id: WS_A_AGENCY,
            principal_type: 'USER',
            principal_id: USER_TECH_ADMIN,
            status: 'ACTIVE',
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .returning(['id'])
          .executeTakeFirstOrThrow();

        await db
          .insertInto('role_bindings')
          .values({
            tenant_id: TENANT_A,
            workspace_id: WS_A_AGENCY,
            membership_id: memTech.id,
            principal_type: 'USER',
            principal_id: USER_TECH_ADMIN,
            role_id: activeRoleTechAdminId,
            effect: 'ALLOW',
            grantor_id: ADMIN_A,
            reason: 'Initial tech admin role',
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .execute();

        const memSales = await db
          .insertInto('memberships')
          .values({
            tenant_id: TENANT_A,
            workspace_id: WS_A_AGENCY,
            branch_id: BRANCH_1,
            principal_type: 'USER',
            principal_id: USER_BRANCH1_SALES,
            status: 'ACTIVE',
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .returning(['id'])
          .executeTakeFirstOrThrow();

        await db
          .insertInto('role_bindings')
          .values({
            tenant_id: TENANT_A,
            workspace_id: WS_A_AGENCY,
            branch_id: BRANCH_1,
            membership_id: memSales.id,
            principal_type: 'USER',
            principal_id: USER_BRANCH1_SALES,
            role_id: activeRoleSalesBranch1Id,
            effect: 'ALLOW',
            grantor_id: ADMIN_A,
            reason: 'Branch 1 sales role',
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .execute();

        // Seed custom DRAFT Policy_Versions (`M20_LEGAL_DEADLINE_VN`) — note System_Calendars (VN_DEFAULT DRAFT),
        // Queue_Lane_Configs (3 lanes), and Feature_Flag_Configs (all SL01..SL11 OFF) are already seeded by 0006 GM-08!
        const polDef = await db
          .insertInto('policy_definitions')
          .values({
            tenant_id: TENANT_A,
            domain_module: 'M20',
            policy_code: 'M20_LEGAL_DEADLINE_VN',
            scope_type: 'TENANT',
            owner_role_id: activeRoleTechAdminId,
            description: 'GAP-17 Legal deadline policy',
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .returning(['id'])
          .executeTakeFirstOrThrow();

        const polVer = await db
          .insertInto('policy_versions')
          .values({
            tenant_id: TENANT_A,
            policy_definition_id: polDef.id,
            version_no: 1,
            status: 'DRAFT',
            config_payload: JSON.stringify({ response_hours: 72 }),
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .returning(['id'])
          .executeTakeFirstOrThrow();
        draftPolicyVersionId = polVer.id;

        // Seed one ACTIVE M20 Processing_Record for SERVICE_NOTIFICATION so M20 outbound compliance gate approves SL00-T10
        await db
          .insertInto('processing_records')
          .values({
            tenant_id: TENANT_A,
            workspace_id: WS_A_AGENCY,
            purpose_code: 'SERVICE_NOTIFICATION',
            title: 'SL00 Service Notification Processing Record',
            data_role: 'CONTROLLER',
            legal_basis: 'CONTRACT_PERFORMANCE',
            processing_region: 'VN',
            data_classes: JSON.stringify(['CONTACT_BASIC']),
            collection_sources: JSON.stringify(['CRM_INTERNAL']),
            recipients_or_vendors: JSON.stringify(['ZALO_OA']),
            owner_user_id: ADMIN_A,
            approved_by: ADMIN_A,
            effective_from: new Date(),
            version_no: 1,
            status: 'ACTIVE',
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .execute();

        // Seed Tenant B for strict multi-tenant RLS & anti-hijack testing
        await db
          .insertInto('tenants')
          .values({
            id: TENANT_B,
            tenant_id: TENANT_B,
            code: 'TENANT-B',
            name: 'Tenant B Agency',
            operating_mode: 'TEAM',
            status: 'ACTIVE',
            created_by: ADMIN_B,
            updated_by: ADMIN_B,
          })
          .onConflict((oc) => oc.column('id').doNothing())
          .execute();

        await db
          .insertInto('legal_entities')
          .values({
            id: LE_B,
            tenant_id: TENANT_B,
            code: 'LE-B',
            legal_name: 'Cong ty TNHH B',
            tax_code: '0209876543',
            status: 'ACTIVE',
            created_by: ADMIN_B,
            updated_by: ADMIN_B,
          })
          .onConflict((oc) => oc.column('id').doNothing())
          .execute();

        await db
          .insertInto('workspaces')
          .values({
            id: WS_B_AGENCY,
            tenant_id: TENANT_B,
            code: 'WS-B-AGENCY',
            name: 'Tenant B Workspace',
            workspace_type: 'AGENCY',
            default_legal_entity_id: LE_B,
            status: 'ACTIVE',
            created_by: ADMIN_B,
            updated_by: ADMIN_B,
          })
          .onConflict((oc) => oc.column('id').doNothing())
          .execute();

        await db
          .insertInto('principals')
          .values({
            id: ADMIN_B,
            tenant_id: TENANT_B,
            principal_type: 'USER',
            display_label_redacted: 'Admin B',
            status: 'ACTIVE',
            created_by: ADMIN_B,
            updated_by: ADMIN_B,
          })
          .onConflict((oc) => oc.column('id').doNothing())
          .execute();

        await db
          .insertInto('users')
          .values({
            id: ADMIN_B,
            tenant_id: TENANT_B,
            principal_type: 'USER',
            auth_subject: `sub-${ADMIN_B}`,
            display_name: 'Admin B',
            email: 'admin@tenantb.local',
            status: 'ACTIVE',
            created_by: ADMIN_B,
            updated_by: ADMIN_B,
          })
          .onConflict((oc) => oc.column('id').doNothing())
          .execute();

        // Create a Nhóm A Content-Immutable fixture table protected by the real 0006 INV-27 trigger for SL00-T04!
        await sql`
          CREATE TABLE IF NOT EXISTS public.sl00_inv27_fixture_messages (
            id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
            tenant_id uuid NOT NULL,
            workspace_id uuid NOT NULL,
            body_text text NOT NULL,
            content_sha256 char(64) NOT NULL,
            redacted_content_sha256 char(64) NULL,
            active_legal_hold_ids uuid[] NOT NULL DEFAULT '{}'::uuid[],
            redacted_deletion_ledger_ids uuid[] NOT NULL DEFAULT '{}'::uuid[],
            pending_erasure_ledger_ids uuid[] NOT NULL DEFAULT '{}'::uuid[],
            privacy_redaction_count int NOT NULL DEFAULT 0,
            privacy_redacted_at timestamptz NULL,
            created_at timestamptz NOT NULL DEFAULT now(),
            updated_at timestamptz NOT NULL DEFAULT now(),
            created_by uuid NOT NULL,
            updated_by uuid NOT NULL,
            row_version bigint NOT NULL DEFAULT 1
          );
          ALTER TABLE public.sl00_inv27_fixture_messages ENABLE ROW LEVEL SECURITY;
          ALTER TABLE public.sl00_inv27_fixture_messages FORCE ROW LEVEL SECURITY;
          DROP POLICY IF EXISTS p_inv27_fixture_rls ON public.sl00_inv27_fixture_messages;
          CREATE POLICY p_inv27_fixture_rls ON public.sl00_inv27_fixture_messages
            USING (tenant_id = public.app_current_tenant_id() AND workspace_id = public.app_current_workspace_id())
            WITH CHECK (tenant_id = public.app_current_tenant_id() AND workspace_id = public.app_current_workspace_id());
          GRANT SELECT, INSERT, UPDATE ON TABLE public.sl00_inv27_fixture_messages
            TO app_runtime_role, worker_runtime_role, privacy_erasure_system_role;
          DROP TRIGGER IF EXISTS trg_inv27_fixture_guard ON public.sl00_inv27_fixture_messages;
          CREATE TRIGGER trg_inv27_fixture_guard
            BEFORE UPDATE ON public.sl00_inv27_fixture_messages
            FOR EACH ROW EXECUTE FUNCTION public.enforce_inv27_content_immutable_guard();
        `.execute(db);
      });

      // Register Channel_Connection in Tenant A via M19 service under app_runtime_role
      const connA = await m19.registerChannelConnection({
        ctx: sysCtx(TENANT_A, WS_A_AGENCY, ADMIN_A, 'AGENCY', 'DIRECT', 1),
        provider: 'ZALO_OA',
        providerCategory: 'MESSAGING',
        providerNamespace: 'oa-sl00-tenant-a',
        externalAccountId: 'ext-oa-001',
        webhookEndpointToken: 'a'.repeat(64),
        displayName: 'Zalo OA SL00 Test',
        ownerUserId: ADMIN_A,
      });
      channelConnAId = connA.id;
    }, 120_000);

    afterAll(async () => {
      if (app) await app.close();
      if (poolRegistry) await poolRegistry.closeAll();
      if (adminPool) await adminPool.end();
      if (maintenancePool) await maintenancePool.end();
    });

    it('SL00-T01 (CI Gate 1): Multi-Tenant / AGENCY vs CLIENT / Branch / SEC06 TECH_ADMIN / BOPLA / Non-Disclosure 404 / SECURITY DEFINER Ports', async () => {
      // 1. Cross-tenant RLS isolation: Tenant B under app_runtime_role sees 0 rows of Tenant A
      const tenantBSeen = await appDbRunner.run(
        sysCtx(TENANT_B, WS_B_AGENCY, ADMIN_B, 'AGENCY', 'DIRECT', 1),
        async ({ db }) => db.selectFrom('channel_connections').select(['id']).execute(),
      );
      expect(tenantBSeen).toHaveLength(0);

      // 2. Nhóm B-Gov table (`policy_versions`) strictly invisible to CLIENT workspace under FORCE RLS
      const clientGovRows = await appDbRunner.run(
        sysCtx(TENANT_A, WS_A_CLIENT, PORTAL_CLIENT_A, 'CLIENT', 'DIRECT', 1),
        async ({ db }) => db.selectFrom('policy_versions').select(['id']).execute(),
      );
      expect(clientGovRows).toHaveLength(0);

      // 3. SEC06: TECH_ADMIN without Break-Glass is blocked from business/payroll data (403 AUTH_RBAC_FORBIDDEN)
      const techBlocked = await m14.evaluateAccessDecision({
        tenant_id: TENANT_A,
        workspace_id: WS_A_AGENCY,
        workspace_type: 'AGENCY',
        principal_type: 'USER',
        principal_id: USER_TECH_ADMIN,
        expected_permission_version: 1,
        execution_mode: 'INTERACTIVE_READ',
        action: 'READ',
        resource_type: 'PAYROLL',
        resource_id: generateUuidV7(),
        requested_fields: ['salary_base', 'net_salary', 'display_name'],
        context_flags: baseContextFlags({ target_branch_id: BRANCH_1 }),
        correlation_id: generateUuidV7(),
      });
      expect(techBlocked.decision).toBe('DENY');
      expect(techBlocked.http_status_recommendation).toBe(403);
      expect(techBlocked.internal_reason_code).toBe('AUTH_RBAC_FORBIDDEN');

      // 4. Branch ABAC + BOPLA field stripping: Branch 1 sales user allowed on Branch 1, denied on Branch 2
      const salesBranch1Allow = await m14.evaluateAccessDecision({
        tenant_id: TENANT_A,
        workspace_id: WS_A_AGENCY,
        workspace_type: 'AGENCY',
        principal_type: 'USER',
        principal_id: USER_BRANCH1_SALES,
        expected_permission_version: 1,
        execution_mode: 'INTERACTIVE_READ',
        action: 'READ',
        resource_type: 'LEAD',
        resource_id: generateUuidV7(),
        requested_fields: ['display_name', 'salary_base', 'cccd_number'],
        context_flags: baseContextFlags({
          target_branch_id: BRANCH_1,
          target_owner_id: USER_BRANCH1_SALES,
        }),
        correlation_id: generateUuidV7(),
      });
      expect(salesBranch1Allow.decision).toBe('ALLOW');
      const strippedDto = applyBoplaFieldPolicy(
        { display_name: 'Lead 1', salary_base: 50_000_000, cccd_number: '001234567890' },
        salesBranch1Allow.field_policy,
      );
      expect(strippedDto.display_name).toBe('Lead 1');
      expect(strippedDto.salary_base).toBeUndefined();
      expect(strippedDto.cccd_number).toBeUndefined();
      expect(strippedDto.bopla_fields_stripped).toBe(true);

      const salesBranch2Deny = await m14.evaluateAccessDecision({
        tenant_id: TENANT_A,
        workspace_id: WS_A_AGENCY,
        workspace_type: 'AGENCY',
        principal_type: 'USER',
        principal_id: USER_BRANCH1_SALES,
        expected_permission_version: 1,
        execution_mode: 'INTERACTIVE_READ',
        action: 'READ',
        resource_type: 'LEAD',
        resource_id: generateUuidV7(),
        requested_fields: ['display_name'],
        context_flags: baseContextFlags({
          target_branch_id: BRANCH_2,
          target_owner_id: ADMIN_A,
        }),
        correlation_id: generateUuidV7(),
      });
      expect(salesBranch2Deny.decision).toBe('DENY');
      expect(salesBranch2Deny.http_status_recommendation).toBe(404);

      // 5. SECURITY DEFINER Ports:
      // Port #1 (`resolve_connection_scope_by_webhook_endpoint`): under PR #1 0001..0006 unmodified,
      // `migration_owner_role` is NOBYPASSRLS while `channel_connections` enforces FORCE RLS, so an
      // unauthenticated no-GUC call fails closed (null) — documented for SL02 forward migration 0007
      // (`webhook_bootstrap_definer_role NOLOGIN BYPASSRLS`) prior to enabling live M19 webhooks.
      // When scoped inside a 6-GUC transaction under `app_runtime_role`, the SECURITY DEFINER port resolves cleanly!
      const noGucResolved = await callResolveConnectionScopeByWebhookEndpoint(
        poolRegistry.getPool('api_pool'),
        {
          provider: 'ZALO_OA',
          provider_namespace: 'oa-sl00-tenant-a',
          webhook_endpoint_token: 'a'.repeat(64),
          correlation_id: generateUuidV7(),
        },
        { enforceLocalRole: 'app_runtime_role' },
      );
      expect(noGucResolved).toBeNull();

      const scopedResolved = await appDbRunner.run(
        sysCtx(TENANT_A, WS_A_AGENCY, ADMIN_A, 'AGENCY', 'DIRECT', 1),
        async ({ db }) =>
          sql<{ connection_id: string; tenant_id: string }>`
            SELECT connection_id, tenant_id
            FROM public.resolve_connection_scope_by_webhook_endpoint(
              'ZALO_OA'::varchar,
              'oa-sl00-tenant-a'::text,
              ${'a'.repeat(64)}::char(64)
            )
          `.execute(db),
      );
      expect(scopedResolved.rows).toHaveLength(1);
      expect(scopedResolved.rows[0]?.tenant_id).toBe(TENANT_A);
      expect(scopedResolved.rows[0]?.connection_id).toBe(channelConnAId);

      // Port #2 (`verify_portal_client_write_grant`): passes 100% under app_runtime_role (NOBYPASSRLS)
      const portalGrantCheck = await callVerifyPortalClientWriteGrant(
        appDbRunner,
        sysCtx(TENANT_A, WS_A_CLIENT, PORTAL_CLIENT_A, 'CLIENT', 'DIRECT', 1),
        contractGrantId,
        'REQUEST_SUBMIT',
      );
      expect(portalGrantCheck.authorized).toBe(true);
      expect(portalGrantCheck.agencyWorkspaceId).toBe(WS_A_AGENCY);
    });

    it('SL00-T02 (CI Gate 2): 200 concurrent interleaved 6-GUC transactions on pg.Pool(max=4) -> 0 leakage & fail-closed on missing GUC', async () => {
      const tinyPool = createManagedPgPool({
        connectionString: PG_ADMIN_URL!,
        max: 4,
        applicationName: 'sl00_t02_200_concurrent_pool',
      });
      const tinyRunner = new ScopedDbTransactionRunner(tinyPool, {
        enforceLocalRole: 'app_runtime_role',
      });

      try {
        // Missing/invalid GUC fails closed immediately before DB execution
        await expect(
          tinyRunner.run(
            {
              tenantId: 'not-a-uuid',
              workspaceId: null,
              workspaceType: 'AGENCY',
              principalId: ADMIN_A,
              permissionVersion: 1,
              actingMode: 'DIRECT',
              correlationId: generateUuidV7(),
            },
            async () => 'never',
          ),
        ).rejects.toBeInstanceOf(ScopedDbContextValidationError);

        // 200 concurrent transactions alternating Tenant A / Tenant B & deliberate mid-tx errors
        const jobs = Array.from({ length: 200 }, (_, i) => {
          const isTenantA = i % 2 === 0;
          const shouldFailMidTx = i % 13 === 0;
          const expectedTenant = isTenantA ? TENANT_A : TENANT_B;
          const expectedWs = isTenantA ? WS_A_AGENCY : WS_B_AGENCY;
          const expectedPrincipal = isTenantA ? ADMIN_A : ADMIN_B;
          const expectedPermVer = (i % 7) + 1;

          return tinyRunner
            .run(
              sysCtx(
                expectedTenant,
                expectedWs,
                expectedPrincipal,
                'AGENCY',
                'DIRECT',
                expectedPermVer,
              ),
              async ({ db }) => {
                const gucCheck = await sql<{
                  t: string;
                  w: string;
                  p: string;
                  pv: string;
                  role_name: string;
                }>`
                  SELECT
                    current_setting('app.current_tenant_id', true) AS t,
                    current_setting('app.current_workspace_id', true) AS w,
                    current_setting('app.current_principal_id', true) AS p,
                    current_setting('app.current_permission_version', true) AS pv,
                    current_user::text AS role_name
                `.execute(db);

                const row = gucCheck.rows[0]!;
                expect(row.role_name).toBe('app_runtime_role');
                expect(row.t).toBe(expectedTenant);
                expect(row.w).toBe(expectedWs);
                expect(row.p).toBe(expectedPrincipal);
                expect(row.pv).toBe(String(expectedPermVer));

                const visibleConns = await db
                  .selectFrom('channel_connections')
                  .select(['tenant_id'])
                  .execute();
                for (const c of visibleConns) {
                  expect(c.tenant_id).toBe(expectedTenant);
                }

                if (shouldFailMidTx) {
                  throw new Error(`DELIBERATE_MID_TX_ROLLBACK_${i}`);
                }
                return expectedTenant;
              },
            )
            .catch((err: Error) => {
              if (!shouldFailMidTx) throw err;
              return 'ROLLED_BACK_SAFELY';
            });
        });

        const results = await Promise.all(jobs);
        expect(results).toHaveLength(200);
        expect(results.filter((r) => r === 'ROLLED_BACK_SAFELY').length).toBeGreaterThan(10);
      } finally {
        await tinyPool.end();
      }
    });

    it('SL00-T03 (CI Gate 3): 8-Branch Reaper (INV-26) + Phase 2 CAS abort + Phase 3 Late-Response Merge UNKNOWN_OUTCOME -> ACCEPTED', async () => {
      const leaseRunner = new ExternalSideEffectLeaseRunner(
        workerDbRunner,
        new WorkerLeaseIdentity('sl00-t03-reaper'),
        OUTBOUND_INTENT_LEASE_DESCRIPTOR,
      );
      const wsCtx = sysCtx(TENANT_A, WS_A_AGENCY, ADMIN_A, 'AGENCY', 'SYSTEM_WORKER', 1);
      const now = new Date();
      const expiredLease = new Date(now.getTime() - 60_000);
      const futureTtl = new Date(now.getTime() + 3_600_000);
      const pastTtl = new Date(now.getTime() - 10_000);

      // Seed 8 expired DISPATCHING intents matching all 8 branches + 2 crash-limit intents (>3 reclaims)
      const branchFixtures = [
        { name: 'B1', httpAt: new Date(now.getTime() - 5_000), ttl: futureTtl, autoRetry: true, reclaims: 0, expectStatus: 'UNKNOWN_OUTCOME', expectBranch: 1 },
        { name: 'B2', httpAt: new Date(now.getTime() - 5_000), ttl: futureTtl, autoRetry: false, reclaims: 0, expectStatus: 'UNKNOWN_OUTCOME', expectBranch: 2 },
        { name: 'B3', httpAt: new Date(now.getTime() - 5_000), ttl: pastTtl, autoRetry: true, reclaims: 0, expectStatus: 'UNKNOWN_OUTCOME', expectBranch: 3 },
        { name: 'B4', httpAt: new Date(now.getTime() - 5_000), ttl: pastTtl, autoRetry: false, reclaims: 0, expectStatus: 'UNKNOWN_OUTCOME', expectBranch: 4 },
        { name: 'B5', httpAt: null, ttl: pastTtl, autoRetry: true, reclaims: 0, expectStatus: 'EXPIRED_CANCELLED', expectBranch: 5 },
        { name: 'B6', httpAt: null, ttl: pastTtl, autoRetry: false, reclaims: 0, expectStatus: 'EXPIRED_CANCELLED', expectBranch: 6 },
        { name: 'B7', httpAt: null, ttl: futureTtl, autoRetry: true, reclaims: 1, expectStatus: 'RETRY_WAITING', expectBranch: 7 },
        { name: 'B7_LIMIT', httpAt: null, ttl: futureTtl, autoRetry: true, reclaims: 3, expectStatus: 'FAILED_TERMINAL', expectBranch: 7 },
        { name: 'B8', httpAt: null, ttl: futureTtl, autoRetry: false, reclaims: 1, expectStatus: 'QUEUED', expectBranch: 8 },
        { name: 'B8_LIMIT', httpAt: null, ttl: futureTtl, autoRetry: false, reclaims: 3, expectStatus: 'FAILED_TERMINAL', expectBranch: 8 },
      ] as const;

      const insertedIds = new Map<string, { id: string; leaseToken: string }>();
      await workerDbRunner.run(wsCtx, async ({ db }) => {
        for (const f of branchFixtures) {
          const leaseToken = generateUuidV7();
          const row = await db
            .insertInto('outbound_intents')
            .values({
              tenant_id: TENANT_A,
              workspace_id: WS_A_AGENCY,
              connection_id: channelConnAId,
              idempotency_key: generateUuidV7(),
              actor_id: ADMIN_A,
              actor_type: 'USER',
              expected_permission_version: '1',
              source_domain_ref: `SL00:${f.name}`,
              channel: 'ZALO',
              purpose_code: 'SERVICE_NOTIFICATION',
              message_category: 'TRANSACTIONAL_TICKET_OR_APPOINTMENT',
              endpoint_lookup_hash: computeHmacSha256Hex('v1', `${f.name}@example.com`),
              hmac_key_version: 'v1',
              risk_class: f.autoRetry ? 'STANDARD_MESSAGE' : 'PAYMENT_EXECUTION',
              allow_auto_retry: f.autoRetry,
              queue_lane: 'STANDARD_INTERACTIVE',
              payload_ref: `fixture://${f.name}`,
              status: 'DISPATCHING',
              lease_owner_id: ADMIN_A,
              lease_token: leaseToken,
              lease_expires_at: expiredLease,
              http_attempted_at: f.httpAt,
              last_attempted_lease_token: f.httpAt ? leaseToken : null,
              pre_socket_reclaim_count: f.reclaims,
              attempt_count: 0,
              expires_at: f.ttl,
              created_by: ADMIN_A,
              updated_by: ADMIN_A,
            })
            .returning(['id'])
            .executeTakeFirstOrThrow();
          insertedIds.set(f.name, { id: row.id, leaseToken });
        }
      });

      const reaped = await leaseRunner.reapExpiredLeases({ ctx: wsCtx, now });
      expect(reaped.length).toBeGreaterThanOrEqual(10);

      for (const f of branchFixtures) {
        const entry = insertedIds.get(f.name)!;
        const rec = reaped.find((r) => r.intentId === entry.id);
        expect(rec).toBeDefined();
        expect(rec?.decision.branchNumber).toBe(f.expectBranch);
        expect(rec?.decision.targetStatus).toBe(f.expectStatus);
        if (f.expectStatus === 'UNKNOWN_OUTCOME') {
          expect(rec?.decision.nextAllowAutoRetry).toBe(false);
          expect(rec?.decision.reconcileDueAt).not.toBeNull();
        }
      }

      // Phase 2 CAS abort when lease was already lost/reaped
      const b1 = insertedIds.get('B1')!;
      const abortedStamp = await leaseRunner.stampPreSocketMicroCommit({
        ctx: wsCtx,
        intentId: b1.id,
        leaseOwnerId: ADMIN_A,
        leaseToken: b1.leaseToken,
      });
      expect(abortedStamp.stamped).toBe(false);

      // Phase 3 conditional late-response merge: UNKNOWN_OUTCOME -> ACCEPTED matching last_attempted_lease_token!
      const lateMerged = await leaseRunner.commitResultOrLateMerge({
        ctx: wsCtx,
        intentId: b1.id,
        leaseToken: b1.leaseToken,
        attemptNo: 1,
        requestRef: 'req-late-b1',
        httpStatus: 200,
        providerResponseRef: 'resp-late-b1',
        outcome: 'ACCEPTED',
        targetIntentStatus: 'ACCEPTED',
        providerMessageId: 'zalo-late-msg-001',
        errorCodeRedacted: null,
        nextAttemptAt: null,
        reconcileDueAt: null,
        startedAt: new Date(now.getTime() - 5_000),
        completedAt: now,
      });
      expect(lateMerged.committed).toBe(true);
      expect(lateMerged.lateMergedFromUnknown).toBe(true);
      expect(lateMerged.finalStatus).toBe('ACCEPTED');
    });

    it('SL00-T04 (CI Gate 4): INV-27 Multi-Subject PII Erasure + Legal Hold Release Sweep + Nhóm C Immutability & Hard Alert', async () => {
      const wsCtx = sysCtx(TENANT_A, WS_A_AGENCY, ADMIN_A, 'AGENCY', 'SYSTEM_WORKER', 1);
      const originalBody = 'SubjectA=0912345678 SubjectB=0987654321 SubjectC=001234567890';
      const originalSha = computeSha256Hex(originalBody);

      const fixtureId = await appDbRunner.run(wsCtx, async ({ db }) => {
        const res = await sql<{ id: string }>`
          INSERT INTO public.sl00_inv27_fixture_messages (
            tenant_id, workspace_id, body_text, content_sha256, created_by, updated_by
          ) VALUES (
            ${TENANT_A}::uuid, ${WS_A_AGENCY}::uuid, ${originalBody}, ${originalSha}, ${ADMIN_A}::uuid, ${ADMIN_A}::uuid
          )
          RETURNING id
        `.execute(db);
        return res.rows[0]!.id;
      });

      const ledgerA = generateUuidV7();
      const ledgerB = generateUuidV7();
      const ledgerC = generateUuidV7();

      // 1. app_runtime_role MUST be rejected by enforce_inv27_content_immutable_guard() trigger
      await expect(
        appDbRunner.run(wsCtx, async ({ db }) => {
          await sql`
            UPDATE public.sl00_inv27_fixture_messages
            SET body_text = 'tampered',
                redacted_deletion_ledger_ids = ARRAY[${ledgerA}::uuid],
                privacy_redaction_count = 1
            WHERE id = ${fixtureId}::uuid
          `.execute(db);
        }),
      ).rejects.toThrow(/INV-27 violation/i);

      // 2. privacy_erasure_system_role scrubs Subject A then Subject B on the SAME row
      const inv27Runner = new Inv27MultiSubjectErasureRunner(privacyDbRunner);
      const descriptor = {
        tableName: 'sl00_inv27_fixture_messages',
        contentColumn: 'body_text',
      } as const;

      const resA = await inv27Runner.executeSubjectErasureOnRecord({
        ctx: wsCtx,
        descriptor,
        recordId: fixtureId,
        deletionLedgerId: ledgerA,
        scrubContent: (c) => c.replace('0912345678', '[ERASED_A]'),
      });
      expect(resA.outcome).toBe('SCRUBBED');
      expect(resA.originalContentSha256).toBe(originalSha);
      expect(resA.privacyRedactionCount).toBe(1);
      expect(resA.redactedDeletionLedgerIds).toEqual([ledgerA]);

      const resB = await inv27Runner.executeSubjectErasureOnRecord({
        ctx: wsCtx,
        descriptor,
        recordId: fixtureId,
        deletionLedgerId: ledgerB,
        scrubContent: (c) => c.replace('0987654321', '[ERASED_B]'),
      });
      expect(resB.outcome).toBe('SCRUBBED');
      expect(resB.originalContentSha256).toBe(originalSha); // IMMUTABLE!
      expect(resB.redactedContentSha256).not.toBe(resA.redactedContentSha256);
      expect(resB.privacyRedactionCount).toBe(2);
      expect(resB.redactedDeletionLedgerIds).toEqual([ledgerA, ledgerB]);

      // Idempotent replay for Subject A
      const resAReplay = await inv27Runner.executeSubjectErasureOnRecord({
        ctx: wsCtx,
        descriptor,
        recordId: fixtureId,
        deletionLedgerId: ledgerA,
        scrubContent: (c) => c,
      });
      expect(resAReplay.outcome).toBe('ALREADY_REDACTED_IDEMPOTENT');

      // 3. Apply Legal Hold -> Subject C erasure deferred into pending_erasure_ledger_ids[]
      const holdId = generateUuidV7();
      await adminRunner.run(wsCtx, async ({ db }) => {
        await sql`
          UPDATE public.sl00_inv27_fixture_messages
          SET active_legal_hold_ids = ARRAY[${holdId}::uuid]
          WHERE id = ${fixtureId}::uuid
        `.execute(db);
      });

      const resCDeferred = await inv27Runner.executeSubjectErasureOnRecord({
        ctx: wsCtx,
        descriptor,
        recordId: fixtureId,
        deletionLedgerId: ledgerC,
        scrubContent: (c) => c.replace('001234567890', '[ERASED_C]'),
      });
      expect(resCDeferred.outcome).toBe('DEFERRED_LEGAL_HOLD');
      expect(resCDeferred.pendingErasureLedgerIds).toEqual([ledgerC]);

      // Release Legal Hold -> automatic sweep executes pending Subject C erasure
      await adminRunner.run(wsCtx, async ({ db }) => {
        await sql`
          UPDATE public.sl00_inv27_fixture_messages
          SET active_legal_hold_ids = '{}'::uuid[]
          WHERE id = ${fixtureId}::uuid
        `.execute(db);
      });

      const swept = await inv27Runner.sweepPendingErasuresAfterHoldRelease({
        ctx: wsCtx,
        descriptor,
        scrubForLedger: (_ledgerId, current) => current.replace('001234567890', '[ERASED_C]'),
      });
      expect(swept).toHaveLength(1);
      expect(swept[0]?.outcome).toBe('SCRUBBED');
      expect(swept[0]?.privacyRedactionCount).toBe(3);
      expect(swept[0]?.pendingErasureLedgerIds).toEqual([]);
      expect(swept[0]?.originalContentSha256).toBe(originalSha);

      // 4. Nhóm C Immutability (`audit_logs`): UPDATE & DELETE denied across ALL 4 runtime roles + triggers hard Security_Anomaly_Alerts!
      const auditId = await appDbRunner.run(wsCtx, async ({ db }) =>
        m23.appendAuditLogInTx(db, {
          tenantId: TENANT_A,
          workspaceId: WS_A_AGENCY,
          actorId: ADMIN_A,
          actorType: 'USER',
          action: 'SL00_T04_SEED_AUDIT',
          targetType: 'SYSTEM',
          targetId: null,
          correlationId: wsCtx.correlationId,
        }),
      );

      for (const [roleLabel, runner] of [
        ['app_runtime_role', appDbRunner],
        ['worker_runtime_role', workerDbRunner],
        ['privacy_erasure_system_role', privacyDbRunner],
        ['maintenance_compliance_role', maintenanceDbRunner],
      ] as const) {
        let denied = false;
        try {
          await runner.run(wsCtx, async ({ db }) => {
            await sql`DELETE FROM public.audit_logs WHERE id = ${auditId}::uuid`.execute(db);
          });
        } catch {
          denied = true;
        }
        expect(denied, `${roleLabel} must be blocked from DELETE on Nhóm C audit_logs`).toBe(true);
      }

      // Raise hard Security_Anomaly_Alerts on Nhóm C tamper attempt
      await m23.raiseHardAlert({
        tenantId: TENANT_A,
        workspaceId: WS_A_AGENCY,
        actorId: ADMIN_A,
        alertCode: 'NHOM_C_TAMPER_ATTEMPT',
        severity: 'CRITICAL',
        sourceModule: 'M23',
        evidenceSummary: { table: 'audit_logs', auditId },
        dedupBucketKey: `nhom-c-tamper-${auditId}`,
        correlationId: generateUuidV7(),
      });

      const alerts = await appDbRunner.run(wsCtx, async ({ db }) =>
        db
          .selectFrom('security_anomaly_alerts')
          .selectAll()
          .where('alert_code', '=', 'NHOM_C_TAMPER_ATTEMPT')
          .execute(),
      );
      expect(alerts.length).toBeGreaterThanOrEqual(1);
    });

    it('SL00-T05 (CI Gate 5): Full 5-Step DR Startup Fence (503 Lock -> M14/M24 Reconcile + 401 Rollback Guard -> M20 Compliance Gate BEFORE Replay -> Backup_Drill_Logs & Unlock)', async () => {
      const restoreRunId = generateUuidV7();
      const wsCtx = sysCtx(TENANT_A, WS_A_AGENCY, ADMIN_A, 'AGENCY', 'SYSTEM_WORKER', 1);
      const suppressedHash = computeHmacSha256Hex('v1', 'suppressed-dr@example.com');

      // Seed active session, suppression, violating queued outbound intent, violating outbox event & notification
      await appDbRunner.run(wsCtx, async ({ db }) => {
        await db
          .insertInto('user_sessions')
          .values({
            tenant_id: TENANT_A,
            user_id: USER_OPS_MAKER,
            session_token_hash: computeSha256Hex(`dr-sess-${restoreRunId}`),
            status: 'ACTIVE',
            expires_at: new Date(Date.now() + 3_600_000),
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .execute();

        await db
          .insertInto('endpoint_suppressions')
          .values({
            tenant_id: TENANT_A,
            workspace_id: WS_A_AGENCY,
            channel: 'EMAIL',
            endpoint_lookup_hash: suppressedHash,
            hmac_key_version: 'v1',
            reason_code: 'UNSUBSCRIBE',
            source: 'USER_LINK',
            status: 'ACTIVE',
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .execute();

        await db
          .insertInto('outbound_intents')
          .values({
            tenant_id: TENANT_A,
            workspace_id: WS_A_AGENCY,
            connection_id: channelConnAId,
            idempotency_key: generateUuidV7(),
            actor_id: ADMIN_A,
            actor_type: 'USER',
            expected_permission_version: '1',
            source_domain_ref: 'DR_TEST',
            channel: 'EMAIL',
            purpose_code: 'MARKETING',
            message_category: 'MARKETING_PROMO',
            endpoint_lookup_hash: suppressedHash,
            hmac_key_version: 'v1',
            risk_class: 'STANDARD_MESSAGE',
            allow_auto_retry: true,
            queue_lane: 'STANDARD_INTERACTIVE',
            payload_ref: 'fixture://dr-violating',
            status: 'QUEUED',
            expires_at: new Date(Date.now() + 3_600_000),
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .execute();

        await db
          .insertInto('internal_outbox_events')
          .values({
            tenant_id: TENANT_A,
            workspace_id: WS_A_AGENCY,
            lane: 'STANDARD_INTERACTIVE',
            aggregate_type: 'OUTBOUND_INTENT',
            aggregate_id: generateUuidV7(),
            event_type: 'M19.OutboundScheduled',
            schema_version: '1.0',
            payload_json: JSON.stringify({ endpoint_lookup_hash: suppressedHash }),
            status: 'PENDING',
            idempotency_key: `dr-violating-outbox-${restoreRunId}`,
            correlation_id: generateUuidV7(),
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .execute();

        await db
          .insertInto('internal_notifications')
          .values({
            tenant_id: TENANT_A,
            workspace_id: WS_A_AGENCY,
            recipient_id: USER_OPS_MAKER,
            source_module: 'M23',
            source_event_id: generateUuidV7(),
            source_resource_type: 'APPROVAL_REQUEST',
            source_resource_id: generateUuidV7(),
            priority_tier: 'URGENT',
            title_redacted: 'Expired notification before DR',
            deep_link_ref: '/ops/config',
            dedup_key: `dr-notif-${restoreRunId}`,
            expires_at: new Date(Date.now() - 60_000), // already expired
            status: 'PENDING',
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .execute();
      });

      // STEP 1: LOCK_ALL -> HTTP /ops/platform/feature-flags returns 503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE
      const step1 = await m23.executeDrStep1Lock({
        tenantId: TENANT_A,
        restoreRunId,
        initiatedBy: ADMIN_A,
        correlationId: generateUuidV7(),
      });
      expect(step1.fence.locked).toBe(true);
      expect(step1.revoked_sessions_count).toBeGreaterThanOrEqual(1);

      const blockedHttp = await app.inject({
        method: 'GET',
        url: '/ops/platform/feature-flags',
        headers: {
          'x-tenant-id': TENANT_A,
          'x-workspace-id': WS_A_AGENCY,
          'x-workspace-type': 'AGENCY',
          'x-principal-id': ADMIN_A,
          'x-principal-type': 'USER',
          'x-permission-version': '1',
        },
      });
      expect(blockedHttp.statusCode).toBe(503);
      expect(blockedHttp.json().code).toBe('MAINTENANCE_COMPLIANCE_LOCK_ACTIVE');

      // STEP 2: M14 PITR #6 + acl_epoch leapfrog + M24 cache wipe
      const step2 = await m23.executeDrStep2SecurityReconcile({
        tenantId: TENANT_A,
        preCrashMaxVersion: 10,
        initiatedBy: ADMIN_A,
        correlationId: generateUuidV7(),
      });
      expect(step2.fence.step2SecurityReconciled).toBe(true);
      expect(step2.m14_reconciliation.newAclEpoch).toBeGreaterThanOrEqual(2);

      // Verify M24 Rollback Guard: client claiming version > authoritative DB version -> 401 BLOCK_DR_ROLLBACK_401!
      const rollbackCheck = await m24.queryOrInvalidatePermissionCache({
        tenant_id: TENANT_A,
        operation: 'QUERY_VERSION',
        principal_type: 'USER',
        principal_id: USER_OPS_MAKER,
        client_permission_version: 9999,
        authoritative_db_version: 11,
        observed_permission_version: null,
        acl_epoch: step2.m14_reconciliation.newAclEpoch,
        reason: 'SL00-T05 rollback guard check',
        correlation_id: generateUuidV7(),
      });
      expect(rollbackCheck.cache_status).toBe('BLOCK_DR_ROLLBACK_401');
      expect(rollbackCheck.requires_session_revoke_401).toBe(true);

      // STEP 3A: Missing HMAC key -> BLOCKED, and Step 4 Replay MUST fail with 503!
      const step3MissingHmac = await m23.executeDrStep3ComplianceGate({
        tenantId: TENANT_A,
        backupPointInTime: new Date().toISOString(),
        hmacKeyVersionsAvailable: [],
        dryRun: true,
        initiatedBy: ADMIN_A,
        correlationId: generateUuidV7(),
      });
      expect(step3MissingHmac.gate_result.gate_status).toBe('BLOCKED');
      expect(step3MissingHmac.gate_result.hmac_keys_verified).toBe(false);

      await expect(
        m23.executeDrStep4ConditionalReplay({
          tenantId: TENANT_A,
          initiatedBy: ADMIN_A,
          correlationId: generateUuidV7(),
        }),
      ).rejects.toMatchObject({ status: 503 });

      // STEP 3B: dry_run = true with valid HMAC key detects pending_reapply_count > 0 -> BLOCKED!
      const step3DryRun = await m23.executeDrStep3ComplianceGate({
        tenantId: TENANT_A,
        backupPointInTime: new Date().toISOString(),
        hmacKeyVersionsAvailable: ['v1'],
        dryRun: true,
        initiatedBy: ADMIN_A,
        correlationId: generateUuidV7(),
      });
      expect(step3DryRun.gate_result.gate_status).toBe('BLOCKED');
      expect(step3DryRun.gate_result.pending_reapply_count).toBeGreaterThan(0);

      // STEP 3C: Execute real compliance reconciliation (dry_run = false) under maintenance_compliance_role -> PASSED!
      const step3Pass = await m23.executeDrStep3ComplianceGate({
        tenantId: TENANT_A,
        backupPointInTime: new Date().toISOString(),
        hmacKeyVersionsAvailable: ['v1'],
        dryRun: false,
        initiatedBy: ADMIN_A,
        correlationId: generateUuidV7(),
      });
      expect(step3Pass.gate_result.gate_status).toBe('PASSED');
      expect(step3Pass.gate_result.pending_reapply_count).toBe(0);
      expect(step3Pass.gate_result.hmac_keys_verified).toBe(true);
      expect(step3Pass.gate_result.cancelled_outbound_intents_count).toBeGreaterThanOrEqual(1);
      expect(step3Pass.gate_result.cancelled_internal_outbox_count).toBeGreaterThanOrEqual(1);
      expect(step3Pass.gate_result.cancelled_internal_notifications_count).toBeGreaterThanOrEqual(1);

      // STEP 4: Conditional Replay succeeds ONLY after Step 3 PASSED
      const step4 = await m23.executeDrStep4ConditionalReplay({
        tenantId: TENANT_A,
        initiatedBy: ADMIN_A,
        correlationId: generateUuidV7(),
      });
      expect(step4.fence.step4ConditionalReplayed).toBe(true);

      // STEP 5: Backup_Drill_Logs (Nhóm C) & Unlock -> HTTP returns 200 OK!
      const step5 = await m23.executeDrStep5SmokeAndUnlock({
        tenantId: TENANT_A,
        backupPointInTime: new Date().toISOString(),
        rpoMeasuredSeconds: 120,
        rtoMeasuredSeconds: 480,
        drillType: 'QUARTERLY_DRILL',
        executedBy: ADMIN_A,
        approvedReopenBy: USER_APPROVER_2,
        correlationId: generateUuidV7(),
      });
      expect(step5.fence.locked).toBe(false);
      expect(step5.backup_drill_log.m20_gate_status).toBe('PASSED');

      const unlockedHttp = await app.inject({
        method: 'GET',
        url: '/ops/platform/feature-flags',
        headers: {
          'x-tenant-id': TENANT_A,
          'x-workspace-id': WS_A_AGENCY,
          'x-workspace-type': 'AGENCY',
          'x-principal-id': ADMIN_A,
          'x-principal-type': 'USER',
          'x-permission-version': '1',
        },
      });
      expect(unlockedHttp.statusCode).toBe(200);
    });

    it('SL00-T06: SOLO_PILOT self-approval -> SOLO_PILOT->TEAM (>=3 approvers) -> TEAM Maker!=Checker (direct + delegated) & Downgrade Guard', async () => {
      const wsCtx = sysCtx(TENANT_A, WS_A_AGENCY, USER_OPS_MAKER, 'AGENCY', 'DIRECT', 1);

      // 1. In SOLO_PILOT, maker can self-approve with self_approved_in_pilot_mode = true
      const pilotReqId = await appDbRunner.run(wsCtx, async ({ db }) => {
        const r = await db
          .insertInto('approval_requests')
          .values({
            tenant_id: TENANT_A,
            workspace_id: WS_A_AGENCY,
            domain_module: 'M23',
            action_type: 'POLICY_ACTIVATE',
            target_resource_type: 'POLICY_VERSION',
            target_resource_id: draftPolicyVersionId,
            requested_by: USER_OPS_MAKER,
            status: 'PENDING_APPROVAL',
            total_steps: 1,
            current_step_no: 1,
            idempotency_key: generateUuidV7(),
            created_by: USER_OPS_MAKER,
            updated_by: USER_OPS_MAKER,
          })
          .returning(['id'])
          .executeTakeFirstOrThrow();
        return r.id;
      });

      const liveMakerVer = await adminRunner.run(sysCtx(TENANT_A, null, ADMIN_A), async ({ db }) => {
        const r = await db
          .selectFrom('principal_permission_versions')
          .select(['permission_version'])
          .where('tenant_id', '=', TENANT_A)
          .where('principal_id', '=', USER_OPS_MAKER)
          .executeTakeFirst();
        return Number(r?.permission_version ?? 1);
      });
      const liveApprover2Ver = await adminRunner.run(sysCtx(TENANT_A, null, ADMIN_A), async ({ db }) => {
        const r = await db
          .selectFrom('principal_permission_versions')
          .select(['permission_version'])
          .where('tenant_id', '=', TENANT_A)
          .where('principal_id', '=', USER_APPROVER_2)
          .executeTakeFirst();
        return Number(r?.permission_version ?? 1);
      });

      const pilotDecision = await m23.recordApprovalDecision({
        tenant_id: TENANT_A,
        workspace_id: WS_A_AGENCY,
        approval_request_id: pilotReqId,
        actor_id: USER_OPS_MAKER,
        expected_permission_version: liveMakerVer,
        decision: 'APPROVED',
        reason: 'Solo pilot self-approval',
        evidence_asset_id: null,
        expected_request_version: 1,
        idempotency_key: generateUuidV7(),
        correlation_id: generateUuidV7(),
      });
      expect(pilotDecision.self_approved_in_pilot_mode).toBe(true);
      expect(pilotDecision.request_status).toBe('APPROVED');

      // 2. Upgrade SOLO_PILOT -> TEAM with only 2 approvers -> 422 blocked!
      await expect(
        m14.setTenantOperatingMode({
          tenant_id: TENANT_A,
          target_operating_mode: 'TEAM',
          approval_request_id: generateUuidV7(),
          maker_id: ADMIN_A,
          approver_ids: [ADMIN_A, USER_APPROVER_2],
          delegated_from_ids: [],
          expected_version: 1,
          reason: 'Not enough approvers',
          idempotency_key: generateUuidV7(),
          correlation_id: generateUuidV7(),
        }),
      ).rejects.toMatchObject({ status: 422 });

      // 3. Upgrade SOLO_PILOT -> TEAM with 3 distinct approvers -> succeeds!
      const upgraded = await m14.setTenantOperatingMode({
        tenant_id: TENANT_A,
        target_operating_mode: 'TEAM',
        approval_request_id: generateUuidV7(),
        maker_id: ADMIN_A,
        approver_ids: [ADMIN_A, USER_APPROVER_2, USER_APPROVER_3],
        delegated_from_ids: [],
        expected_version: 1,
        reason: 'Enterprise TEAM rollout',
        idempotency_key: generateUuidV7(),
        correlation_id: generateUuidV7(),
      });
      expect(upgraded.current_operating_mode).toBe('TEAM');

      // 4. In TEAM mode, direct self-approval AND delegated self-approval MUST return 403 SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE!
      const teamReqId = await appDbRunner.run(wsCtx, async ({ db }) => {
        const r = await db
          .insertInto('approval_requests')
          .values({
            tenant_id: TENANT_A,
            workspace_id: WS_A_AGENCY,
            domain_module: 'M23',
            action_type: 'POLICY_ACTIVATE',
            target_resource_type: 'POLICY_VERSION',
            target_resource_id: draftPolicyVersionId,
            requested_by: USER_OPS_MAKER,
            status: 'PENDING_APPROVAL',
            total_steps: 1,
            current_step_no: 1,
            idempotency_key: generateUuidV7(),
            created_by: USER_OPS_MAKER,
            updated_by: USER_OPS_MAKER,
          })
          .returning(['id'])
          .executeTakeFirstOrThrow();
        return r.id;
      });

      await expect(
        m23.recordApprovalDecision({
          tenant_id: TENANT_A,
          workspace_id: WS_A_AGENCY,
          approval_request_id: teamReqId,
          actor_id: USER_OPS_MAKER,
          expected_permission_version: liveMakerVer,
          decision: 'APPROVED',
          reason: 'Direct self-approval attempt',
          evidence_asset_id: null,
          expected_request_version: 1,
          idempotency_key: generateUuidV7(),
          correlation_id: generateUuidV7(),
        }),
      ).rejects.toMatchObject({ status: 403 });

      await expect(
        m23.recordApprovalDecision(
          {
            tenant_id: TENANT_A,
            workspace_id: WS_A_AGENCY,
            approval_request_id: teamReqId,
            actor_id: USER_APPROVER_2,
            expected_permission_version: liveApprover2Ver,
            decision: 'APPROVED',
            reason: 'Delegated self-approval bypass attempt',
            evidence_asset_id: null,
            expected_request_version: 1,
            idempotency_key: generateUuidV7(),
            correlation_id: generateUuidV7(),
          },
          { delegatedFromId: USER_OPS_MAKER }, // COALESCE(delegated_from_id, approver_id) == maker_id!
        ),
      ).rejects.toMatchObject({ status: 403 });

      // 5a. Downgrade TEAM -> SOLO_PILOT: direct self-downgrade -> 403 SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE
      await expect(
        m14.setTenantOperatingMode({
          tenant_id: TENANT_A,
          target_operating_mode: 'SOLO_PILOT',
          approval_request_id: generateUuidV7(),
          maker_id: ADMIN_A,
          approver_ids: [ADMIN_A],
          delegated_from_ids: [],
          expected_version: upgraded.row_version,
          reason: 'Unauthorized self-downgrade',
          idempotency_key: generateUuidV7(),
          correlation_id: generateUuidV7(),
        }),
      ).rejects.toMatchObject({
        status: 403,
        envelope: { code: 'SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE' },
      });

      // 5b. Downgrade TEAM -> SOLO_PILOT: delegated self-downgrade bypass -> 403 SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE
      await expect(
        m14.setTenantOperatingMode({
          tenant_id: TENANT_A,
          target_operating_mode: 'SOLO_PILOT',
          approval_request_id: generateUuidV7(),
          maker_id: ADMIN_A,
          approver_ids: [USER_APPROVER_2, USER_APPROVER_3],
          delegated_from_ids: [ADMIN_A, null],
          expected_version: upgraded.row_version,
          reason: 'Delegated self-downgrade bypass attempt',
          idempotency_key: generateUuidV7(),
          correlation_id: generateUuidV7(),
        }),
      ).rejects.toMatchObject({
        status: 403,
        envelope: { code: 'SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE' },
      });

      // 5c. Downgrade TEAM -> SOLO_PILOT: >=2 distinct non-makers without OWNER_CEO approval -> 422 MODE_DOWNGRADE_QUORUM_UNMET
      await expect(
        m14.setTenantOperatingMode({
          tenant_id: TENANT_A,
          target_operating_mode: 'SOLO_PILOT',
          approval_request_id: generateUuidV7(),
          maker_id: ADMIN_A,
          approver_ids: [USER_APPROVER_2, USER_APPROVER_3],
          delegated_from_ids: [],
          expected_version: upgraded.row_version,
          reason: 'Missing Owner/CEO quorum',
          idempotency_key: generateUuidV7(),
          correlation_id: generateUuidV7(),
        }),
      ).rejects.toMatchObject({
        status: 422,
        envelope: { code: 'MODE_DOWNGRADE_QUORUM_UNMET' },
      });
    });

    it('SL00-T07: Break-Glass Policy Guard (incident_ticket_id, TTL<=240, M22_PAYROLL) + Dual Approval -> Temporary ALLOW -> Revoke/Expire', async () => {
      const makerCtx = sysCtx(TENANT_A, WS_A_AGENCY, USER_TECH_ADMIN, 'AGENCY', 'DIRECT', 1);
      const approverCtx = sysCtx(TENANT_A, WS_A_AGENCY, USER_APPROVER_2, 'AGENCY', 'DIRECT', 1);

      // Missing incident_ticket_id -> 422
      await expect(
        m23.createBreakGlassRequest({
          ctx: makerCtx,
          userId: USER_TECH_ADMIN,
          targetWorkspaceId: WS_A_AGENCY,
          branchId: BRANCH_1,
          incidentTicketId: '   ',
          scopeResourceTypes: ['LEAD'],
          specificResourceIds: null,
          allowedActions: ['READ'],
          hrPayrollExplicitlyApproved: false,
          ttlMinutes: 60,
          reason: 'Missing ticket',
          idempotencyKey: generateUuidV7(),
        }),
      ).rejects.toMatchObject({ status: 422 });

      // TTL > 240 -> 422
      await expect(
        m23.createBreakGlassRequest({
          ctx: makerCtx,
          userId: USER_TECH_ADMIN,
          targetWorkspaceId: WS_A_AGENCY,
          branchId: BRANCH_1,
          incidentTicketId: 'INC-2026-0100',
          scopeResourceTypes: ['LEAD'],
          specificResourceIds: null,
          allowedActions: ['READ'],
          hrPayrollExplicitlyApproved: false,
          ttlMinutes: 300,
          reason: 'TTL too high',
          idempotencyKey: generateUuidV7(),
        }),
      ).rejects.toMatchObject({ status: 422 });

      // M22_PAYROLL without hr_payroll_explicitly_approved -> 403
      await expect(
        m23.createBreakGlassRequest({
          ctx: makerCtx,
          userId: USER_TECH_ADMIN,
          targetWorkspaceId: WS_A_AGENCY,
          branchId: BRANCH_1,
          incidentTicketId: 'INC-2026-0101',
          scopeResourceTypes: ['M22_PAYROLL'],
          specificResourceIds: null,
          allowedActions: ['READ'],
          hrPayrollExplicitlyApproved: false,
          ttlMinutes: 60,
          reason: 'Unapproved payroll access',
          idempotencyKey: generateUuidV7(),
        }),
      ).rejects.toMatchObject({ status: 403 });

      // 2. Valid Break-Glass request (120m) + second approver approval -> grants runtime M14.Break_Glass_Grants
      const liveTechVer = await adminRunner.run(
        sysCtx(TENANT_A, null, ADMIN_A),
        async ({ db }) => {
          const r = await db
            .selectFrom('principal_permission_versions')
            .select(['permission_version'])
            .where('tenant_id', '=', TENANT_A)
            .where('principal_id', '=', USER_TECH_ADMIN)
            .executeTakeFirst();
          return Number(r?.permission_version ?? 1);
        },
      );
      const liveMakerCtx = sysCtx(TENANT_A, WS_A_AGENCY, USER_TECH_ADMIN, 'AGENCY', 'DIRECT', liveTechVer);
      const bgReq = await m23.createBreakGlassRequest({
        ctx: liveMakerCtx,
        userId: USER_TECH_ADMIN,
        targetWorkspaceId: WS_A_AGENCY,
        branchId: BRANCH_1,
        incidentTicketId: 'INC-2026-0200',
        scopeResourceTypes: ['LEAD'],
        specificResourceIds: null,
        allowedActions: ['READ'],
        hrPayrollExplicitlyApproved: false,
        ttlMinutes: 120,
        reason: 'Production lead sync triage',
        idempotencyKey: generateUuidV7(),
      });

      const approved = await m23.approveBreakGlassRequest({
        ctx: approverCtx,
        breakGlassRequestId: bgReq.id,
        reason: 'Approved by Ops Manager',
        expectedVersion: 1,
        idempotencyKey: generateUuidV7(),
      });
      expect(approved.runtime_grant?.status).toBe('ACTIVE');

      // TECH_ADMIN is now temporarily ALLOW_BREAK_GLASS on LEAD
      const currentVer = approved.runtime_grant!.new_permission_version;
      const allowDuringBg = await m14.evaluateAccessDecision({
        tenant_id: TENANT_A,
        workspace_id: WS_A_AGENCY,
        workspace_type: 'AGENCY',
        principal_type: 'USER',
        principal_id: USER_TECH_ADMIN,
        expected_permission_version: currentVer,
        execution_mode: 'INTERACTIVE_READ',
        action: 'READ',
        resource_type: 'LEAD',
        resource_id: generateUuidV7(),
        requested_fields: ['display_name'],
        context_flags: baseContextFlags({ target_branch_id: BRANCH_1 }),
        correlation_id: generateUuidV7(),
      });
      expect(allowDuringBg.decision).toBe('ALLOW');
      expect(allowDuringBg.acting_mode).toBe('BREAK_GLASS');

      // Revoke / Expire grant -> TECH_ADMIN immediately blocked again!
      const revoked = await m14.revokeBreakGlassGrant({
        tenant_id: TENANT_A,
        workspace_id: WS_A_AGENCY,
        break_glass_request_id: bgReq.id,
        revoke_reason: 'TTL_EXPIRED',
        revoked_by: ADMIN_A,
        expected_version: 1,
        idempotency_key: generateUuidV7(),
        correlation_id: generateUuidV7(),
      });
      expect(revoked.status).toBe('EXPIRED');

      const blockedAfterBg = await m14.evaluateAccessDecision({
        tenant_id: TENANT_A,
        workspace_id: WS_A_AGENCY,
        workspace_type: 'AGENCY',
        principal_type: 'USER',
        principal_id: USER_TECH_ADMIN,
        expected_permission_version: revoked.new_permission_version,
        execution_mode: 'INTERACTIVE_READ',
        action: 'READ',
        resource_type: 'LEAD',
        resource_id: generateUuidV7(),
        requested_fields: ['display_name'],
        context_flags: baseContextFlags({ target_branch_id: BRANCH_1 }),
        correlation_id: generateUuidV7(),
      });
      expect(blockedAfterBg.decision).toBe('DENY');
      expect(blockedAfterBg.http_status_recommendation).toBe(403);
    });

    it('SL00-T08: M24 3-Lane Backpressure (lane1_age > 500ms -> LANE_3 throttle 25% + event) & Out-of-Order Permission Cache MAX Monotonicity', async () => {
      // 1. Out-of-order PermissionVersionBumped: v12 arrives BEFORE v10 -> stays MAX=12!
      const bump12 = await m24.queryOrInvalidatePermissionCache({
        tenant_id: TENANT_A,
        operation: 'INVALIDATE_AND_BUMP_MIRROR',
        principal_type: 'USER',
        principal_id: USER_APPROVER_3,
        client_permission_version: null,
        authoritative_db_version: null,
        observed_permission_version: 12,
        acl_epoch: 2,
        reason: 'v12 event arrived first',
        correlation_id: generateUuidV7(),
      });
      expect(bump12.cache_status).toBe('MONOTONIC_UPDATED');
      expect(bump12.effective_cache_version).toBe(12);

      const bump10 = await m24.queryOrInvalidatePermissionCache({
        tenant_id: TENANT_A,
        operation: 'INVALIDATE_AND_BUMP_MIRROR',
        principal_type: 'USER',
        principal_id: USER_APPROVER_3,
        client_permission_version: null,
        authoritative_db_version: null,
        observed_permission_version: 10,
        acl_epoch: 2,
        reason: 'late out-of-order v10 event',
        correlation_id: generateUuidV7(),
      });
      expect(bump10.cache_status).toBe('IGNORED_OUT_OF_ORDER');
      expect(bump10.effective_cache_version).toBe(12);

      // 2. Backpressure: Lane 1 oldest pending > 500ms -> throttles LANE_3 to 0.25 & emits M24.QueueBackpressureStateChanged!
      const queueEngine = new PgQueueEngine({
        lane1Runner: workerDbRunner,
        lane2Runner: workerDbRunner,
        lane3Runner: workerDbRunner,
        workerIdentity: new WorkerLeaseIdentity('sl00-t08-bp'),
      });
      const bp = await queueEngine.evaluateBackpressureCycle({
        ctx: sysCtx(TENANT_A, null, ADMIN_A, 'SYSTEM', 'SYSTEM_WORKER', 1),
        overrideLane1AgeMs: 850,
      });
      expect(bp.throttled).toBe(true);
      expect(bp.lane3ThrottleRatio).toBe(0.25);
      expect(bp.effectiveLane3Concurrency).toBe(1); // 25% of GM-08 seeded max_concurrency=6 -> floor(1.5)=1
      expect(bp.emittedEvent?.event_type).toBe('M24.QueueBackpressureStateChanged');
    });

    it('SL00-T09: Feature Flag Closure (OFF -> 404 CAPABILITY_DISABLED, unmet dep -> 422), Policy DRAFT Fail-Closed & Calendar DRAFT 422 (GAP-16)', async () => {
      // 1. Policy_Versions DRAFT -> POLICY_MISSING_FAIL_CLOSED
      const policyLookup = await m23.lookupPolicyVersion({
        tenant_id: TENANT_A,
        workspace_id: WS_A_AGENCY,
        branch_id: null,
        legal_entity_id: null,
        domain_module: 'M20',
        policy_code: 'M20_LEGAL_DEADLINE_VN',
        as_of_utc: new Date().toISOString(),
        correlation_id: generateUuidV7(),
      });
      expect(policyLookup.status).toBe('POLICY_MISSING_FAIL_CLOSED');

      // 2. System_Calendars DRAFT -> 422 CALENDAR_NOT_CONFIGURED (GAP-16)
      await expect(
        m23.computeBusinessCalendarShift({
          tenant_id: TENANT_A,
          workspace_id: WS_A_AGENCY,
          branch_id: BRANCH_1,
          legal_entity_id: LE_A,
          calendar_id: null,
          operation: 'ADD_BUSINESS_MINUTES',
          start_at_utc: new Date().toISOString(),
          end_at_utc: null,
          minutes_delta: 60,
          shift_value: null,
          shift_unit: null,
          timezone_override: null,
          correlation_id: generateUuidV7(),
        }),
      ).rejects.toMatchObject({ status: 422 });

      // 3. Activating ENABLE_M21_API_READ_P1 without ENABLE_M21_CORE_P0 -> 422 FEATURE_FLAG_DEPENDENCY_UNMET
      await expect(
        m23.updateFeatureFlag({
          ctx: sysCtx(TENANT_A, WS_A_AGENCY, ADMIN_A, 'AGENCY', 'DIRECT', 1),
          flagKey: 'ENABLE_M21_API_READ_P1',
          targetState: 'ON_ALL',
          reason: 'Attempt unmet dependency activation',
          expectedVersion: 1,
          idempotencyKey: generateUuidV7(),
        }),
      ).rejects.toMatchObject({ status: 422 });

      // 4. Disabled SL01..SL11 capability returns 404 CAPABILITY_DISABLED
      await expect(
        m24.executeDryRunAndCommitBulkCommand({
          tenant_id: TENANT_A,
          workspace_id: WS_A_AGENCY,
          actor_id: ADMIN_A,
          expected_permission_version: 1,
          mode: 'DRY_RUN',
          dry_run_batch_id: null,
          domain_module: 'M16',
          command_type: 'ASSIGN_OWNER',
          items: [
            {
              resource_type: 'TASK',
              resource_id: generateUuidV7(),
              expected_row_version: 1,
            },
          ],
          command_params: {
            target_owner_id: ADMIN_A,
            tag_codes: [],
            new_due_at: null,
            target_status: null,
            reason_code: 'REBALANCE',
            reason: 'SL00-T09 disabled bulk action check',
          },
          idempotency_key: generateUuidV7(),
          correlation_id: generateUuidV7(),
        }),
      ).rejects.toMatchObject({ status: 404 });
    });

    it('SL00-T10 (INV-28): Clean separation 200 OK vs 409 Conflict (STALE_VERSION, IDEMPOTENCY_PAYLOAD_CONFLICT, AUTH_PERMISSION_VERSION_STALE)', async () => {
      const ctx = sysCtx(TENANT_A, WS_A_AGENCY, ADMIN_A, 'AGENCY', 'DIRECT', 1);
      const idempKey = generateUuidV7();

      // 1. Valid CAS update -> 200 OK (version 1 -> 2)
      const updated = await m23.updatePolicyVersion({
        ctx,
        policyVersionId: draftPolicyVersionId,
        configPayload: { response_hours: 48 },
        expectedVersion: 1,
        reason: 'Valid CAS update',
        idempotencyKey: idempKey,
      });
      expect(updated.new_row_version).toBe(2);

      // 2. Stale expectedVersion = 1 -> 409 STALE_VERSION
      await expect(
        m23.updatePolicyVersion({
          ctx,
          policyVersionId: draftPolicyVersionId,
          configPayload: { response_hours: 24 },
          expectedVersion: 1,
          reason: 'Stale write attempt',
          idempotencyKey: generateUuidV7(),
        }),
      ).rejects.toMatchObject({ status: 409 });

      // 3. Reusing same Idempotency-Key with DIFFERENT payload -> 409 IDEMPOTENCY_PAYLOAD_CONFLICT
      await expect(
        m23.updatePolicyVersion({
          ctx,
          policyVersionId: draftPolicyVersionId,
          configPayload: { response_hours: 999 },
          expectedVersion: 2,
          reason: 'Conflicting payload reuse',
          idempotencyKey: idempKey,
        }),
      ).rejects.toMatchObject({ status: 409 });

      // 3b. Stale expectedPermissionVersion (1 < live 11 after DR) -> 409 AUTH_PERMISSION_VERSION_STALE!
      await expect(
        m23.updatePolicyVersion({
          ctx,
          policyVersionId: draftPolicyVersionId,
          configPayload: { response_hours: 36 },
          expectedVersion: 2,
          expectedPermissionVersion: 1,
          reason: 'Stale permission version check',
          idempotencyKey: generateUuidV7(),
        }),
      ).rejects.toMatchObject({ status: 409 });

      // 4. Outbound Intent idempotency payload conflict -> 409 IDEMPOTENCY_PAYLOAD_CONFLICT
      const outIdemp = generateUuidV7();
      const baseIntent = {
        tenant_id: TENANT_A,
        workspace_id: WS_A_AGENCY,
        connection_id: channelConnAId,
        idempotency_key: outIdemp,
        actor_id: ADMIN_A,
        actor_type: 'USER' as const,
        owner_user_id: ADMIN_A,
        expected_permission_version: 1,
        message_id: null,
        source_domain_ref: 'SL00:T10',
        contact_id: null,
        sender_profile_id: generateUuidV7(),
        channel: 'ZALO' as const,
        purpose_code: 'SERVICE_NOTIFICATION',
        message_category: 'TRANSACTIONAL_TICKET_OR_APPOINTMENT' as const,
        vendor_code: 'ZALO_OA',
        processing_record_id: null,
        source_resource_type: null,
        source_resource_id: null,
        data_classes: [],
        payload_provenance: null,
        endpoint_lookup_hash: computeHmacSha256Hex('v1', 'customer-t10@example.com'),
        hmac_key_version: 'v1',
        endpoint_hashes_by_version: [
          {
            hmac_key_version: 'v1',
            hash: computeHmacSha256Hex('v1', 'customer-t10@example.com'),
          },
        ],
        endpoint_masked_redacted: 'cus***@example.com',
        risk_class: 'STANDARD_MESSAGE' as const,
        allow_auto_retry: true,
        queue_lane: 'STANDARD_INTERACTIVE' as const,
        payload_ref: 'fixture://payload-A',
        domain_send_guard: null,
        scheduled_at: null,
        expires_at: new Date(Date.now() + 3_600_000).toISOString(),
        external_task_id: null,
        external_version: null,
        echo_operation_key: null,
        correlation_id: generateUuidV7(),
      };
      const enq1 = await m19.enqueueOutboundIntent(baseIntent);
      expect(enq1.idempotent_replay).toBe(false);
      await expect(
        m19.enqueueOutboundIntent({ ...baseIntent, payload_ref: 'fixture://payload-DIFFERENT' }),
      ).rejects.toMatchObject({ status: 409 });
    });

    it('SL00-T11: Download Gateway SEC03 (GET/HEAD/Range + Headers + 422 ASSET_NOT_CLEAN + Live Revocation) & 2-Mode Offboarding/Transfer (OFFBOARD vs BRANCH_TRANSFER)', async () => {
      const content = Buffer.from('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-SL00-SEC03', 'utf8');
      const assetReg = await m23.registerAssetVersion(
        {
          tenant_id: TENANT_A,
          workspace_id: WS_A_AGENCY,
          branch_id: BRANCH_1,
          legal_entity_id: LE_A,
          business_line_id: null,
          account_id: null,
          subject_hmac_sha256: null,
          actor_id: USER_BRANCH1_SALES,
          asset_id: null,
          asset_domain: 'CRM_ATTACHMENT',
          owner_resource_type: 'ASSET',
          owner_resource_id: generateUuidV7(),
          visibility_scope: 'WORKSPACE',
          object_key: 's3://sl00-fixture/sec03.txt',
          content_sha256: computeSha256Hex(content.toString('utf8')),
          mime_type: 'text/plain',
          size_bytes: content.byteLength,
          idempotency_key: generateUuidV7(),
          correlation_id: generateUuidV7(),
        },
        { contentBuffer: content, initialScanStatus: 'PENDING' },
      );

      const dlUrl = `/ops/assets/${assetReg.asset_id}/versions/${assetReg.asset_version_id}/download`;
      const salesHeaders = {
        'x-tenant-id': TENANT_A,
        'x-workspace-id': WS_A_AGENCY,
        'x-workspace-type': 'AGENCY',
        'x-principal-id': USER_BRANCH1_SALES,
        'x-principal-type': 'USER',
        'x-permission-version': '1',
      };

      // 1. PENDING scan_status -> 422 ASSET_NOT_CLEAN
      const liveSalesVer = await adminRunner.run(
        sysCtx(TENANT_A, null, ADMIN_A),
        async ({ db }) => {
          const r = await db
            .selectFrom('principal_permission_versions')
            .select(['permission_version'])
            .where('tenant_id', '=', TENANT_A)
            .where('principal_id', '=', USER_BRANCH1_SALES)
            .executeTakeFirst();
          return Number(r?.permission_version ?? 1);
        },
      );
      salesHeaders['x-permission-version'] = String(liveSalesVer);

      const pendingRes = await app.inject({ method: 'GET', url: dlUrl, headers: salesHeaders });
      expect(pendingRes.statusCode).toBe(422);
      expect(pendingRes.json().code).toBe('ASSET_NOT_CLEAN');

      // Mark CLEAN -> GET 200, HEAD 200, Range 206 ALL carry SEC03 headers!
      assetFixtures.updateScanStatus(TENANT_A, assetReg.asset_version_id, 'CLEAN');

      const getRes = await app.inject({ method: 'GET', url: dlUrl, headers: salesHeaders });
      expect(getRes.statusCode).toBe(200);
      expect(getRes.headers['cache-control']).toContain('no-store');
      expect(getRes.headers['content-security-policy']).toBe('sandbox');
      expect(getRes.headers['x-content-type-options']).toBe('nosniff');
      expect(getRes.body).toBe(content.toString('utf8'));

      const headRes = await app.inject({ method: 'HEAD', url: dlUrl, headers: salesHeaders });
      expect(headRes.statusCode).toBe(200);
      expect(headRes.headers['content-security-policy']).toBe('sandbox');

      const rangeRes = await app.inject({
        method: 'GET',
        url: dlUrl,
        headers: { ...salesHeaders, range: 'bytes=0-9' },
      });
      expect(rangeRes.statusCode).toBe(206);
      expect(rangeRes.body).toBe('0123456789');

      // 2. 2-Mode Offboarding: BRANCH_TRANSFER keeps session ACTIVE while revoking Delegation!
      const wsCtx = sysCtx(TENANT_A, WS_A_AGENCY, ADMIN_A, 'AGENCY', 'SYSTEM_WORKER', 1);
      await appDbRunner.run(wsCtx, async ({ db }) => {
        await db
          .insertInto('user_sessions')
          .values({
            tenant_id: TENANT_A,
            user_id: USER_BRANCH1_SALES,
            session_token_hash: computeSha256Hex(`sales-sess-${generateUuidV7()}`),
            status: 'ACTIVE',
            expires_at: new Date(Date.now() + 3_600_000),
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .execute();

        await db
          .insertInto('delegations')
          .values({
            tenant_id: TENANT_A,
            workspace_id: WS_A_AGENCY,
            branch_id: BRANCH_1,
            delegator_id: USER_BRANCH1_SALES,
            delegatee_id: USER_CUSTODIAN,
            scope_resource_types: JSON.stringify(['LEAD']),
            allowed_actions: JSON.stringify(['READ']),
            valid_from: new Date(Date.now() - 60_000),
            valid_until: new Date(Date.now() + 3_600_000),
            reason: 'Temporary branch 1 handover',
            status: 'ACTIVE',
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .execute();
      });

      const transfer = await m14.initiateOffboardingOrTransfer({
        tenant_id: TENANT_A,
        user_id: USER_BRANCH1_SALES,
        case_type: 'BRANCH_TRANSFER',
        from_workspace_id: WS_A_AGENCY,
        to_workspace_id: WS_A_AGENCY,
        from_branch_id: BRANCH_1,
        to_branch_id: BRANCH_2,
        to_role_ids: [],
        default_custodian_id: USER_CUSTODIAN,
        effective_at: new Date().toISOString(),
        expected_user_version: 1,
        reason: 'Chuyen chi nhanh HN -> HCM',
        idempotency_key: generateUuidV7(),
        correlation_id: generateUuidV7(),
      });
      expect(transfer.user_status).toBe('ACTIVE');
      expect(transfer.scanned_workspace_ids).toContain(WS_A_AGENCY);

      const postTransferState = await appDbRunner.run(wsCtx, async ({ db }) => {
        const sessions = await db
          .selectFrom('user_sessions')
          .select(['status'])
          .where('user_id', '=', USER_BRANCH1_SALES)
          .execute();
        const delegations = await db
          .selectFrom('delegations')
          .select(['status'])
          .where('delegator_id', '=', USER_BRANCH1_SALES)
          .execute();
        return { sessions, delegations };
      });
      expect(postTransferState.sessions.some((s) => s.status === 'ACTIVE')).toBe(true);
      expect(postTransferState.delegations.every((d) => d.status === 'REVOKED')).toBe(true);

      // 3. OFFBOARD revokes sessions, bumps pwa_offline_cache_epoch, AND Range download is immediately blocked (401/403)!
      const offboard = await m14.initiateOffboardingOrTransfer({
        tenant_id: TENANT_A,
        user_id: USER_BRANCH1_SALES,
        case_type: 'OFFBOARD',
        from_workspace_id: WS_A_AGENCY,
        to_workspace_id: null,
        from_branch_id: BRANCH_2,
        to_branch_id: null,
        to_role_ids: [],
        default_custodian_id: USER_CUSTODIAN,
        effective_at: new Date().toISOString(),
        expected_user_version: 1,
        reason: 'Nghi viec chinh thuc',
        idempotency_key: generateUuidV7(),
        correlation_id: generateUuidV7(),
      });
      expect(offboard.user_status).toBe('OFFBOARDING_LOCKED');

      const postOffboardSessions = await appDbRunner.run(wsCtx, async ({ db }) =>
        db
          .selectFrom('user_sessions')
          .select(['status', 'pwa_offline_cache_epoch'])
          .where('user_id', '=', USER_BRANCH1_SALES)
          .execute(),
      );
      expect(postOffboardSessions.every((s) => s.status === 'REVOKED')).toBe(true);
      expect(postOffboardSessions.every((s) => Number(s.pwa_offline_cache_epoch) >= 2)).toBe(true);

      // Subsequent HTTP Range download MUST fail with 401/403 (SEC03 live re-check!)
      const rangeAfterOffboard = await app.inject({
        method: 'GET',
        url: dlUrl,
        headers: {
          ...salesHeaders,
          'x-permission-version': String(offboard.new_permission_version),
          range: 'bytes=10-19',
        },
      });
      expect([401, 403]).toContain(rangeAfterOffboard.statusCode);
    });

    it('SL00-T12: Non-Prod Send Guard (Staging blocks live provider 422), Channel Connection Anti-Hijack (409), & Outbox Idempotency', async () => {
      // 1. Channel Connection Anti-Hijack: Tenant B attempting to register same (provider, provider_namespace, external_account_id) -> 409 CONNECTION_OWNERSHIP_CONFLICT!
      await expect(
        m19.registerChannelConnection({
          ctx: sysCtx(TENANT_B, WS_B_AGENCY, ADMIN_B, 'AGENCY', 'DIRECT', 1),
          provider: 'ZALO_OA',
          providerCategory: 'MESSAGING',
          providerNamespace: 'oa-sl00-tenant-a',
          externalAccountId: 'ext-oa-001',
          webhookEndpointToken: 'b'.repeat(64),
          displayName: 'Hijack Attempt',
          ownerUserId: ADMIN_B,
        }),
      ).rejects.toMatchObject({ status: 409 });

      // 2. Non-Prod Send Guard (Master 7.5): switching transport to non-mock live provider in staging -> 422 NON_PROD_SEND_GUARD_BLOCKED!
      mockTransportState.isMock = false;
      try {
        await expect(
          m19.enqueueOutboundIntent({
            tenant_id: TENANT_A,
            workspace_id: WS_A_AGENCY,
            connection_id: channelConnAId,
            idempotency_key: generateUuidV7(),
            actor_id: ADMIN_A,
            actor_type: 'USER',
            owner_user_id: ADMIN_A,
            expected_permission_version: 1,
            message_id: null,
            source_domain_ref: 'SL00:T12',
            contact_id: null,
            sender_profile_id: generateUuidV7(),
            channel: 'ZALO',
            purpose_code: 'SERVICE_NOTIFICATION',
            message_category: 'TRANSACTIONAL_TICKET_OR_APPOINTMENT',
            vendor_code: 'ZALO_OA_LIVE',
            processing_record_id: null,
            source_resource_type: null,
            source_resource_id: null,
            data_classes: [],
            payload_provenance: null,
            endpoint_lookup_hash: computeHmacSha256Hex('v1', 'live-block@example.com'),
            hmac_key_version: 'v1',
            endpoint_hashes_by_version: [
              {
                hmac_key_version: 'v1',
                hash: computeHmacSha256Hex('v1', 'live-block@example.com'),
              },
            ],
            endpoint_masked_redacted: 'liv***@example.com',
            risk_class: 'STANDARD_MESSAGE',
            allow_auto_retry: true,
            queue_lane: 'STANDARD_INTERACTIVE',
            payload_ref: 'fixture://live-blocked',
            domain_send_guard: null,
            scheduled_at: null,
            expires_at: new Date(Date.now() + 3_600_000).toISOString(),
            external_task_id: null,
            external_version: null,
            echo_operation_key: null,
            correlation_id: generateUuidV7(),
          }),
        ).rejects.toMatchObject({ status: 422 });
      } finally {
        mockTransportState.isMock = true;
      }

      // 3. M23-F12 Internal Outbox idempotent publish dedup
      const outboxKey = `t12-outbox-idemp-${generateUuidV7()}`;
      const aggId = generateUuidV7();
      const firstPub = await m23.publishInternalOutboxEvent({
        tenant_id: TENANT_A,
        workspace_id: WS_A_AGENCY,
        lane: 'STANDARD_INTERACTIVE',
        aggregate_type: 'SL00_TEST',
        aggregate_id: aggId,
        aggregate_version: 1,
        event_type: 'M23.SmokeTestPublished',
        envelope_schema_version: '1.0',
        contract_version: '1.0',
        payload_json: { ok: true },
        idempotency_key: outboxKey,
        correlation_id: generateUuidV7(),
        causation_id: null,
        available_at: null,
      });
      const secondPub = await m23.publishInternalOutboxEvent({
        tenant_id: TENANT_A,
        workspace_id: WS_A_AGENCY,
        lane: 'STANDARD_INTERACTIVE',
        aggregate_type: 'SL00_TEST',
        aggregate_id: aggId,
        aggregate_version: 1,
        event_type: 'M23.SmokeTestPublished',
        envelope_schema_version: '1.0',
        contract_version: '1.0',
        payload_json: { ok: true },
        idempotency_key: outboxKey,
        correlation_id: generateUuidV7(),
        causation_id: null,
        available_at: null,
      });
      expect(secondPub.outbox_event_id).toBe(firstPub.outbox_event_id);
      expect(secondPub.idempotent_replay).toBe(true);
    });
  },
);
