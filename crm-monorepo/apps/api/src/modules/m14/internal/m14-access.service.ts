import { Inject, Injectable, type OnModuleInit } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import {
  ApplyBreakGlassGrantInputSchema,
  BindDbTransactionContextInputSchema,
  CancelScheduledOffboardingInputSchema,
  CompileScopeFilterInputSchema,
  EvaluateAccessDecisionInputSchema,
  InitiateOffboardingOrTransferInputSchema,
  ResolveConnectionScopeByWebhookEndpointInputSchema,
  RevokeBreakGlassGrantInputSchema,
  SetTenantOperatingModeInputSchema,
  type AccessDecisionOutput,
  type ApplyBreakGlassGrantInput,
  type BindDbTransactionContextInput,
  type BindDbTransactionContextOutput,
  type BreakGlassGrantRuntimeOutput,
  type C14PrincipalAccessDecisionPort,
  type CancelScheduledOffboardingInput,
  type CapacityCostSnapshotOutput,
  type CompileScopeFilterInput,
  type CompiledScopeFilterOutput,
  type EvaluateAccessDecisionInput,
  type GetCapacityCostSnapshotsInput,
  type InitiateOffboardingOrTransferInput,
  type InitiateOffboardingOrTransferOutput,
  type ResolveConnectionScopeByWebhookEndpointInput,
  type ResolveConnectionScopeByWebhookEndpointOutput,
  type RevokeBreakGlassGrantInput,
  type SetTenantOperatingModeInput,
  type SetTenantOperatingModeOutput,
} from '@crm/contracts/c14';
import type { C19DurableIngestOutboxPort } from '@crm/contracts/c19';
import type { C23PlatformGovernanceOutboxPort } from '@crm/contracts/c23';
import {
  evaluateBreakGlassPolicy,
  evaluateMakerCheckerGuard,
  evaluateOperatingModeTransition,
  redactSensitiveText,
} from '@crm/policy';
import {
  callVerifyPortalClientWriteGrant,
  ScopedDbTransactionRunner,
  type PortalClientWriteGrantCheckResult,
  type ScopedDbContext,
} from '@crm/shared-kernel';
import { sql } from 'kysely';
import {
  conflictError,
  DI_TOKENS,
  forbiddenError,
  nonDisclosureNotFound,
  unprocessableError,
  type SecurityAlertSink,
  type SessionRevokerPort,
} from '../../../common/index.js';
import {
  buildSixLayerScopePredicateAst,
  LEGAL_ENTITY_ENFORCED_RESOURCES,
  PAYROLL_SENSITIVE_RESOURCES,
  resolveEntityScopeMetadata,
  SEC06_BUSINESS_AND_PAYROLL_RESOURCES,
} from './entity-scope-metadata.js';

export type WebhookBootstrapResolverFn = (
  input: ResolveConnectionScopeByWebhookEndpointInput,
) => Promise<ResolveConnectionScopeByWebhookEndpointOutput | null>;

const LEGAL_HOLD_READ_CATEGORIES = new Set(['FINANCE', 'PRIVACY', 'LEGAL_AUDITOR']);

const SENSITIVE_BOPLA_FIELDS = [
  'salary_base',
  'net_salary',
  'bank_account_no',
  'standard_cost_rate',
  'margin_percent',
  'cccd_number',
];

@Injectable()
export class M14AccessService implements C14PrincipalAccessDecisionPort, OnModuleInit {
  private c23Port: C23PlatformGovernanceOutboxPort | undefined;
  private c19Port: C19DurableIngestOutboxPort | undefined;
  private alertSink: SecurityAlertSink | undefined;
  private sessionRevoker: SessionRevokerPort | undefined;

  constructor(
    @Inject(DI_TOKENS.SCOPED_DB_RUNNER)
    private readonly dbRunner: ScopedDbTransactionRunner,
    @Inject(DI_TOKENS.WEBHOOK_BOOTSTRAP_RESOLVER)
    private readonly webhookBootstrapResolver: WebhookBootstrapResolverFn,
    @Inject(ModuleRef)
    private readonly moduleRef: ModuleRef,
  ) {}

  public onModuleInit(): void {
    this.c23Port = this.resolveOptional<C23PlatformGovernanceOutboxPort>(DI_TOKENS.C23_PORT);
    this.c19Port = this.resolveOptional<C19DurableIngestOutboxPort>(DI_TOKENS.C19_PORT);
    this.alertSink = this.resolveOptional<SecurityAlertSink>(DI_TOKENS.SECURITY_ALERT_SINK);
    this.sessionRevoker = this.resolveOptional<SessionRevokerPort>(DI_TOKENS.SESSION_REVOKER);
  }

  private resolveOptional<T>(token: symbol): T | undefined {
    try {
      return this.moduleRef.get<T>(token, { strict: false });
    } catch {
      return undefined;
    }
  }

  private buildSystemCtx(
    tenantId: string,
    workspaceId: string | null,
    principalId: string,
    correlationId: string,
    workspaceType: 'AGENCY' | 'CLIENT' | 'SYSTEM' = 'SYSTEM',
    actingMode: 'DIRECT' | 'DELEGATED' | 'BREAK_GLASS' | 'SYSTEM_WORKER' = 'SYSTEM_WORKER',
    permissionVersion: number = 1,
  ): ScopedDbContext {
    return {
      tenantId,
      workspaceId,
      workspaceType,
      principalId,
      permissionVersion,
      actingMode,
      correlationId,
    };
  }

  public async bindDbTransactionContext(
    input: BindDbTransactionContextInput,
  ): Promise<BindDbTransactionContextOutput> {
    const parsed = BindDbTransactionContextInputSchema.parse(input);
    return this.dbRunner.validateAndBuildGucs({
      tenantId: parsed.tenant_id,
      workspaceId: parsed.workspace_id,
      workspaceType: parsed.workspace_type,
      principalId: parsed.principal_id,
      permissionVersion: parsed.permission_version,
      actingMode: parsed.acting_mode,
      correlationId: parsed.correlation_id,
    });
  }

  public async resolveConnectionScopeByWebhookEndpoint(
    input: ResolveConnectionScopeByWebhookEndpointInput,
  ): Promise<ResolveConnectionScopeByWebhookEndpointOutput> {
    const parsed = ResolveConnectionScopeByWebhookEndpointInputSchema.parse(input);
    const resolved = await this.webhookBootstrapResolver(parsed);
    if (!resolved) {
      throw nonDisclosureNotFound(parsed.correlation_id, 'RESOURCE_NOT_FOUND_OR_DENIED');
    }
    return resolved;
  }

  public async verifyPortalClientWriteGrant(params: {
    ctx: ScopedDbContext;
    contractGrantId: string;
    requiredRelation: string;
  }): Promise<PortalClientWriteGrantCheckResult> {
    return callVerifyPortalClientWriteGrant(
      this.dbRunner,
      params.ctx,
      params.contractGrantId,
      params.requiredRelation,
    );
  }

  /**
   * 7-Step Deterministic Fail-Closed Deny-Wins Access Evaluator (`C14 §2.2`, `ADR-002`, `ADR-003`).
   */
  public async evaluateAccessDecision(
    input: EvaluateAccessDecisionInput,
  ): Promise<AccessDecisionOutput> {
    const parsed = EvaluateAccessDecisionInputSchema.parse(input);
    const ctx = this.buildSystemCtx(
      parsed.tenant_id,
      parsed.workspace_id,
      parsed.principal_id,
      parsed.correlation_id,
      parsed.workspace_type,
      'DIRECT',
      parsed.expected_permission_version ?? 1,
    );

    const decision = await this.dbRunner.run(ctx, async ({ db }) => {
      const now = new Date();

      // Step 1: Verify Principal & Membership status
      const principalRow = await db
        .selectFrom('principals')
        .select(['id', 'principal_type', 'status'])
        .where('tenant_id', '=', parsed.tenant_id)
        .where('id', '=', parsed.principal_id)
        .where('principal_type', '=', parsed.principal_type)
        .executeTakeFirst();

      if (!principalRow || principalRow.status !== 'ACTIVE') {
        return this.deny(
          401,
          'AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED',
          1,
          'DIRECT',
          'M14.Principals:inactive_or_missing',
        );
      }

      if (parsed.principal_type === 'USER') {
        const userRow = await db
          .selectFrom('users')
          .select(['id', 'status'])
          .where('tenant_id', '=', parsed.tenant_id)
          .where('id', '=', parsed.principal_id)
          .executeTakeFirst();
        if (!userRow || userRow.status !== 'ACTIVE') {
          return this.deny(
            401,
            'AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED',
            1,
            'DIRECT',
            'M14.Users:status_not_active',
          );
        }
      } else if (parsed.principal_type === 'SERVICE_PRINCIPAL') {
        const spRow = await db
          .selectFrom('service_principals')
          .select(['id', 'key_status'])
          .where('tenant_id', '=', parsed.tenant_id)
          .where('id', '=', parsed.principal_id)
          .executeTakeFirst();
        if (!spRow || spRow.key_status !== 'ACTIVE') {
          return this.deny(
            401,
            'AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED',
            1,
            'DIRECT',
            'M14.Service_Principals:key_not_active',
          );
        }
      } else if (parsed.principal_type === 'PORTAL_CLIENT') {
        if (parsed.workspace_type !== 'CLIENT') {
          return this.deny(
            404,
            'AUTH_CROSS_WORKSPACE_BLOCKED',
            1,
            'DIRECT',
            'M14.Portal_Clients:non_client_workspace',
          );
        }
        const pcRow = await db
          .selectFrom('portal_clients')
          .select(['id', 'portal_grant_status', 'revoked_at'])
          .where('tenant_id', '=', parsed.tenant_id)
          .where('workspace_id', '=', parsed.workspace_id)
          .where('id', '=', parsed.principal_id)
          .executeTakeFirst();
        if (!pcRow || pcRow.portal_grant_status !== 'ACTIVE' || pcRow.revoked_at !== null) {
          return this.deny(
            401,
            'AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED',
            1,
            'DIRECT',
            'M14.Portal_Clients:grant_inactive',
          );
        }
      }

      // Step 2: Check Principal_Permission_Versions on Primary DB + DR Rollback Guard (ADR-003)
      const ppvRow = await db
        .selectFrom('principal_permission_versions')
        .select(['permission_version', 'acl_epoch'])
        .where('tenant_id', '=', parsed.tenant_id)
        .where('principal_type', '=', parsed.principal_type)
        .where('principal_id', '=', parsed.principal_id)
        .executeTakeFirst();

      const dbVersion = ppvRow ? Number(ppvRow.permission_version) : 1;

      if (
        parsed.expected_permission_version !== null &&
        parsed.expected_permission_version > dbVersion
      ) {
        // ADR-003: client_version > db_version -> IMMEDIATE 401 Fail-Closed (DR Rollback Detection)
        return this.deny(
          401,
          'AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED',
          dbVersion,
          'DIRECT',
          'ADR-003:BLOCK_DR_ROLLBACK_401',
        );
      }

      if (
        parsed.execution_mode === 'GUARDED_EXECUTION' &&
        parsed.expected_permission_version !== null &&
        parsed.expected_permission_version !== dbVersion
      ) {
        if (parsed.action === 'DOWNLOAD_FILE') {
          return this.deny(
            403,
            'AUTH_PERMISSION_VERSION_STALE_DOWNLOAD',
            dbVersion,
            'DIRECT',
            'ADR-003:GUARDED_DOWNLOAD_STALE_VERSION',
          );
        }
        return this.deny(
          409,
          'AUTH_PERMISSION_VERSION_STALE',
          dbVersion,
          'DIRECT',
          'ADR-003:GUARDED_EXECUTION_STALE_VERSION',
        );
      }

      // Step 3: Workspace Isolation, Bridge & Legal Entity checks
      const targetWsId = parsed.context_flags.target_workspace_id;
      if (targetWsId !== null && targetWsId !== parsed.workspace_id) {
        const activeBridge = await db
          .selectFrom('contract_workspace_grants')
          .select(['id', 'allowed_relations'])
          .where('tenant_id', '=', parsed.tenant_id)
          .where('revoked_at', 'is', null)
          .where((eb) =>
            eb.or([
              eb.and([
                eb('agency_workspace_id', '=', parsed.workspace_id),
                eb('client_workspace_id', '=', targetWsId),
              ]),
              eb.and([
                eb('client_workspace_id', '=', parsed.workspace_id),
                eb('agency_workspace_id', '=', targetWsId),
              ]),
            ]),
          )
          .executeTakeFirst();

        if (!activeBridge) {
          return this.deny(
            404,
            'AUTH_CROSS_WORKSPACE_BLOCKED',
            dbVersion,
            'DIRECT',
            'ADR-002:cross_workspace_no_bridge',
          );
        }
      }

      // PORTAL_CLIENT strictly blocked (404 Non-Disclosure) from Agency governance / HRM / AI
      if (parsed.principal_type === 'PORTAL_CLIENT') {
        const forbiddenForPortal =
          PAYROLL_SENSITIVE_RESOURCES.has(parsed.resource_type) ||
          parsed.resource_type.startsWith('AI_') ||
          parsed.resource_type === 'AUDIT_LOG' ||
          parsed.resource_type === 'POLICY_VERSION' ||
          parsed.resource_type === 'FEATURE_FLAG_CONFIG' ||
          parsed.resource_type === 'BREAK_GLASS_REQUEST' ||
          parsed.resource_type === 'PRIVACY_REQUEST' ||
          parsed.resource_type === 'LEGAL_HOLD' ||
          parsed.resource_type === 'TENANT';
        if (forbiddenForPortal) {
          return this.deny(
            404,
            'AUTH_CROSS_WORKSPACE_BLOCKED',
            dbVersion,
            'DIRECT',
            'ADR-002:portal_client_non_disclosure',
          );
        }
      }

      // Load active Role Bindings joined with Roles for current workspace (runtime window checked!)
      const activeRoleBindings = await db
        .selectFrom('role_bindings as rb')
        .innerJoin('roles as r', (join) =>
          join.onRef('r.tenant_id', '=', 'rb.tenant_id').onRef('r.id', '=', 'rb.role_id'),
        )
        .select([
          'rb.id as binding_id',
          'rb.effect',
          'rb.branch_id',
          'rb.legal_entity_id',
          'r.code as role_code',
          'r.role_category',
          'r.default_data_scope',
          'r.permissions_matrix',
        ])
        .where('rb.tenant_id', '=', parsed.tenant_id)
        .where('rb.workspace_id', '=', parsed.workspace_id)
        .where('rb.principal_id', '=', parsed.principal_id)
        .where('rb.revoked_at', 'is', null)
        .where('rb.valid_from', '<=', now)
        .where((eb) => eb.or([eb('rb.valid_until', 'is', null), eb('rb.valid_until', '>=', now)]))
        .execute();

      const roleCategories = new Set(activeRoleBindings.filter((r) => r.effect === 'ALLOW').map((r) => r.role_category));
      const hasLegalHoldReadRole = [...roleCategories].some((cat) =>
        LEGAL_HOLD_READ_CATEGORIES.has(cat),
      );
      const isTechAdminOnly =
        roleCategories.size > 0 &&
        roleCategories.has('TECH_ADMIN') &&
        roleCategories.size === 1;

      // Legal Entity check if explicitly bound on role
      if (
        parsed.context_flags.target_legal_entity_id !== null &&
        LEGAL_ENTITY_ENFORCED_RESOURCES.has(parsed.resource_type)
      ) {
        const boundLes = activeRoleBindings
          .filter((b) => b.effect === 'ALLOW' && b.legal_entity_id !== null)
          .map((b) => b.legal_entity_id);
        if (
          boundLes.length > 0 &&
          !boundLes.includes(parsed.context_flags.target_legal_entity_id)
        ) {
          return this.deny(
            403,
            'AUTH_LEGAL_ENTITY_MISMATCH',
            dbVersion,
            'DIRECT',
            'ADR-002:legal_entity_mismatch',
          );
        }
      }

      // Step 4: PERSONAL scope & Multi-Legal-Hold guard (ADR-002 & ADR-007)
      if (parsed.context_flags.target_visibility_scope === 'PERSONAL') {
        const isOwner = parsed.context_flags.target_owner_id === parsed.principal_id;
        if (!isOwner) {
          const explicitPersonalGrant = parsed.resource_id
            ? await db
                .selectFrom('entity_team_grants')
                .select(['id'])
                .where('tenant_id', '=', parsed.tenant_id)
                .where('workspace_id', '=', parsed.workspace_id)
                .where('resource_type', '=', parsed.resource_type)
                .where('resource_id', '=', parsed.resource_id)
                .where('grantee_principal_id', '=', parsed.principal_id)
                .where('effect', '=', 'ALLOW')
                .where('status', '=', 'ACTIVE')
                .where('revoked_at', 'is', null)
                .executeTakeFirst()
            : undefined;
          if (!explicitPersonalGrant) {
            return this.deny(
              403,
              'AUTH_PERSONAL_SCOPE_DENIED',
              dbVersion,
              'DIRECT',
              'W-O04:personal_scope_protected',
            );
          }
        }
      }

      // Legal Hold check (both from context_flags AND M14.Legal_Hold_Scope_Registry)
      let hasActiveLegalHold =
        parsed.context_flags.target_active_legal_hold_ids.length > 0 ||
        parsed.context_flags.target_legal_hold_status === 'RESTRICTED_LEGAL_HOLD';

      if (!hasActiveLegalHold && parsed.resource_id && parsed.workspace_type !== 'CLIENT') {
        const holdReg = await db
          .selectFrom('legal_hold_scope_registry')
          .select(['id'])
          .where('tenant_id', '=', parsed.tenant_id)
          .where('target_scope_type', '=', parsed.resource_type)
          .where('target_id', '=', parsed.resource_id)
          .where('hold_status', '=', 'ACTIVE')
          .executeTakeFirst();
        if (holdReg) {
          hasActiveLegalHold = true;
        }
      }

      if (hasActiveLegalHold) {
        const allowedHoldAction = parsed.action === 'READ' || parsed.action === 'VIEW_AUDIT';
        if (!hasLegalHoldReadRole || !allowedHoldAction) {
          return this.deny(
            403,
            'AUTH_LEGAL_HOLD_RESTRICTED',
            dbVersion,
            'DIRECT',
            'ADR-007:RESTRICTED_LEGAL_HOLD',
          );
        }
      }

      // Step 5: Explicit DENY (Deny-Wins) & Maker != Checker
      const hasRoleDeny = activeRoleBindings.some((b) => {
        if (b.effect !== 'DENY') return false;
        const matrix = (b.permissions_matrix ?? {}) as Record<string, { actions?: string[] }>;
        const wildcard = matrix['*']?.actions ?? [];
        const specific = matrix[parsed.resource_type]?.actions ?? [];
        return wildcard.includes(parsed.action) || specific.includes(parsed.action);
      });
      if (hasRoleDeny) {
        return this.deny(
          403,
          'AUTH_DENY_POLICY_ACTIVE',
          dbVersion,
          'DIRECT',
          'M14.Role_Bindings:explicit_deny',
        );
      }

      if (parsed.resource_id) {
        const entityDeny = await db
          .selectFrom('entity_team_grants')
          .select(['id'])
          .where('tenant_id', '=', parsed.tenant_id)
          .where('workspace_id', '=', parsed.workspace_id)
          .where('resource_type', '=', parsed.resource_type)
          .where('resource_id', '=', parsed.resource_id)
          .where('grantee_principal_id', '=', parsed.principal_id)
          .where('effect', '=', 'DENY')
          .where('status', '=', 'ACTIVE')
          .where('revoked_at', 'is', null)
          .executeTakeFirst();
        if (entityDeny) {
          return this.deny(
            403,
            'AUTH_DENY_POLICY_ACTIVE',
            dbVersion,
            'DIRECT',
            'M14.Entity_Team_Grants:explicit_deny',
          );
        }
      }

      if (parsed.action === 'APPROVE' && parsed.context_flags.maker_id) {
        const tenantRow =
          parsed.workspace_type !== 'CLIENT'
            ? await db
                .selectFrom('tenants')
                .select(['operating_mode'])
                .where('id', '=', parsed.tenant_id)
                .executeTakeFirst()
            : undefined;
        const mode = (tenantRow?.operating_mode as 'SOLO_PILOT' | 'TEAM' | undefined) ?? 'TEAM';
        const sod = evaluateMakerCheckerGuard({
          operatingMode: mode,
          makerId: parsed.context_flags.maker_id,
          approverId: parsed.principal_id,
          delegatedFromId: parsed.context_flags.delegated_from_id,
        });
        if (!sod.allowed) {
          return this.deny(
            403,
            'AUTH_SELF_APPROVAL_BLOCKED',
            dbVersion,
            'DIRECT',
            'INV-22:SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE',
          );
        }
      }

      // Check active Break-Glass grant first (so TECH_ADMIN with valid Break-Glass can access scoped resource)
      const activeBreakGlass = await db
        .selectFrom('break_glass_grants')
        .selectAll()
        .where('tenant_id', '=', parsed.tenant_id)
        .where('workspace_id', '=', parsed.workspace_id)
        .where('user_id', '=', parsed.principal_id)
        .where('status', '=', 'ACTIVE')
        .where('revoked_at', 'is', null)
        .where('ttl_expires_at', '>', now)
        .execute();

      const matchedBreakGlass = activeBreakGlass.find((bg) => {
        const types = (bg.scope_resource_types ?? []) as string[];
        const actions = (bg.allowed_actions ?? []) as string[];
        const specificIds = (bg.specific_resource_ids ?? null) as string[] | null;
        if (!types.includes(parsed.resource_type) && !types.includes('*')) return false;
        if (!actions.includes(parsed.action)) return false;
        if (bg.branch_id && parsed.context_flags.target_branch_id && bg.branch_id !== parsed.context_flags.target_branch_id) {
          return false;
        }
        if (specificIds && specificIds.length > 0 && parsed.resource_id && !specificIds.includes(parsed.resource_id)) {
          return false;
        }
        if (
          PAYROLL_SENSITIVE_RESOURCES.has(parsed.resource_type) &&
          !bg.hr_payroll_explicitly_approved
        ) {
          return false;
        }
        return true;
      });

      if (matchedBreakGlass) {
        return {
          decision: 'ALLOW' as const,
          http_status_recommendation: 200 as const,
          internal_reason_code: 'ALLOW_BREAK_GLASS' as const,
          effective_permission_version: dbVersion,
          acting_mode: 'BREAK_GLASS' as const,
          field_policy: this.computeFieldPolicy(
            parsed.requested_fields,
            roleCategories,
            matchedBreakGlass.hr_payroll_explicitly_approved,
          ),
          audit_context: {
            delegated_from_id: null,
            break_glass_grant_id: matchedBreakGlass.id,
            matched_policy_source: `Break_Glass_Grants:${matchedBreakGlass.id}`,
          },
        };
      }

      // SEC06: TECH_ADMIN without active Break-Glass is strictly forbidden from business/payroll resources
      if (isTechAdminOnly && SEC06_BUSINESS_AND_PAYROLL_RESOURCES.has(parsed.resource_type)) {
        return this.deny(
          403,
          'AUTH_RBAC_FORBIDDEN',
          dbVersion,
          'DIRECT',
          'SEC06:TECH_ADMIN_BUSINESS_DATA_BLOCKED',
        );
      }

      // Step 6: Positive ALLOW (Direct Role / Entity Grant / Delegation)
      const matchingAllowRole = activeRoleBindings.find((b) => {
        if (b.effect !== 'ALLOW') return false;
        const matrix = (b.permissions_matrix ?? {}) as Record<string, { actions?: string[] }>;
        const wildcard = matrix['*']?.actions ?? [];
        const specific = matrix[parsed.resource_type]?.actions ?? [];
        const actionAllowed = wildcard.includes(parsed.action) || specific.includes(parsed.action);
        if (!actionAllowed) return false;

        // ABAC scope check
        if (b.default_data_scope === 'WORKSPACE') return true;
        if (b.default_data_scope === 'BRANCH') {
          if (b.branch_id && parsed.context_flags.target_branch_id) {
            return b.branch_id === parsed.context_flags.target_branch_id;
          }
          return true;
        }
        if (b.default_data_scope === 'OWN_ONLY') {
          return (
            parsed.context_flags.target_owner_id === null ||
            parsed.context_flags.target_owner_id === parsed.principal_id ||
            parsed.resource_id === null
          );
        }
        return true;
      });

      if (matchingAllowRole) {
        return {
          decision: 'ALLOW' as const,
          http_status_recommendation: 200 as const,
          internal_reason_code: 'ALLOW_DIRECT_ROLE' as const,
          effective_permission_version: dbVersion,
          acting_mode: 'DIRECT' as const,
          field_policy: this.computeFieldPolicy(parsed.requested_fields, roleCategories, false),
          audit_context: {
            delegated_from_id: null,
            break_glass_grant_id: null,
            matched_policy_source: `Role_Bindings:${matchingAllowRole.role_code}`,
          },
        };
      }

      // Check active Entity_Team_Grants (ALLOW)
      if (parsed.resource_id) {
        const entityAllow = await db
          .selectFrom('entity_team_grants')
          .select(['id', 'allowed_actions'])
          .where('tenant_id', '=', parsed.tenant_id)
          .where('workspace_id', '=', parsed.workspace_id)
          .where('resource_type', '=', parsed.resource_type)
          .where('resource_id', '=', parsed.resource_id)
          .where('grantee_principal_id', '=', parsed.principal_id)
          .where('effect', '=', 'ALLOW')
          .where('status', '=', 'ACTIVE')
          .where('revoked_at', 'is', null)
          .executeTakeFirst();

        if (entityAllow) {
          const actions = (entityAllow.allowed_actions ?? []) as string[];
          if (actions.includes(parsed.action)) {
            return {
              decision: 'ALLOW' as const,
              http_status_recommendation: 200 as const,
              internal_reason_code: 'ALLOW_ENTITY_GRANT' as const,
              effective_permission_version: dbVersion,
              acting_mode: 'DIRECT' as const,
              field_policy: this.computeFieldPolicy(parsed.requested_fields, roleCategories, false),
              audit_context: {
                delegated_from_id: null,
                break_glass_grant_id: null,
                matched_policy_source: `Entity_Team_Grants:${entityAllow.id}`,
              },
            };
          }
        }
      }

      // Check active Delegations
      const activeDelegations = await db
        .selectFrom('delegations')
        .selectAll()
        .where('tenant_id', '=', parsed.tenant_id)
        .where('workspace_id', '=', parsed.workspace_id)
        .where('delegatee_id', '=', parsed.principal_id)
        .where('status', '=', 'ACTIVE')
        .where('revoked_at', 'is', null)
        .where('valid_from', '<=', now)
        .where('valid_until', '>=', now)
        .execute();

      const matchedDelegation = activeDelegations.find((d) => {
        const types = (d.scope_resource_types ?? []) as string[];
        const actions = (d.allowed_actions ?? []) as string[];
        const specificIds = (d.specific_resource_ids ?? null) as string[] | null;
        if (!types.includes(parsed.resource_type) && !types.includes('*')) return false;
        if (!actions.includes(parsed.action)) return false;
        if (d.branch_id && parsed.context_flags.target_branch_id && d.branch_id !== parsed.context_flags.target_branch_id) {
          return false;
        }
        if (specificIds && specificIds.length > 0 && parsed.resource_id && !specificIds.includes(parsed.resource_id)) {
          return false;
        }
        return true;
      });

      if (matchedDelegation) {
        return {
          decision: 'ALLOW' as const,
          http_status_recommendation: 200 as const,
          internal_reason_code: 'ALLOW_DELEGATED' as const,
          effective_permission_version: dbVersion,
          acting_mode: 'DELEGATED' as const,
          field_policy: this.computeFieldPolicy(parsed.requested_fields, roleCategories, false),
          audit_context: {
            delegated_from_id: matchedDelegation.delegator_id,
            break_glass_grant_id: null,
            matched_policy_source: `Delegations:${matchedDelegation.id}`,
          },
        };
      }

      // Non-Disclosure 404 (SL00-T01): if user has an ALLOW role for this resource/action
      // but failed ABAC scope (e.g., another branch/owner) on a specific resource_id, hide existence with 404!
      const hasActionRoleButOutOfScope =
        parsed.resource_id !== null &&
        activeRoleBindings.some((b) => {
          if (b.effect !== 'ALLOW') return false;
          const matrix = (b.permissions_matrix ?? {}) as Record<string, { actions?: string[] }>;
          const wildcard = matrix['*']?.actions ?? [];
          const specific = matrix[parsed.resource_type]?.actions ?? [];
          return wildcard.includes(parsed.action) || specific.includes(parsed.action);
        });

      if (hasActionRoleButOutOfScope) {
        return this.deny(
          404,
          'AUTH_RBAC_FORBIDDEN',
          dbVersion,
          'DIRECT',
          'M14:abac_non_disclosure_404',
        );
      }

      return this.deny(
        403,
        'AUTH_RBAC_FORBIDDEN',
        dbVersion,
        'DIRECT',
        'M14:default_fail_closed_deny',
      );
    });

    // Fire hard Security Anomaly Alert on SEC06 TECH_ADMIN attempt or DR Rollback 401
    if (
      this.alertSink &&
      (decision.audit_context.matched_policy_source === 'SEC06:TECH_ADMIN_BUSINESS_DATA_BLOCKED' ||
        decision.audit_context.matched_policy_source === 'ADR-003:BLOCK_DR_ROLLBACK_401' ||
        decision.internal_reason_code === 'AUTH_SELF_APPROVAL_BLOCKED')
    ) {
      await this.alertSink
        .raiseHardAlert({
          tenantId: parsed.tenant_id,
          workspaceId: parsed.workspace_id,
          actorId: parsed.principal_id,
          alertCode: decision.audit_context.matched_policy_source,
          severity: 'HIGH',
          sourceModule: 'M14',
          evidenceSummary: {
            resource_type: parsed.resource_type,
            action: parsed.action,
            reason: decision.internal_reason_code,
          },
          dedupBucketKey: `m14:${parsed.tenant_id}:${parsed.principal_id}:${decision.internal_reason_code}`,
          correlationId: parsed.correlation_id,
        })
        .catch(() => {});
    }

    return decision;
  }

  private computeFieldPolicy(
    requestedFields: readonly string[],
    roleCategories: Set<string>,
    hasPayrollBreakGlass: boolean,
  ): AccessDecisionOutput['field_policy'] {
    const canReadFinancial =
      roleCategories.has('EXEC') || roleCategories.has('FINANCE') || hasPayrollBreakGlass;
    const isTechAdminOnly = roleCategories.has('TECH_ADMIN') && roleCategories.size === 1;

    const forbiddenFields = new Set<string>();
    const maskedFields = new Set<string>();
    const allowedFields: string[] = [];

    for (const sf of SENSITIVE_BOPLA_FIELDS) {
      if (isTechAdminOnly || !canReadFinancial) {
        forbiddenFields.add(sf);
      }
    }

    for (const f of requestedFields) {
      if (forbiddenFields.has(f)) {
        continue;
      }
      if (isTechAdminOnly && (f.includes('phone') || f.includes('email'))) {
        maskedFields.add(f);
        continue;
      }
      allowedFields.push(f);
    }

    return {
      allowed_fields: allowedFields,
      masked_fields: [...maskedFields],
      forbidden_fields: [...forbiddenFields],
    };
  }

  private deny(
    httpStatus: 401 | 403 | 404 | 409,
    reasonCode: AccessDecisionOutput['internal_reason_code'],
    effectivePermissionVersion: number,
    actingMode: AccessDecisionOutput['acting_mode'],
    matchedPolicySource: string,
  ): AccessDecisionOutput {
    return {
      decision: 'DENY',
      http_status_recommendation: httpStatus,
      internal_reason_code: reasonCode,
      effective_permission_version: effectivePermissionVersion,
      acting_mode: actingMode,
      field_policy: {
        allowed_fields: [],
        masked_fields: [],
        forbidden_fields: [...SENSITIVE_BOPLA_FIELDS],
      },
      audit_context: {
        delegated_from_id: null,
        break_glass_grant_id: null,
        matched_policy_source: matchedPolicySource,
      },
    };
  }

  /**
   * Entity-Mapped 6-Layer SQL Scope Compiler (`ADR-002 §3`, `C14 §2.3`).
   */
  public async compileScopeFilter(
    input: CompileScopeFilterInput,
  ): Promise<CompiledScopeFilterOutput> {
    const parsed = CompileScopeFilterInputSchema.parse(input);
    const meta = resolveEntityScopeMetadata(parsed.resource_type);
    const predicateAst = buildSixLayerScopePredicateAst(meta);

    const ctx = this.buildSystemCtx(
      parsed.tenant_id,
      parsed.workspace_id,
      parsed.principal_id,
      parsed.correlation_id,
      parsed.workspace_type,
      'DIRECT',
      parsed.expected_permission_version ?? 1,
    );

    return this.dbRunner.run(ctx, async ({ db }) => {
      const now = new Date();
      const ppv = await db
        .selectFrom('principal_permission_versions')
        .select(['permission_version', 'acl_epoch'])
        .where('tenant_id', '=', parsed.tenant_id)
        .where('principal_type', '=', parsed.principal_type)
        .where('principal_id', '=', parsed.principal_id)
        .executeTakeFirst();

      const effectiveVersion = ppv ? Number(ppv.permission_version) : 1;
      const aclEpoch = ppv ? Number(ppv.acl_epoch) : 1;

      const roleBindings = await db
        .selectFrom('role_bindings as rb')
        .innerJoin('roles as r', (join) =>
          join.onRef('r.tenant_id', '=', 'rb.tenant_id').onRef('r.id', '=', 'rb.role_id'),
        )
        .select([
          'rb.effect',
          'rb.branch_id',
          'rb.legal_entity_id',
          'r.role_category',
          'r.default_data_scope',
          'r.permissions_matrix',
        ])
        .where('rb.tenant_id', '=', parsed.tenant_id)
        .where('rb.workspace_id', '=', parsed.workspace_id)
        .where('rb.principal_id', '=', parsed.principal_id)
        .where('rb.revoked_at', 'is', null)
        .where('rb.valid_from', '<=', now)
        .where((eb) => eb.or([eb('rb.valid_until', 'is', null), eb('rb.valid_until', '>=', now)]))
        .execute();

      const allowBindings = roleBindings.filter((b) => b.effect === 'ALLOW');
      const hasRoleDeny = roleBindings.some((b) => b.effect === 'DENY');

      let scopeMode: CompiledScopeFilterOutput['scope_mode'] = 'NONE';
      if (allowBindings.some((b) => b.default_data_scope === 'WORKSPACE')) {
        scopeMode = 'ALL_WORKSPACE_BY_ROLE';
      } else if (allowBindings.some((b) => b.default_data_scope === 'BRANCH')) {
        scopeMode = 'BRANCH_SCOPED_BY_ROLE';
      } else if (allowBindings.length > 0) {
        scopeMode = 'OWN_AND_GRANTS_ONLY';
      }

      const allowedBranchIds = [
        ...new Set(
          allowBindings
            .map((b) => b.branch_id)
            .filter((id): id is string => id !== null),
        ),
      ];
      const enforcedLeIds = [
        ...new Set(
          allowBindings
            .map((b) => b.legal_entity_id)
            .filter((id): id is string => id !== null),
        ),
      ];
      const hasLegalHoldReadRole = allowBindings.some((b) =>
        LEGAL_HOLD_READ_CATEGORIES.has(b.role_category),
      );

      const entityGrants = await db
        .selectFrom('entity_team_grants')
        .select(['resource_id', 'effect'])
        .where('tenant_id', '=', parsed.tenant_id)
        .where('workspace_id', '=', parsed.workspace_id)
        .where('resource_type', '=', parsed.resource_type)
        .where('grantee_principal_id', '=', parsed.principal_id)
        .where('status', '=', 'ACTIVE')
        .where('revoked_at', 'is', null)
        .execute();

      const delegations = await db
        .selectFrom('delegations')
        .selectAll()
        .where('tenant_id', '=', parsed.tenant_id)
        .where('workspace_id', '=', parsed.workspace_id)
        .where('delegatee_id', '=', parsed.principal_id)
        .where('status', '=', 'ACTIVE')
        .where('revoked_at', 'is', null)
        .where('valid_from', '<=', now)
        .where('valid_until', '>=', now)
        .execute();

      const breakGlassRows = await db
        .selectFrom('break_glass_grants')
        .selectAll()
        .where('tenant_id', '=', parsed.tenant_id)
        .where('workspace_id', '=', parsed.workspace_id)
        .where('user_id', '=', parsed.principal_id)
        .where('status', '=', 'ACTIVE')
        .where('revoked_at', 'is', null)
        .where('ttl_expires_at', '>', now)
        .execute();

      const hasAnyAccess =
        !hasRoleDeny &&
        (scopeMode !== 'NONE' ||
          entityGrants.some((g) => g.effect === 'ALLOW') ||
          delegations.length > 0 ||
          breakGlassRows.length > 0);

      return {
        effective_permission_version: effectiveVersion,
        acl_epoch: aclEpoch,
        has_any_access: hasAnyAccess,
        scope_mode: scopeMode,
        entity_scope_metadata: meta,
        enforced_visibility_guard: meta.visibility_col !== null,
        enforced_legal_hold_guard: true,
        predicate_ast: predicateAst,
        bind_params: {
          tenant_id: parsed.tenant_id,
          workspace_id: parsed.workspace_id,
          workspace_type: parsed.workspace_type,
          principal_id: parsed.principal_id,
          resource_type: parsed.resource_type,
          requested_relation_or_action: parsed.requested_relation_or_action,
          scope_mode: scopeMode,
          allow_unbranched_records: meta.allow_unbranched_records,
          allow_tenant_wide_scope: meta.allow_tenant_wide_scope,
          is_catalog_entity: meta.is_catalog_entity,
          verified_bridge_keys: [],
          verified_bridge_allowed_relations: [],
          enforced_legal_entity_ids: enforcedLeIds.length > 0 ? enforcedLeIds : null,
          allowed_branch_ids: allowedBranchIds,
          active_delegations: delegations.map((d) => ({
            delegator_id: d.delegator_id,
            branch_id: d.branch_id,
            specific_resource_ids: ((d.specific_resource_ids ?? []) as string[]),
            allowed_actions: ((d.allowed_actions ?? []) as string[]),
          })),
          active_break_glass_scopes: breakGlassRows.map((bg) => ({
            break_glass_grant_id: bg.id,
            workspace_ids: [bg.workspace_id],
            branch_id: bg.branch_id,
            scope_resource_types: ((bg.scope_resource_types ?? []) as string[]),
            specific_resource_ids: ((bg.specific_resource_ids ?? []) as string[]),
            allowed_actions: ((bg.allowed_actions ?? []) as string[]),
            hr_payroll_explicitly_approved: bg.hr_payroll_explicitly_approved,
          })),
          granted_account_ids: [],
          explicit_allow_entity_ids: entityGrants
            .filter((g) => g.effect === 'ALLOW')
            .map((g) => g.resource_id),
          explicit_personal_share_grant_ids: [],
          has_matching_role_deny_in_scope: hasRoleDeny,
          explicit_deny_entity_grant_ids: entityGrants
            .filter((g) => g.effect === 'DENY')
            .map((g) => g.resource_id),
          explicit_deny_account_ids: [],
          include_legal_hold_records: parsed.include_legal_hold_records,
          principal_has_legal_hold_read_role: hasLegalHoldReadRole,
        },
        correlation_id: parsed.correlation_id,
      };
    });
  }

  public async applyBreakGlassGrant(
    input: ApplyBreakGlassGrantInput,
  ): Promise<BreakGlassGrantRuntimeOutput> {
    const parsed = ApplyBreakGlassGrantInputSchema.parse(input);
    const now = new Date();
    const ttlMinutes = Math.ceil((Date.parse(parsed.ttl_expires_at) - now.getTime()) / 60_000);
    const policy = evaluateBreakGlassPolicy({
      incidentTicketId: parsed.incident_ticket_id,
      ttlMinutes,
      scopeResourceTypes: parsed.scope_resource_types,
      hrPayrollExplicitlyApproved: parsed.hr_payroll_explicitly_approved,
      operatingMode: parsed.operating_mode,
      requestedBy: parsed.user_id,
      userId: parsed.user_id,
      approvedBy: parsed.approved_by,
    });
    if (!policy.allowed) {
      if (policy.httpStatus === 403) {
        throw forbiddenError(policy.errorCode ?? 'AUTH_RBAC_FORBIDDEN', policy.message, parsed.correlation_id);
      }
      throw unprocessableError(policy.errorCode ?? 'BREAK_GLASS_POLICY_VIOLATION', policy.message, {
        correlationId: parsed.correlation_id,
      });
    }

    const targetWorkspaceId = parsed.workspace_id ?? parsed.target_workspace_ids?.[0] ?? null;
    if (!targetWorkspaceId) {
      throw unprocessableError(
        'BREAK_GLASS_WORKSPACE_REQUIRED',
        'At least one target workspace_id is required for Break_Glass_Grants',
        { correlationId: parsed.correlation_id },
      );
    }

    const ctx = this.buildSystemCtx(
      parsed.tenant_id,
      targetWorkspaceId,
      parsed.approved_by,
      parsed.correlation_id,
      'AGENCY',
      'SYSTEM_WORKER',
      1,
    );

    return this.dbRunner.run(ctx, async ({ db }) => {
      const existing = await db
        .selectFrom('break_glass_grants')
        .selectAll()
        .where('tenant_id', '=', parsed.tenant_id)
        .where('workspace_id', '=', targetWorkspaceId)
        .where('break_glass_request_id', '=', parsed.break_glass_request_id)
        .executeTakeFirst();

      let grantId = existing?.id;
      if (!grantId) {
        const inserted = await db
          .insertInto('break_glass_grants')
          .values({
            tenant_id: parsed.tenant_id,
            workspace_id: targetWorkspaceId,
            branch_id: parsed.branch_id,
            break_glass_request_id: parsed.break_glass_request_id,
            user_id: parsed.user_id,
            principal_type: parsed.principal_type,
            approval_request_id: parsed.approval_request_id,
            incident_ticket_id: parsed.incident_ticket_id,
            scope_resource_types: JSON.stringify(parsed.scope_resource_types),
            specific_resource_ids: parsed.specific_resource_ids
              ? JSON.stringify(parsed.specific_resource_ids)
              : null,
            allowed_actions: JSON.stringify(parsed.allowed_actions),
            hr_payroll_explicitly_approved: parsed.hr_payroll_explicitly_approved,
            operating_mode: parsed.operating_mode,
            self_approved_in_pilot_mode: parsed.self_approved_in_pilot_mode,
            approved_by: parsed.approved_by,
            reason: redactSensitiveText(parsed.reason),
            status: 'ACTIVE',
            granted_at: now,
            ttl_expires_at: new Date(parsed.ttl_expires_at),
            created_by: parsed.approved_by,
            updated_by: parsed.approved_by,
          })
          .returning(['id'])
          .executeTakeFirstOrThrow();
        grantId = inserted.id;
      }

      const bumped = await this.bumpPermissionVersionInTx(db, {
        tenantId: parsed.tenant_id,
        principalType: parsed.principal_type,
        principalId: parsed.user_id,
        reason: 'BREAK_GLASS_GRANTED',
        actorId: parsed.approved_by,
      });

      if (this.c23Port) {
        await this.c23Port.publishInternalOutboxEvent({
          tenant_id: parsed.tenant_id,
          workspace_id: targetWorkspaceId,
          lane: 'REALTIME_CRITICAL',
          aggregate_type: 'PRINCIPAL',
          aggregate_id: parsed.user_id,
          aggregate_version: bumped.newVersion,
          event_type: 'M14.PermissionVersionBumped',
          envelope_schema_version: '1.1',
          contract_version: '1.0',
          payload_json: {
            principal_type: parsed.principal_type,
            principal_id: parsed.user_id,
            acl_epoch: bumped.aclEpoch,
            new_permission_version: bumped.newVersion,
            reason: 'BREAK_GLASS_GRANTED',
            revoked_grant_ids: [],
          },
          idempotency_key: `m14-bg-grant-${parsed.idempotency_key}`,
          correlation_id: parsed.correlation_id,
          causation_id: parsed.break_glass_request_id,
          available_at: null,
        });
      }

      return {
        break_glass_grant_id: grantId,
        status: 'ACTIVE',
        new_permission_version: bumped.newVersion,
        acl_epoch: bumped.aclEpoch,
        revocation_ledger_id: null,
        correlation_id: parsed.correlation_id,
      };
    });
  }

  public async revokeBreakGlassGrant(
    input: RevokeBreakGlassGrantInput,
  ): Promise<BreakGlassGrantRuntimeOutput> {
    const parsed = RevokeBreakGlassGrantInputSchema.parse(input);
    const ctx = this.buildSystemCtx(
      parsed.tenant_id,
      parsed.workspace_id,
      parsed.revoked_by,
      parsed.correlation_id,
      'AGENCY',
      'SYSTEM_WORKER',
      1,
    );

    return this.dbRunner.run(ctx, async ({ db }) => {
      const existing = await db
        .selectFrom('break_glass_grants')
        .selectAll()
        .where('tenant_id', '=', parsed.tenant_id)
        .where('break_glass_request_id', '=', parsed.break_glass_request_id)
        .executeTakeFirst();

      if (!existing) {
        throw nonDisclosureNotFound(parsed.correlation_id);
      }
      if (Number(existing.row_version) !== parsed.expected_version) {
        throw conflictError(
          'STALE_VERSION',
          `Break_Glass_Grant row_version mismatch (expected ${parsed.expected_version})`,
          parsed.correlation_id,
        );
      }

      const nextStatus = parsed.revoke_reason === 'TTL_EXPIRED' ? 'EXPIRED' : 'REVOKED';
      await db
        .updateTable('break_glass_grants')
        .set({
          status: nextStatus,
          revoked_at: new Date(),
          updated_at: new Date(),
          updated_by: parsed.revoked_by,
          row_version: sql`row_version + 1`,
        })
        .where('id', '=', existing.id)
        .execute();

      const bumped = await this.bumpPermissionVersionInTx(db, {
        tenantId: parsed.tenant_id,
        principalType: existing.principal_type as 'USER' | 'SERVICE_PRINCIPAL',
        principalId: existing.user_id,
        reason: parsed.revoke_reason === 'TTL_EXPIRED' ? 'BREAK_GLASS_EXPIRED' : 'BREAK_GLASS_REVOKED',
        actorId: parsed.revoked_by,
      });

      const srl = await db
        .insertInto('security_revocation_ledger')
        .values({
          tenant_id: parsed.tenant_id,
          workspace_id: existing.workspace_id,
          event_kind: 'BREAK_GLASS_REVOKED',
          principal_type: existing.principal_type,
          principal_id: existing.user_id,
          revoked_grant_id: existing.id,
          acl_epoch: String(bumped.aclEpoch),
          permission_version_at_event: String(bumped.newVersion),
          reason_redacted: `Break-Glass revoked: ${parsed.revoke_reason}`,
          created_by: parsed.revoked_by,
          correlation_id: parsed.correlation_id,
        })
        .returning(['id'])
        .executeTakeFirstOrThrow();

      if (this.c23Port) {
        await this.c23Port.publishInternalOutboxEvent({
          tenant_id: parsed.tenant_id,
          workspace_id: existing.workspace_id,
          lane: 'REALTIME_CRITICAL',
          aggregate_type: 'PRINCIPAL',
          aggregate_id: existing.user_id,
          aggregate_version: bumped.newVersion,
          event_type: 'M14.PermissionVersionBumped',
          envelope_schema_version: '1.1',
          contract_version: '1.0',
          payload_json: {
            principal_type: existing.principal_type,
            principal_id: existing.user_id,
            acl_epoch: bumped.aclEpoch,
            new_permission_version: bumped.newVersion,
            reason:
              parsed.revoke_reason === 'TTL_EXPIRED'
                ? 'BREAK_GLASS_EXPIRED'
                : 'BREAK_GLASS_REVOKED',
            revoked_grant_ids: [existing.id],
          },
          idempotency_key: `m14-bg-revoke-${parsed.idempotency_key}`,
          correlation_id: parsed.correlation_id,
          causation_id: parsed.break_glass_request_id,
          available_at: null,
        });
      }

      return {
        break_glass_grant_id: existing.id,
        status: nextStatus,
        new_permission_version: bumped.newVersion,
        acl_epoch: bumped.aclEpoch,
        revocation_ledger_id: srl.id,
        correlation_id: parsed.correlation_id,
      };
    });
  }

  /**
   * Bidirectional Tenant Operating Mode SSoT (`SOLO_PILOT <-> TEAM`, `GM-08`, `ADR-003`, `SL00-T06`).
   */
  public async setTenantOperatingMode(
    input: SetTenantOperatingModeInput,
  ): Promise<SetTenantOperatingModeOutput> {
    const parsedResult = SetTenantOperatingModeInputSchema.safeParse(input);
    if (!parsedResult.success) {
      if (
        input &&
        input.target_operating_mode === 'SOLO_PILOT' &&
        Array.isArray(input.approver_ids) &&
        input.approver_ids.includes(input.maker_id)
      ) {
        throw forbiddenError(
          'SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE',
          'ADR-003 / INV-22: Self-downgrading TEAM -> SOLO_PILOT is strictly forbidden (Maker != Checker)',
          input.correlation_id,
        );
      }
      throw unprocessableError('VALIDATION_ERROR', 'Invalid operating mode transition request', {
        correlationId: input?.correlation_id,
        fieldErrors: parsedResult.error.issues.map((issue) => ({
          field: issue.path.join('.') || 'body',
          code: issue.code,
          message: issue.message,
        })),
      });
    }
    const parsed = parsedResult.data;
    const ctx = this.buildSystemCtx(
      parsed.tenant_id,
      null,
      parsed.maker_id,
      parsed.correlation_id,
      'SYSTEM',
      'SYSTEM_WORKER',
      1,
    );

    return this.dbRunner.run(ctx, async ({ db }) => {
      const tenant = await db
        .selectFrom('tenants')
        .select(['id', 'operating_mode', 'row_version'])
        .where('id', '=', parsed.tenant_id)
        .executeTakeFirst();

      if (!tenant) {
        throw nonDisclosureNotFound(parsed.correlation_id);
      }

      if (Number(tenant.row_version) !== parsed.expected_version) {
        throw conflictError(
          'STALE_VERSION',
          `Tenant row_version mismatch (expected ${parsed.expected_version}, actual ${tenant.row_version})`,
          parsed.correlation_id,
        );
      }

      const currentMode = tenant.operating_mode as 'SOLO_PILOT' | 'TEAM';

      // Count independent approvers passed in request + verify active OWNER_CEO approval for downgrade
      const uniqueApprovers = new Set<string>(parsed.approver_ids);
      let hasOwnerCeoApproval = false;
      if (parsed.approver_ids.length > 0) {
        const ownerRoles = await db
          .selectFrom('role_bindings as rb')
          .innerJoin('roles as r', (join) =>
            join.onRef('r.tenant_id', '=', 'rb.tenant_id').onRef('r.id', '=', 'rb.role_id'),
          )
          .select(['rb.principal_id', 'r.code'])
          .where('rb.tenant_id', '=', parsed.tenant_id)
          .where('rb.principal_id', 'in', parsed.approver_ids)
          .where('rb.effect', '=', 'ALLOW')
          .where('rb.revoked_at', 'is', null)
          .where('r.code', '=', 'OWNER_CEO')
          .execute();
        hasOwnerCeoApproval = ownerRoles.length > 0;
      }

      const evalRes = evaluateOperatingModeTransition({
        currentMode,
        targetMode: parsed.target_operating_mode,
        makerId: parsed.maker_id,
        approverIds: parsed.approver_ids,
        delegatedFromIds: parsed.delegated_from_ids,
        independentEligibleApproverCount: uniqueApprovers.size,
        hasOwnerCeoApproval,
      });

      if (!evalRes.allowed) {
        if (evalRes.httpStatus === 403) {
          throw forbiddenError(
            evalRes.errorCode ?? 'SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE',
            evalRes.message,
            parsed.correlation_id,
          );
        }
        throw unprocessableError(
          evalRes.errorCode ?? 'TEAM_MODE_MIN_APPROVERS_UNMET',
          evalRes.message,
          { correlationId: parsed.correlation_id },
        );
      }

      const updated = await db
        .updateTable('tenants')
        .set({
          operating_mode: parsed.target_operating_mode,
          updated_at: new Date(),
          updated_by: parsed.maker_id,
          row_version: sql`row_version + 1`,
        })
        .where('id', '=', parsed.tenant_id)
        .where('row_version', '=', String(parsed.expected_version))
        .returning(['row_version'])
        .executeTakeFirstOrThrow();

      // Count pilot self-approved grants for audit visibility
      const pilotGrantsRes = await sql<{ cnt: string }>`
        SELECT count(*)::text AS cnt
        FROM public.role_bindings
        WHERE tenant_id = ${parsed.tenant_id}::uuid
          AND self_approved_in_pilot_mode = true
      `.execute(db);
      const flaggedCount = Number(pilotGrantsRes.rows[0]?.cnt ?? 0);

      if (this.c23Port) {
        await this.c23Port.publishInternalOutboxEvent({
          tenant_id: parsed.tenant_id,
          workspace_id: null,
          lane: 'STANDARD_INTERACTIVE',
          aggregate_type: 'TENANT_OPERATING_MODE',
          aggregate_id: parsed.tenant_id,
          aggregate_version: Number(updated.row_version),
          event_type: 'M23.TenantOperatingModeChanged',
          envelope_schema_version: '1.0',
          contract_version: '1.0',
          payload_json: {
            tenant_id: parsed.tenant_id,
            approval_request_id: parsed.approval_request_id,
            previous_mode: currentMode,
            new_mode: parsed.target_operating_mode,
            maker_id: parsed.maker_id,
            approver_id: parsed.approver_ids[0] ?? parsed.maker_id,
            approver_count: Math.max(1, uniqueApprovers.size),
            reason: redactSensitiveText(parsed.reason),
            effective_at: new Date().toISOString(),
          },
          idempotency_key: `m14-mode-${parsed.idempotency_key}`,
          correlation_id: parsed.correlation_id,
          causation_id: parsed.approval_request_id,
          available_at: null,
        });
      }

      return {
        tenant_id: parsed.tenant_id,
        previous_operating_mode: currentMode,
        current_operating_mode: parsed.target_operating_mode,
        self_approved_grants_flagged_count: flaggedCount,
        row_version: Number(updated.row_version),
        correlation_id: parsed.correlation_id,
      };
    });
  }

  /**
   * 2-Mode Offboarding & Transfer (`OFFBOARD` vs `BRANCH_TRANSFER`) with STRICT per-workspace
   * fan-out (ZERO `BYPASSRLS`, `ADR-002`, `SL00-T11`).
   */
  public async initiateOffboardingOrTransfer(
    input: InitiateOffboardingOrTransferInput,
  ): Promise<InitiateOffboardingOrTransferOutput> {
    const parsed = InitiateOffboardingOrTransferInputSchema.parse(input);
    const sysCtx = this.buildSystemCtx(
      parsed.tenant_id,
      null,
      parsed.default_custodian_id,
      parsed.correlation_id,
      'SYSTEM',
      'SYSTEM_WORKER',
      1,
    );

    // Phase 1: Enumerate workspaces in tenant & lock/update user status + create Offboarding_Case
    const phase1 = await this.dbRunner.run(sysCtx, async ({ db }) => {
      const user = await db
        .selectFrom('users')
        .select(['id', 'status', 'row_version'])
        .where('tenant_id', '=', parsed.tenant_id)
        .where('id', '=', parsed.user_id)
        .executeTakeFirst();

      if (!user) {
        throw nonDisclosureNotFound(parsed.correlation_id);
      }
      if (Number(user.row_version) !== parsed.expected_user_version) {
        throw conflictError(
          'STALE_VERSION',
          `User row_version mismatch (expected ${parsed.expected_user_version}, actual ${user.row_version})`,
          parsed.correlation_id,
        );
      }

      const workspaces = await db
        .selectFrom('workspaces')
        .select(['id', 'workspace_type'])
        .where('tenant_id', '=', parsed.tenant_id)
        .where('status', '=', 'ACTIVE')
        .execute();

      const nextUserStatus: 'ACTIVE' | 'OFFBOARDING_LOCKED' | 'OFFBOARDED' =
        parsed.case_type === 'OFFBOARD' ? 'OFFBOARDING_LOCKED' : 'ACTIVE';

      if (parsed.case_type === 'OFFBOARD') {
        await db
          .updateTable('users')
          .set({
            status: 'OFFBOARDING_LOCKED',
            updated_at: new Date(),
            updated_by: parsed.default_custodian_id,
            row_version: sql`row_version + 1`,
          })
          .where('tenant_id', '=', parsed.tenant_id)
          .where('id', '=', parsed.user_id)
          .execute();

        await db
          .updateTable('principals')
          .set({
            status: 'OFFBOARDING_LOCKED',
            updated_at: new Date(),
            updated_by: parsed.default_custodian_id,
            row_version: sql`row_version + 1`,
          })
          .where('tenant_id', '=', parsed.tenant_id)
          .where('id', '=', parsed.user_id)
          .execute();
      }

      const offboardingCase = await db
        .insertInto('offboarding_cases')
        .values({
          tenant_id: parsed.tenant_id,
          user_id: parsed.user_id,
          case_type: parsed.case_type,
          from_workspace_id: parsed.from_workspace_id,
          to_workspace_id: parsed.to_workspace_id,
          from_branch_id: parsed.from_branch_id,
          to_branch_id: parsed.to_branch_id,
          to_role_ids: JSON.stringify(parsed.to_role_ids),
          effective_at: new Date(parsed.effective_at),
          status: 'LOCKED_IN_HANDOVER',
          default_custodian_id: parsed.default_custodian_id,
          initiated_by: parsed.default_custodian_id,
          created_by: parsed.default_custodian_id,
          updated_by: parsed.default_custodian_id,
        })
        .returning(['id'])
        .executeTakeFirstOrThrow();

      const bumped = await this.bumpPermissionVersionInTx(db, {
        tenantId: parsed.tenant_id,
        principalType: 'USER',
        principalId: parsed.user_id,
        reason: parsed.case_type === 'OFFBOARD' ? 'OFFBOARD' : 'DELEGATION_CHANGED',
        actorId: parsed.default_custodian_id,
      });

      const srl = await db
        .insertInto('security_revocation_ledger')
        .values({
          tenant_id: parsed.tenant_id,
          workspace_id: null,
          event_kind:
            parsed.case_type === 'OFFBOARD' ? 'USER_OFFBOARDED' : 'DELEGATION_REVOKED',
          principal_type: 'USER',
          principal_id: parsed.user_id,
          acl_epoch: String(bumped.aclEpoch),
          permission_version_at_event: String(bumped.newVersion),
          reason_redacted: redactSensitiveText(parsed.reason),
          created_by: parsed.default_custodian_id,
          correlation_id: parsed.correlation_id,
        })
        .returning(['id'])
        .executeTakeFirstOrThrow();

      return {
        offboardingCaseId: offboardingCase.id,
        workspaces,
        nextUserStatus,
        bumped,
        revocationLedgerId: srl.id,
      };
    });

    // Phase 2: Per-Workspace Fan-Out (STRICT 6-GUC per workspace — ZERO BYPASSRLS!)
    const counts = {
      LEAD: 0,
      DEAL: 0,
      CONVERSATION: 0,
      TICKET: 0,
      PROMISE: 0,
      APPOINTMENT: 0,
      TASK: 0,
      TASK_OFFER: 0,
      TASK_REVIEW: 0,
      RECURRING_TEMPLATE: 0,
      QUEUE_MANAGER: 0,
      SCHEDULED_INTENT: 0,
      PENDING_APPROVAL: 0,
    };

    const scannedWorkspaceIds: string[] = [];

    for (const ws of phase1.workspaces) {
      scannedWorkspaceIds.push(ws.id);
      const wsCtx = this.buildSystemCtx(
        parsed.tenant_id,
        ws.id,
        parsed.default_custodian_id,
        parsed.correlation_id,
        ws.workspace_type as 'AGENCY' | 'CLIENT',
        'SYSTEM_WORKER',
        phase1.bumped.newVersion,
      );

      // Scan open M19 scheduled intents if C19 port is wired
      if (this.c19Port) {
        const openIntents = await this.c19Port.listOpenIntentsForPrincipal({
          tenant_id: parsed.tenant_id,
          workspace_id: ws.id,
          offboarding_case_id: phase1.offboardingCaseId,
          principal_id: parsed.user_id,
          case_type: parsed.case_type,
          from_branch_id: parsed.from_branch_id,
          include_categories: ['SCHEDULED_INTENT'],
          cursor: null,
          limit: 100,
          correlation_id: parsed.correlation_id,
        });

        await this.dbRunner.run(wsCtx, async ({ db }) => {
          for (const item of openIntents.items) {
            counts.SCHEDULED_INTENT++;
            await db
              .insertInto('offboarding_checklist_items')
              .values({
                tenant_id: parsed.tenant_id,
                workspace_id: ws.id,
                branch_id: item.branch_id,
                offboarding_case_id: phase1.offboardingCaseId,
                item_category: 'SCHEDULED_INTENT',
                item_id: item.item_id,
                custodian_user_id: parsed.default_custodian_id,
                proposed_recipient_id: parsed.default_custodian_id,
                handover_status: 'CUSTODIAN_HOLD',
                created_by: parsed.default_custodian_id,
                updated_by: parsed.default_custodian_id,
              })
              .onConflict((oc) =>
                oc.columns(['offboarding_case_id', 'item_category', 'item_id']).doNothing(),
              )
              .execute();
          }
        });
      }

      // Per-workspace revocation of Delegations (for BOTH OFFBOARD and BRANCH_TRANSFER)
      // and Break_Glass_Grants / Role_Bindings (for OFFBOARD)
      await this.dbRunner.run(wsCtx, async ({ db }) => {
        const now = new Date();
        // Revoke active Delegations where user is delegator or delegatee (and matching branch on BRANCH_TRANSFER)
        let delQuery = db
          .updateTable('delegations')
          .set({
            status: 'REVOKED',
            revoked_at: now,
            updated_at: now,
            updated_by: parsed.default_custodian_id,
            row_version: sql`row_version + 1`,
          })
          .where('tenant_id', '=', parsed.tenant_id)
          .where('workspace_id', '=', ws.id)
          .where('status', 'in', ['ACTIVE', 'SCHEDULED'])
          .where((eb) =>
            eb.or([eb('delegator_id', '=', parsed.user_id), eb('delegatee_id', '=', parsed.user_id)]),
          );

        if (parsed.case_type === 'BRANCH_TRANSFER' && parsed.from_branch_id) {
          delQuery = delQuery.where((eb) =>
            eb.or([eb('branch_id', '=', parsed.from_branch_id), eb('branch_id', 'is', null)]),
          );
        }
        await delQuery.execute();

        if (parsed.case_type === 'OFFBOARD') {
          await db
            .updateTable('break_glass_grants')
            .set({
              status: 'REVOKED',
              revoked_at: now,
              updated_at: now,
              updated_by: parsed.default_custodian_id,
              row_version: sql`row_version + 1`,
            })
            .where('tenant_id', '=', parsed.tenant_id)
            .where('workspace_id', '=', ws.id)
            .where('user_id', '=', parsed.user_id)
            .where('status', '=', 'ACTIVE')
            .execute();
        }
      });
    }

    // Immediate synchronous session & PWA cache invalidation on OFFBOARD (SL00-T11).
    // On BRANCH_TRANSFER, User_Sessions remain ACTIVE while Delegations are revoked above.
    if (parsed.case_type === 'OFFBOARD' && this.sessionRevoker) {
      await this.sessionRevoker.revokeUserSessions({
        tenantId: parsed.tenant_id,
        userId: parsed.user_id,
        revokedBy: parsed.default_custodian_id,
        reason: 'OFFBOARD_LOCKED',
        onlyBreakGlass: false,
        correlationId: parsed.correlation_id,
      });
    }

    // Publish M14.UserOffboardingLocked & M14.PermissionVersionBumped via M23-F12 Internal Outbox
    const totalOpenItems = Object.values(counts).reduce((a, b) => a + b, 0);
    if (this.c23Port) {
      await this.c23Port.publishInternalOutboxEvent({
        tenant_id: parsed.tenant_id,
        workspace_id: parsed.from_workspace_id,
        lane: 'REALTIME_CRITICAL',
        aggregate_type: 'OFFBOARDING_CASE',
        aggregate_id: phase1.offboardingCaseId,
        aggregate_version: 1,
        event_type: 'M14.UserOffboardingLocked',
        envelope_schema_version: '1.1',
        contract_version: '1.0',
        payload_json: {
          user_id: parsed.user_id,
          offboarding_case_id: phase1.offboardingCaseId,
          case_type: parsed.case_type,
          from_workspace_id: parsed.from_workspace_id,
          to_workspace_id: parsed.to_workspace_id,
          from_branch_id: parsed.from_branch_id,
          to_branch_id: parsed.to_branch_id,
          default_custodian_id: parsed.default_custodian_id,
          system_orchestrator_actor_id: parsed.default_custodian_id,
          effective_at: parsed.effective_at,
          open_items_count: totalOpenItems,
        },
        idempotency_key: `m14-offboard-locked-${parsed.idempotency_key}`,
        correlation_id: parsed.correlation_id,
        causation_id: null,
        available_at: null,
      });

      await this.c23Port.publishInternalOutboxEvent({
        tenant_id: parsed.tenant_id,
        workspace_id: parsed.from_workspace_id,
        lane: 'REALTIME_CRITICAL',
        aggregate_type: 'PRINCIPAL',
        aggregate_id: parsed.user_id,
        aggregate_version: phase1.bumped.newVersion,
        event_type: 'M14.PermissionVersionBumped',
        envelope_schema_version: '1.1',
        contract_version: '1.0',
        payload_json: {
          principal_type: 'USER',
          principal_id: parsed.user_id,
          acl_epoch: phase1.bumped.aclEpoch,
          new_permission_version: phase1.bumped.newVersion,
          reason: parsed.case_type === 'OFFBOARD' ? 'OFFBOARD' : 'DELEGATION_CHANGED',
          revoked_grant_ids: [],
        },
        idempotency_key: `m14-offboard-pvb-${parsed.idempotency_key}`,
        correlation_id: parsed.correlation_id,
        causation_id: phase1.offboardingCaseId,
        available_at: null,
      });
    }

    return {
      offboarding_case_id: phase1.offboardingCaseId,
      case_status: 'LOCKED_IN_HANDOVER',
      user_status: phase1.nextUserStatus,
      scanned_workspace_ids: scannedWorkspaceIds,
      open_items_by_category: counts,
      new_permission_version: phase1.bumped.newVersion,
      revocation_ledger_id: phase1.revocationLedgerId,
      correlation_id: parsed.correlation_id,
    };
  }

  public async cancelScheduledOffboarding(
    input: CancelScheduledOffboardingInput,
  ): Promise<InitiateOffboardingOrTransferOutput> {
    const parsed = CancelScheduledOffboardingInputSchema.parse(input);
    const ctx = this.buildSystemCtx(
      parsed.tenant_id,
      null,
      parsed.cancelled_by,
      parsed.correlation_id,
      'SYSTEM',
      'SYSTEM_WORKER',
      1,
    );

    return this.dbRunner.run(ctx, async ({ db }) => {
      const row = await db
        .selectFrom('offboarding_cases')
        .selectAll()
        .where('tenant_id', '=', parsed.tenant_id)
        .where('id', '=', parsed.offboarding_case_id)
        .executeTakeFirst();

      if (!row) {
        throw nonDisclosureNotFound(parsed.correlation_id);
      }
      if (Number(row.row_version) !== parsed.expected_case_version) {
        throw conflictError(
          'STALE_VERSION',
          `Offboarding case row_version mismatch (expected ${parsed.expected_case_version})`,
          parsed.correlation_id,
        );
      }
      if (row.status !== 'SCHEDULED') {
        throw conflictError(
          'OFFBOARDING_ALREADY_LOCKED',
          `Only SCHEDULED offboarding cases may be cancelled (current: ${row.status})`,
          parsed.correlation_id,
        );
      }

      await db
        .updateTable('offboarding_cases')
        .set({
          status: 'CANCELLED',
          cancelled_at: new Date(),
          updated_at: new Date(),
          updated_by: parsed.cancelled_by,
          row_version: sql`row_version + 1`,
        })
        .where('id', '=', row.id)
        .execute();

      const ppv = await db
        .selectFrom('principal_permission_versions')
        .select(['permission_version'])
        .where('tenant_id', '=', parsed.tenant_id)
        .where('principal_id', '=', row.user_id)
        .executeTakeFirst();

      return {
        offboarding_case_id: row.id,
        case_status: 'CANCELLED',
        user_status: 'ACTIVE',
        scanned_workspace_ids: [],
        open_items_by_category: {
          LEAD: 0,
          DEAL: 0,
          CONVERSATION: 0,
          TICKET: 0,
          PROMISE: 0,
          APPOINTMENT: 0,
          TASK: 0,
          TASK_OFFER: 0,
          TASK_REVIEW: 0,
          RECURRING_TEMPLATE: 0,
          QUEUE_MANAGER: 0,
          SCHEDULED_INTENT: 0,
          PENDING_APPROVAL: 0,
        },
        new_permission_version: ppv ? Number(ppv.permission_version) : 1,
        revocation_ledger_id: null,
        correlation_id: parsed.correlation_id,
      };
    });
  }

  public async getCapacityCostSnapshots(
    input: GetCapacityCostSnapshotsInput,
  ): Promise<CapacityCostSnapshotOutput> {
    // M14-F07 deferred to SL06 (RV20)
    throw nonDisclosureNotFound(input.correlation_id, 'CAPABILITY_DISABLED');
  }

  /**
   * ADR-003 / ADR-007 Step 2 Security Reconciliation:
   * Re-applies PITR #6 `Security_Revocation_Ledger` entries and leapfrogs `acl_epoch`
   * & `permission_version` above `pre_crash_max_version` across the tenant.
   */
  public async reconcileDrSecurityStep2(params: {
    tenantId: string;
    restoreRunId: string;
    preCrashMaxVersion: number;
    initiatedBy: string;
    correlationId: string;
  }): Promise<{
    reappliedRevocationsCount: number;
    newAclEpoch: number;
    bumpedPrincipalsCount: number;
  }> {
    const ctx = this.buildSystemCtx(
      params.tenantId,
      null,
      params.initiatedBy,
      params.correlationId,
      'SYSTEM',
      'SYSTEM_WORKER',
      1,
    );

    return this.dbRunner.run(ctx, async ({ db }) => {
      const revocations = await db
        .selectFrom('security_revocation_ledger')
        .selectAll()
        .where('tenant_id', '=', params.tenantId)
        .orderBy('occurred_at', 'asc')
        .execute();

      let reapplied = 0;
      for (const rev of revocations) {
        if (rev.event_kind === 'USER_OFFBOARDED' || rev.event_kind === 'USER_SUSPENDED') {
          const targetStatus = rev.event_kind === 'USER_OFFBOARDED' ? 'OFFBOARDED' : 'SUSPENDED';
          await db
            .updateTable('users')
            .set({
              status: targetStatus,
              updated_at: new Date(),
              updated_by: params.initiatedBy,
              row_version: sql`row_version + 1`,
            })
            .where('tenant_id', '=', params.tenantId)
            .where('id', '=', rev.principal_id)
            .where('status', '!=', targetStatus)
            .execute();
          await db
            .updateTable('principals')
            .set({
              status: targetStatus,
              updated_at: new Date(),
              updated_by: params.initiatedBy,
              row_version: sql`row_version + 1`,
            })
            .where('tenant_id', '=', params.tenantId)
            .where('id', '=', rev.principal_id)
            .where('status', '!=', targetStatus)
            .execute();
          reapplied++;
        }
      }

      const maxEpochRes = await sql<{ max_epoch: string; max_ver: string }>`
        SELECT
          COALESCE(MAX(acl_epoch), 1)::text AS max_epoch,
          COALESCE(MAX(permission_version), 1)::text AS max_ver
        FROM public.principal_permission_versions
        WHERE tenant_id = ${params.tenantId}::uuid
      `.execute(db);

      const newAclEpoch = Number(maxEpochRes.rows[0]?.max_epoch ?? 1) + 1;
      const leapfrogVersion =
        Math.max(Number(maxEpochRes.rows[0]?.max_ver ?? 1), params.preCrashMaxVersion) + 100;

      const updatedRows = await db
        .updateTable('principal_permission_versions')
        .set({
          acl_epoch: String(newAclEpoch),
          permission_version: String(leapfrogVersion),
          last_bumped_at: new Date(),
          last_bump_reason: 'DR_ACL_EPOCH_JUMP',
          updated_at: new Date(),
          updated_by: params.initiatedBy,
          row_version: sql`row_version + 1`,
        })
        .where('tenant_id', '=', params.tenantId)
        .returning(['id'])
        .execute();

      await db
        .insertInto('security_revocation_ledger')
        .values({
          tenant_id: params.tenantId,
          workspace_id: null,
          event_kind: 'ACL_EPOCH_JUMP',
          principal_type: 'TENANT_EPOCH',
          principal_id: params.tenantId,
          acl_epoch: String(newAclEpoch),
          permission_version_at_event: String(leapfrogVersion),
          pre_crash_max_version: String(params.preCrashMaxVersion),
          reason_redacted: `DR Startup Fence Step 2 leapfrog (restore_run_id=${params.restoreRunId})`,
          restore_run_id: params.restoreRunId,
          created_by: params.initiatedBy,
          correlation_id: params.correlationId,
        })
        .execute();

      return {
        reappliedRevocationsCount: reapplied,
        newAclEpoch,
        bumpedPrincipalsCount: updatedRows.length,
      };
    });
  }

  private async bumpPermissionVersionInTx(
    db: Parameters<Parameters<ScopedDbTransactionRunner['run']>[1]>[0]['db'],
    params: {
      tenantId: string;
      principalType: 'USER' | 'SERVICE_PRINCIPAL' | 'PORTAL_CLIENT';
      principalId: string;
      reason: string;
      actorId: string;
    },
  ): Promise<{ newVersion: number; aclEpoch: number }> {
    const existing = await db
      .selectFrom('principal_permission_versions')
      .select(['id', 'acl_epoch', 'permission_version'])
      .where('tenant_id', '=', params.tenantId)
      .where('principal_type', '=', params.principalType)
      .where('principal_id', '=', params.principalId)
      .executeTakeFirst();

    if (!existing) {
      await db
        .insertInto('principal_permission_versions')
        .values({
          tenant_id: params.tenantId,
          principal_type: params.principalType,
          principal_id: params.principalId,
          acl_epoch: '1',
          permission_version: '2',
          last_bump_reason: params.reason,
          created_by: params.actorId,
          updated_by: params.actorId,
        })
        .execute();
      return { newVersion: 2, aclEpoch: 1 };
    }

    const nextVer = Number(existing.permission_version) + 1;
    await db
      .updateTable('principal_permission_versions')
      .set({
        permission_version: String(nextVer),
        last_bumped_at: new Date(),
        last_bump_reason: params.reason,
        updated_at: new Date(),
        updated_by: params.actorId,
        row_version: sql`row_version + 1`,
      })
      .where('id', '=', existing.id)
      .execute();

    return { newVersion: nextVer, aclEpoch: Number(existing.acl_epoch) };
  }

  public async getTenantOrganizationSummary(ctx: ScopedDbContext) {
    return this.dbRunner.run(ctx, async ({ db }) => {
      const tenant = await db
        .selectFrom('tenants')
        .selectAll()
        .where('id', '=', ctx.tenantId)
        .executeTakeFirst();
      const legalEntities = await db
        .selectFrom('legal_entities')
        .selectAll()
        .where('tenant_id', '=', ctx.tenantId)
        .execute();
      const branches = await db
        .selectFrom('branches')
        .selectAll()
        .where('tenant_id', '=', ctx.tenantId)
        .execute();
      const workspaces = await db
        .selectFrom('workspaces')
        .selectAll()
        .where('tenant_id', '=', ctx.tenantId)
        .execute();
      return {
        tenant: tenant ?? null,
        legal_entities: legalEntities,
        branches,
        workspaces,
      };
    });
  }
}
