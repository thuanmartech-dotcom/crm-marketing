import { Inject, Injectable, type OnModuleInit } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import type { Channel } from '@crm/contracts/common';
import type { C14ResourceType } from '@crm/contracts/c14';
import {
  DetokenizePlaceholderVaultInputSchema,
  EvaluateAssetDownloadPrivacyGateInputSchema,
  EvaluateOutboundComplianceInputSchema,
  EvaluateVendorAndAiTransferInputSchema,
  VerifyPostRestoreComplianceGateInputSchema,
  type AssetPrivacyGateDecision,
  type C20SuppressionPrivacyGatePort,
  type DetokenizePlaceholderVaultInput,
  type DetokenizePlaceholderVaultOutput,
  type EvaluateAssetDownloadPrivacyGateInput,
  type EvaluateOutboundComplianceInput,
  type EvaluateVendorAndAiTransferInput,
  type OutboundBlockReasonCode,
  type OutboundComplianceDecision,
  type PostRestoreComplianceGateResult,
  type VendorTransferDecision,
  type VerifyPostRestoreComplianceGateInput,
} from '@crm/contracts/c20';
import type { C23PlatformGovernanceOutboxPort } from '@crm/contracts/c23';
import { canonicalizeEndpoint, computeHmacSha256Hex, redactSensitiveText } from '@crm/policy';
import {
  generateUuidV7,
  ScopedDbTransactionRunner,
  type ScopedDbContext,
} from '@crm/shared-kernel';
import { sql } from 'kysely';
import {
  DI_TOKENS,
  nonDisclosureNotFound,
  Sl00AssetFixtureStore,
  type Sl00RuntimeConfig,
} from '../../../common/index.js';

const SUPPRESSION_REASON_TO_BLOCK_CODE: Readonly<Record<string, OutboundBlockReasonCode>> = {
  UNSUBSCRIBE: 'OUTBOUND_SUPPRESSED_UNSUBSCRIBE',
  CONSENT_REVOKED: 'OUTBOUND_SUPPRESSED_CONSENT_REVOKED',
  HARD_BOUNCE: 'OUTBOUND_SUPPRESSED_HARD_BOUNCE',
  SOFT_BOUNCE_COOLDOWN: 'OUTBOUND_SUPPRESSED_SOFT_BOUNCE_COOLDOWN',
  SPAM_COMPLAINT: 'OUTBOUND_SUPPRESSED_SPAM_COMPLAINT',
  REFUSED_CALLBACK: 'OUTBOUND_SUPPRESSED_REFUSED_CALLBACK',
  MANUAL_DNC: 'OUTBOUND_SUPPRESSED_MANUAL_DNC',
};

const CONSENT_REQUIRED_CATEGORIES = new Set([
  'MARKETING_PROMO',
  'SURVEY_VOC',
  'AUTOMATED_JOURNEY',
]);

const SENDER_PROFILE_REQUIRED_CHANNELS = new Set(['EMAIL', 'SMS', 'ZALO']);

const WATERMARK_DOMAINS = new Set([
  'EXPORT_BUNDLE',
  'HRM_EMPLOYEE_DOCUMENT',
  'CONTRACT_OR_FINANCE_DOC',
]);

@Injectable()
export class M20PrivacyService implements C20SuppressionPrivacyGatePort, OnModuleInit {
  private c23Port: C23PlatformGovernanceOutboxPort | undefined;

  constructor(
    @Inject(DI_TOKENS.SCOPED_DB_RUNNER)
    private readonly dbRunner: ScopedDbTransactionRunner,
    @Inject(DI_TOKENS.MAINTENANCE_DB_RUNNER)
    private readonly maintenanceRunner: ScopedDbTransactionRunner,
    @Inject(DI_TOKENS.RUNTIME_CONFIG)
    private readonly runtimeConfig: Sl00RuntimeConfig,
    @Inject(DI_TOKENS.ASSET_FIXTURE_STORE)
    private readonly assetFixtures: Sl00AssetFixtureStore,
    @Inject(ModuleRef)
    private readonly moduleRef: ModuleRef,
  ) {}

  public onModuleInit(): void {
    try {
      this.c23Port = this.moduleRef.get<C23PlatformGovernanceOutboxPort>(DI_TOKENS.C23_PORT, {
        strict: false,
      });
    } catch {
      this.c23Port = undefined;
    }
  }

  /**
   * C20-P01: 5-Step Fail-Closed Outbound Compliance Gate on Primary DB (`hmac_key_version = 'v1'`).
   */
  public async evaluateOutboundCompliance(
    input: EvaluateOutboundComplianceInput,
  ): Promise<OutboundComplianceDecision> {
    const parsed = EvaluateOutboundComplianceInputSchema.parse(input);
    const nowIso = new Date().toISOString();
    const auditRef = generateUuidV7();

    const activeKeyVersion = this.runtimeConfig.hmacKeys.activeVersion;
    const hashCandidates =
      parsed.endpoint_hashes_by_version.length > 0
        ? parsed.endpoint_hashes_by_version
        : parsed.endpoint_lookup_hash && parsed.hmac_key_version
          ? [{ hmac_key_version: parsed.hmac_key_version, hash: parsed.endpoint_lookup_hash }]
          : [];

    if (!hashCandidates.some((c) => c.hmac_key_version === activeKeyVersion)) {
      return {
        decision: 'BLOCK',
        block_reason_code: 'MISSING_HMAC_KEY_VERSION',
        suppression_id: null,
        matched_hmac_key_version: null,
        consent_state_version: null,
        evaluated_at: nowIso,
        audit_ref: auditRef,
      };
    }

    const ctx: ScopedDbContext = {
      tenantId: parsed.tenant_id,
      workspaceId: parsed.workspace_id,
      workspaceType: 'AGENCY',
      principalId: parsed.actor_id,
      permissionVersion: 1,
      actingMode: 'SYSTEM_WORKER',
      correlationId: parsed.correlation_id,
    };

    return this.dbRunner.run(ctx, async ({ db }) => {
      // Step 1: Check Deletion_Ledger & Endpoint_Suppressions across all HMAC versions
      for (const candidate of hashCandidates) {
        const erased = await db
          .selectFrom('deletion_ledger')
          .select(['id', 'hmac_key_version', 'endpoint_hmac_hashes'])
          .where('tenant_id', '=', parsed.tenant_id)
          .where('hmac_key_version', '=', candidate.hmac_key_version)
          .execute();

        const matchedDeletion = erased.find((row) => {
          const hashes = (row.endpoint_hmac_hashes ?? []) as string[];
          return hashes.includes(candidate.hash);
        });

        if (matchedDeletion) {
          return {
            decision: 'BLOCK' as const,
            block_reason_code: 'OUTBOUND_SUPPRESSED_ERASED_OR_LEGAL_HOLD' as const,
            suppression_id: matchedDeletion.id,
            matched_hmac_key_version: candidate.hmac_key_version,
            consent_state_version: null,
            evaluated_at: nowIso,
            audit_ref: auditRef,
          };
        }

        const suppressions = await db
          .selectFrom('endpoint_suppressions')
          .select(['id', 'reason_code', 'purpose_scope', 'hmac_key_version', 'expires_at'])
          .where('tenant_id', '=', parsed.tenant_id)
          .where('workspace_id', '=', parsed.workspace_id)
          .where('channel', '=', parsed.channel)
          .where('hmac_key_version', '=', candidate.hmac_key_version)
          .where('endpoint_lookup_hash', '=', candidate.hash)
          .where('status', '=', 'ACTIVE')
          .execute();

        const nowMs = Date.now();
        const matchedSupp = suppressions.find((s) => {
          if (s.expires_at && new Date(s.expires_at).getTime() <= nowMs) return false;
          const scopes = (s.purpose_scope ?? ['ALL']) as string[];
          return scopes.includes('ALL') || scopes.includes(parsed.purpose_code);
        });

        if (matchedSupp) {
          return {
            decision: 'BLOCK' as const,
            block_reason_code:
              SUPPRESSION_REASON_TO_BLOCK_CODE[matchedSupp.reason_code] ??
              'OUTBOUND_SUPPRESSED_MANUAL_DNC',
            suppression_id: matchedSupp.id,
            matched_hmac_key_version: matchedSupp.hmac_key_version,
            consent_state_version: null,
            evaluated_at: nowIso,
            audit_ref: auditRef,
          };
        }
      }

      // Step 2: Processing_Records ACTIVE check (Fail-Closed INV-14)
      const procRec = await db
        .selectFrom('processing_records')
        .select(['id', 'data_role', 'dpa_contract_ref', 'status'])
        .where('tenant_id', '=', parsed.tenant_id)
        .where('purpose_code', '=', parsed.purpose_code)
        .where('status', '=', 'ACTIVE')
        .where((eb) =>
          eb.or([eb('workspace_id', '=', parsed.workspace_id), eb('workspace_id', 'is', null)]),
        )
        .executeTakeFirst();

      if (!procRec || (procRec.data_role === 'PROCESSOR' && !procRec.dpa_contract_ref)) {
        return {
          decision: 'BLOCK' as const,
          block_reason_code: 'PRIVACY_PURPOSE_UNAPPROVED' as const,
          suppression_id: null,
          matched_hmac_key_version: activeKeyVersion,
          consent_state_version: null,
          evaluated_at: nowIso,
          audit_ref: auditRef,
        };
      }

      // Step 3: Consent_State gate for MARKETING_PROMO / SURVEY_VOC / AUTOMATED_JOURNEY
      let consentStateVersion: number | null = null;
      if (CONSENT_REQUIRED_CATEGORIES.has(parsed.message_category)) {
        let grantedFound = false;
        for (const candidate of hashCandidates) {
          const cs = await db
            .selectFrom('consent_state')
            .select(['status', 'state_version'])
            .where('tenant_id', '=', parsed.tenant_id)
            .where('workspace_id', '=', parsed.workspace_id)
            .where('channel', '=', parsed.channel)
            .where('hmac_key_version', '=', candidate.hmac_key_version)
            .where('endpoint_lookup_hash', '=', candidate.hash)
            .where('purpose_code', '=', parsed.purpose_code)
            .executeTakeFirst();

          if (cs && cs.status === 'GRANTED') {
            grantedFound = true;
            consentStateVersion = Number(cs.state_version);
            break;
          }
        }
        if (!grantedFound) {
          return {
            decision: 'BLOCK' as const,
            block_reason_code: 'OUTBOUND_SUPPRESSED_CONSENT_REVOKED' as const,
            suppression_id: null,
            matched_hmac_key_version: activeKeyVersion,
            consent_state_version: null,
            evaluated_at: nowIso,
            audit_ref: auditRef,
          };
        }
      }

      // Step 4: Active Legal Hold check on contact_id
      if (parsed.contact_id) {
        const activeHold = await db
          .selectFrom('legal_holds')
          .select(['id'])
          .where('tenant_id', '=', parsed.tenant_id)
          .where('target_scope_type', '=', 'CONTACT')
          .where('target_id', '=', parsed.contact_id)
          .where('status', '=', 'ACTIVE')
          .executeTakeFirst();

        if (activeHold && CONSENT_REQUIRED_CATEGORIES.has(parsed.message_category)) {
          return {
            decision: 'BLOCK' as const,
            block_reason_code: 'OUTBOUND_SUPPRESSED_ERASED_OR_LEGAL_HOLD' as const,
            suppression_id: activeHold.id,
            matched_hmac_key_version: activeKeyVersion,
            consent_state_version: consentStateVersion,
            evaluated_at: nowIso,
            audit_ref: auditRef,
          };
        }
      }

      // Step 5: Sender Profile Gate for EMAIL / SMS / ZALO
      if (
        SENDER_PROFILE_REQUIRED_CHANNELS.has(parsed.channel) &&
        parsed.sender_profile_id === null
      ) {
        return {
          decision: 'BLOCK' as const,
          block_reason_code: 'SENDER_PROFILE_UNVERIFIED' as const,
          suppression_id: null,
          matched_hmac_key_version: activeKeyVersion,
          consent_state_version: consentStateVersion,
          evaluated_at: nowIso,
          audit_ref: auditRef,
        };
      }

      return {
        decision: 'ALLOW' as const,
        block_reason_code: null,
        suppression_id: null,
        matched_hmac_key_version: activeKeyVersion,
        consent_state_version: consentStateVersion,
        evaluated_at: nowIso,
        audit_ref: auditRef,
      };
    });
  }

  /**
   * C20-P02: Locked Fail-Closed in SL00 until SL07A (GM-07 & GAP-M20-07).
   */
  public async evaluateVendorAndAiTransfer(
    input: EvaluateVendorAndAiTransferInput,
  ): Promise<VendorTransferDecision> {
    EvaluateVendorAndAiTransferInputSchema.parse(input);
    return {
      decision: 'BLOCK',
      reason_code: 'VENDOR_TRANSFER_POLICY_BLOCKED',
      vendor_flow_id: null,
      vendor_flow_version_no: null,
      dlp_scanned: true,
      training_opt_out: false,
      zero_data_retention: false,
      vendor_log_retention_days: 0,
      redacted_payload_text_or_ref: null,
      placeholder_session_correlation_id: null,
      untrusted_data_fenced: true,
      placeholder_ttl_expires_at: null,
      fallback_manual_mode: 'SL00_MANUAL_FALLBACK_AI_AND_VAULT_LOCKED_OFF',
      evaluated_at: new Date().toISOString(),
    };
  }

  public async detokenizePlaceholderVault(
    input: DetokenizePlaceholderVaultInput,
  ): Promise<DetokenizePlaceholderVaultOutput> {
    const parsed = DetokenizePlaceholderVaultInputSchema.parse(input);
    // M20.Placeholder_Vault is Dormant / Gated OFF until SL07A (GM-07)
    throw nonDisclosureNotFound(parsed.correlation_id, 'CAPABILITY_DISABLED');
  }

  /**
   * C20-P04 (`SEC03` Step 2): Evaluates scan_status == CLEAN, Deletion_Ledger,
   * active Legal_Holds on both Asset and Owner Resource, and HRM confidentiality.
   */
  public async evaluateAssetDownloadPrivacyGate(
    input: EvaluateAssetDownloadPrivacyGateInput,
  ): Promise<AssetPrivacyGateDecision> {
    const parsed = EvaluateAssetDownloadPrivacyGateInputSchema.parse(input);
    const nowIso = new Date().toISOString();

    const fixture = this.assetFixtures.findByAssetAndVersion(
      parsed.tenant_id,
      parsed.asset_id,
      parsed.asset_version_id,
    );

    // Step 1: Malware / Quarantine scan_status check (ADR-006)
    if (!fixture || fixture.scanStatus !== 'CLEAN') {
      return {
        decision: 'BLOCK',
        block_reason_code: 'ASSET_QUARANTINED_OR_INFECTED',
        legal_hold_status: 'NONE',
        active_legal_hold_ids: [],
        requires_watermark: false,
        evaluated_at: nowIso,
      };
    }

    if (fixture.revokedByErasure) {
      return {
        decision: 'BLOCK',
        block_reason_code: 'ASSET_PRIVACY_HOLD_OR_ERASED',
        legal_hold_status: 'NONE',
        active_legal_hold_ids: [],
        requires_watermark: false,
        evaluated_at: nowIso,
      };
    }

    // Step 4 early check: HRM document forbidden to PORTAL_CLIENT (Master 6.8)
    if (
      parsed.asset_domain === 'HRM_EMPLOYEE_DOCUMENT' &&
      parsed.actor_type === 'PORTAL_CLIENT'
    ) {
      return {
        decision: 'BLOCK',
        block_reason_code: 'HRM_CONFIDENTIALITY_BLOCKED',
        legal_hold_status: 'NONE',
        active_legal_hold_ids: [],
        requires_watermark: true,
        evaluated_at: nowIso,
      };
    }

    const ctx: ScopedDbContext = {
      tenantId: parsed.tenant_id,
      workspaceId: parsed.target_workspace_id ?? parsed.workspace_id,
      workspaceType: 'AGENCY',
      principalId: parsed.actor_id,
      permissionVersion: 1,
      actingMode: 'SYSTEM_WORKER',
      correlationId: parsed.correlation_id,
    };

    return this.dbRunner.run(ctx, async ({ db }) => {
      // Step 2: Check Legal_Holds on BOTH Asset and Owner Resource
      const dbHolds = await db
        .selectFrom('legal_holds')
        .select(['id'])
        .where('tenant_id', '=', parsed.tenant_id)
        .where('status', '=', 'ACTIVE')
        .where((eb) =>
          eb.or([
            eb.and([eb('target_scope_type', '=', 'ASSET'), eb('target_id', '=', parsed.asset_id)]),
            eb.and([
              eb('target_scope_type', '=', parsed.owner_resource_type),
              eb('target_id', '=', parsed.owner_resource_id),
            ]),
          ]),
        )
        .execute();

      const activeHoldIds = [
        ...new Set([...fixture.activeLegalHoldIds, ...dbHolds.map((h) => h.id)]),
      ];
      const holdStatus = activeHoldIds.length > 0 ? 'RESTRICTED_LEGAL_HOLD' : 'NONE';
      const requiresWatermark =
        WATERMARK_DOMAINS.has(parsed.asset_domain) || holdStatus === 'RESTRICTED_LEGAL_HOLD';

      return {
        decision: 'ALLOW' as const,
        block_reason_code: null,
        legal_hold_status: holdStatus,
        active_legal_hold_ids: activeHoldIds,
        requires_watermark: requiresWatermark,
        evaluated_at: nowIso,
      };
    });
  }

  /**
   * C20-P03 (`ADR-007` Step 3 — `VerifyPostRestoreComplianceGate`, `SL00-T05`):
   * Executes strictly under `maintenance_compliance_role` (`NOINHERIT NOBYPASSRLS`) via
   * per-workspace fan-out (ZERO `BYPASSRLS`), verifies all 6 PITR tables + `hmac_key_version = 'v1'`,
   * blocks replay if `pending_reapply_count > 0`, and cancels violating/expired rows across
   * `M19.Outbound_Intents` (`EXPIRED_CANCELLED`), `M23.Internal_Outbox_Events` (`CANCELLED_BY_DR_GATE`),
   * and `M24.Internal_Notifications` (`EXPIRED_DR_SKIPPED`).
   */
  public async verifyPostRestoreComplianceGate(
    input: VerifyPostRestoreComplianceGateInput,
  ): Promise<PostRestoreComplianceGateResult> {
    const parsed = VerifyPostRestoreComplianceGateInputSchema.parse(input);
    const nowIso = new Date().toISOString();

    if (!parsed.security_reconciliation_completed) {
      return {
        restore_run_id: parsed.restore_run_id,
        gate_status: 'BLOCKED',
        reapplied_erasure_count: 0,
        reapplied_suppression_count: 0,
        reapplied_consent_revokes_count: 0,
        reapplied_legal_holds_count: 0,
        reapplied_vendor_freezes_count: 0,
        cancelled_outbound_intents_count: 0,
        cancelled_internal_outbox_count: 0,
        cancelled_internal_notifications_count: 0,
        pending_reapply_count: 1,
        hmac_keys_verified: false,
        blocked_reason: 'SECURITY_RECONCILIATION_PENDING',
        verified_at: nowIso,
      };
    }

    const targetTenantId = parsed.tenant_id ?? '00000000-0000-4000-8000-000000000001';
    const sysCtx: ScopedDbContext = {
      tenantId: targetTenantId,
      workspaceId: parsed.workspace_id,
      workspaceType: 'SYSTEM',
      principalId: parsed.initiated_by,
      permissionVersion: 1,
      actingMode: 'SYSTEM_WORKER',
      correlationId: parsed.correlation_id,
    };

    // 1. Verify accessibility of all 6 PITR tables + collect distinct hmac_key_versions & workspaces
    let workspaceIds: string[] = [];
    const requiredHmacVersions = new Set<string>([this.runtimeConfig.hmacKeys.activeVersion]);
    let pitrReachable = true;

    try {
      const scan = await this.maintenanceRunner.run(sysCtx, async ({ db }) => {
        // Verify all 6 PITR tables are readable under maintenance_compliance_role
        const dlVers = await db
          .selectFrom('deletion_ledger')
          .select(['hmac_key_version'])
          .distinct()
          .where('tenant_id', '=', targetTenantId)
          .execute();
        await db.selectFrom('legal_holds').select(['id']).where('tenant_id', '=', targetTenantId).limit(1).execute();
        await db.selectFrom('audit_logs').select(['id']).where('tenant_id', '=', targetTenantId).limit(1).execute();
        await db
          .selectFrom('security_revocation_ledger')
          .select(['id'])
          .where('tenant_id', '=', targetTenantId)
          .limit(1)
          .execute();
        const prVers = await db
          .selectFrom('privacy_requests')
          .select(['hmac_key_version'])
          .distinct()
          .where('tenant_id', '=', targetTenantId)
          .execute();

        const wsRows = parsed.workspace_id
          ? [{ id: parsed.workspace_id }]
          : await db
              .selectFrom('workspaces')
              .select(['id'])
              .where('tenant_id', '=', targetTenantId)
              .where('status', '=', 'ACTIVE')
              .execute();

        return {
          dlVers: dlVers.map((r) => r.hmac_key_version),
          prVers: prVers.map((r) => r.hmac_key_version),
          wsIds: wsRows.map((w) => w.id),
        };
      });

      workspaceIds = scan.wsIds;
      for (const v of [...scan.dlVers, ...scan.prVers]) {
        requiredHmacVersions.add(v);
      }

      // Per-workspace scan of Group A HMAC tables (endpoint_suppressions, consent_logs, consent_state, outbound_intents)
      for (const wsId of workspaceIds) {
        const wsCtx: ScopedDbContext = { ...sysCtx, workspaceId: wsId };
        const wsVers = await this.maintenanceRunner.run(wsCtx, async ({ db }) => {
          const es = await db
            .selectFrom('endpoint_suppressions')
            .select(['hmac_key_version'])
            .distinct()
            .execute();
          const cl = await db
            .selectFrom('consent_logs')
            .select(['hmac_key_version'])
            .distinct()
            .execute();
          const cs = await db
            .selectFrom('consent_state')
            .select(['hmac_key_version'])
            .distinct()
            .execute();
          const oi = await db
            .selectFrom('outbound_intents')
            .select(['hmac_key_version'])
            .distinct()
            .execute();
          return [
            ...es.map((r) => r.hmac_key_version),
            ...cl.map((r) => r.hmac_key_version),
            ...cs.map((r) => r.hmac_key_version),
            ...oi.map((r) => r.hmac_key_version),
          ];
        });
        for (const v of wsVers) {
          requiredHmacVersions.add(v);
        }
      }
    } catch {
      pitrReachable = false;
    }

    if (!pitrReachable) {
      return {
        restore_run_id: parsed.restore_run_id,
        gate_status: 'BLOCKED',
        reapplied_erasure_count: 0,
        reapplied_suppression_count: 0,
        reapplied_consent_revokes_count: 0,
        reapplied_legal_holds_count: 0,
        reapplied_vendor_freezes_count: 0,
        cancelled_outbound_intents_count: 0,
        cancelled_internal_outbox_count: 0,
        cancelled_internal_notifications_count: 0,
        pending_reapply_count: 1,
        hmac_keys_verified: false,
        blocked_reason: 'INDEPENDENT_LEDGER_UNREACHABLE',
        verified_at: nowIso,
      };
    }

    const availableSet = new Set(parsed.hmac_key_versions_available);
    const allKeysPresent = [...requiredHmacVersions].every((v) => availableSet.has(v));
    if (!allKeysPresent) {
      return {
        restore_run_id: parsed.restore_run_id,
        gate_status: 'BLOCKED',
        reapplied_erasure_count: 0,
        reapplied_suppression_count: 0,
        reapplied_consent_revokes_count: 0,
        reapplied_legal_holds_count: 0,
        reapplied_vendor_freezes_count: 0,
        cancelled_outbound_intents_count: 0,
        cancelled_internal_outbox_count: 0,
        cancelled_internal_notifications_count: 0,
        pending_reapply_count: 1,
        hmac_keys_verified: false,
        blocked_reason: 'MISSING_HMAC_KEY_VERSION',
        verified_at: nowIso,
      };
    }

    const backupPit = new Date(parsed.backup_point_in_time);
    let reappliedErasureCount = 0;
    let reappliedSuppressionCount = 0;
    let reappliedConsentRevokesCount = 0;
    let reappliedLegalHoldsCount = 0;
    let reappliedVendorFreezesCount = 0;
    let cancelledOutboundIntentsCount = 0;
    let cancelledInternalOutboxCount = 0;
    let cancelledInternalNotificationsCount = 0;
    let pendingReapplyCount = 0;

    // 2. Tenant-wide tables under maintenance_compliance_role (workspace_type='SYSTEM')
    await this.maintenanceRunner.run(sysCtx, async ({ db }) => {
      // Sync active Legal_Holds into M14.Legal_Hold_Scope_Registry if missing
      const activeHolds = await db
        .selectFrom('legal_holds')
        .selectAll()
        .where('tenant_id', '=', targetTenantId)
        .where('status', '=', 'ACTIVE')
        .execute();

      for (const hold of activeHolds) {
        const reg = await db
          .selectFrom('legal_hold_scope_registry')
          .select(['id', 'hold_status'])
          .where('tenant_id', '=', targetTenantId)
          .where('legal_hold_id', '=', hold.id)
          .executeTakeFirst();

        if (!reg || reg.hold_status !== 'ACTIVE') {
          if (parsed.dry_run) {
            pendingReapplyCount++;
          } else {
            await db
              .insertInto('legal_hold_scope_registry')
              .values({
                tenant_id: targetTenantId,
                legal_hold_id: hold.id,
                target_scope_type: hold.target_scope_type,
                target_id: hold.target_id,
                target_workspace_id: hold.workspace_id,
                hold_status: 'ACTIVE',
                active_legal_hold_ids: [hold.id],
                review_due_at: hold.review_due_at,
                created_by: parsed.initiated_by,
                updated_by: parsed.initiated_by,
              })
              .onConflict((oc) =>
                oc
                  .columns(['tenant_id', 'legal_hold_id', 'target_scope_type', 'target_id'])
                  .doUpdateSet({
                    hold_status: 'ACTIVE',
                    updated_at: new Date(),
                    updated_by: parsed.initiated_by,
                    row_version: sql`legal_hold_scope_registry.row_version + 1`,
                  }),
              )
              .execute();
            reappliedLegalHoldsCount++;
          }
        }
      }

      // Count & cancel tenant-wide (workspace_id IS NULL) stale M23.Internal_Outbox_Events
      const staleTenantOutbox = await db
        .selectFrom('internal_outbox_events')
        .select(['id'])
        .where('tenant_id', '=', targetTenantId)
        .where('workspace_id', 'is', null)
        .where('status', 'in', ['PENDING', 'RETRY_WAITING'])
        .where('created_at', '<=', backupPit)
        .execute();

      if (staleTenantOutbox.length > 0) {
        if (parsed.dry_run) {
          pendingReapplyCount += staleTenantOutbox.length;
        } else {
          const ids = staleTenantOutbox.map((r) => r.id);
          await db
            .updateTable('internal_outbox_events')
            .set({
              status: 'CANCELLED_BY_DR_GATE',
              updated_at: new Date(),
              updated_by: parsed.initiated_by,
              row_version: sql`row_version + 1`,
            })
            .where('id', 'in', ids)
            .execute();
          cancelledInternalOutboxCount += ids.length;
        }
      }

      // Count & cancel tenant-wide (workspace_id IS NULL) stale M24.Internal_Notifications -> EXPIRED_DR_SKIPPED
      const staleTenantNotifs = await db
        .selectFrom('internal_notifications')
        .select(['id'])
        .where('tenant_id', '=', targetTenantId)
        .where('workspace_id', 'is', null)
        .where('status', 'in', ['PENDING', 'DEFERRED_QUIET_HOURS'])
        .where((eb) =>
          eb.or([eb('expires_at', '<=', new Date()), eb('created_at', '<=', backupPit)]),
        )
        .execute();

      if (staleTenantNotifs.length > 0) {
        if (parsed.dry_run) {
          pendingReapplyCount += staleTenantNotifs.length;
        } else {
          const ids = staleTenantNotifs.map((r) => r.id);
          await db
            .updateTable('internal_notifications')
            .set({
              status: 'EXPIRED_DR_SKIPPED',
              updated_at: new Date(),
              updated_by: parsed.initiated_by,
              row_version: sql`row_version + 1`,
            })
            .where('id', 'in', ids)
            .execute();
          cancelledInternalNotificationsCount += ids.length;
        }
      }

      // Count active deletion_ledger & data_incidents for DR audit reconciliation
      const dlRows = await db
        .selectFrom('deletion_ledger')
        .select(['id'])
        .where('tenant_id', '=', targetTenantId)
        .execute();
      reappliedErasureCount += dlRows.length;

      const incRows = await db
        .selectFrom('data_incidents')
        .select(['id'])
        .where('tenant_id', '=', targetTenantId)
        .where('status', 'in', ['DETECTED', 'CONTAINED_ASSESSING', 'CONFIRMED'])
        .execute();
      reappliedVendorFreezesCount += incRows.length;
    });

    // 3. Per-workspace fan-out under maintenance_compliance_role (NO BYPASSRLS!)
    for (const wsId of workspaceIds) {
      const wsCtx: ScopedDbContext = { ...sysCtx, workspaceId: wsId };
      await this.maintenanceRunner.run(wsCtx, async ({ db }) => {
        // Reconcile Consent_Logs -> Consent_State revocations
        const revLogs = await db
          .selectFrom('consent_logs')
          .selectAll()
          .where('tenant_id', '=', targetTenantId)
          .where('workspace_id', '=', wsId)
          .where('action', '=', 'REVOKE')
          .orderBy('occurred_at', 'desc')
          .execute();

        for (const rev of revLogs) {
          const cs = await db
            .selectFrom('consent_state')
            .select(['id', 'status'])
            .where('tenant_id', '=', targetTenantId)
            .where('workspace_id', '=', wsId)
            .where('channel', '=', rev.channel)
            .where('hmac_key_version', '=', rev.hmac_key_version)
            .where('endpoint_lookup_hash', '=', rev.endpoint_lookup_hash)
            .where('purpose_code', '=', rev.purpose_code)
            .executeTakeFirst();

          if (cs && cs.status !== 'REVOKED') {
            if (parsed.dry_run) {
              pendingReapplyCount++;
            } else {
              await db
                .updateTable('consent_state')
                .set({
                  status: 'REVOKED',
                  last_log_id: rev.id,
                  state_version: sql`state_version + 1`,
                  updated_at: new Date(),
                  updated_by: parsed.initiated_by,
                  row_version: sql`row_version + 1`,
                })
                .where('id', '=', cs.id)
                .execute();
              reappliedConsentRevokesCount++;
            }
          }
        }

        // Active suppressions count
        const activeSupps = await db
          .selectFrom('endpoint_suppressions')
          .select(['endpoint_lookup_hash', 'hmac_key_version'])
          .where('tenant_id', '=', targetTenantId)
          .where('workspace_id', '=', wsId)
          .where('status', '=', 'ACTIVE')
          .execute();
        reappliedSuppressionCount += activeSupps.length;

        const suppressedHashes = new Set(activeSupps.map((s) => `${s.hmac_key_version}:${s.endpoint_lookup_hash}`));

        // Cancel violating or expired M19.Outbound_Intents -> EXPIRED_CANCELLED
        const openIntents = await db
          .selectFrom('outbound_intents')
          .select(['id', 'endpoint_lookup_hash', 'hmac_key_version', 'expires_at', 'created_at'])
          .where('tenant_id', '=', targetTenantId)
          .where('workspace_id', '=', wsId)
          .where('status', 'in', ['QUEUED', 'RETRY_WAITING'])
          .execute();

        const toCancelIds = openIntents
          .filter(
            (oi) =>
              new Date(oi.expires_at).getTime() <= Date.now() ||
              new Date(oi.created_at).getTime() <= backupPit.getTime() ||
              suppressedHashes.has(`${oi.hmac_key_version}:${oi.endpoint_lookup_hash}`),
          )
          .map((oi) => oi.id);

        if (toCancelIds.length > 0) {
          if (parsed.dry_run) {
            pendingReapplyCount += toCancelIds.length;
          } else {
            await db
              .updateTable('outbound_intents')
              .set({
                status: 'EXPIRED_CANCELLED',
                block_reason_code: 'CANCELLED_BY_DR_GATE',
                updated_at: new Date(),
                updated_by: parsed.initiated_by,
                row_version: sql`row_version + 1`,
              })
              .where('id', 'in', toCancelIds)
              .execute();
            cancelledOutboundIntentsCount += toCancelIds.length;
          }
        }

        // Workspace-scoped stale M23.Internal_Outbox_Events (per-workspace FORCE RLS)
        const wsOutbox = await db
          .selectFrom('internal_outbox_events')
          .select(['id'])
          .where('tenant_id', '=', targetTenantId)
          .where('workspace_id', '=', wsId)
          .where('status', 'in', ['PENDING', 'RETRY_WAITING'])
          .where('created_at', '<=', backupPit)
          .execute();

        if (wsOutbox.length > 0) {
          if (parsed.dry_run) {
            pendingReapplyCount += wsOutbox.length;
          } else {
            const ids = wsOutbox.map((r) => r.id);
            await db
              .updateTable('internal_outbox_events')
              .set({
                status: 'CANCELLED_BY_DR_GATE',
                updated_at: new Date(),
                updated_by: parsed.initiated_by,
                row_version: sql`row_version + 1`,
              })
              .where('id', 'in', ids)
              .execute();
            cancelledInternalOutboxCount += ids.length;
          }
        }

        // Workspace-scoped expired/stale M24.Internal_Notifications -> EXPIRED_DR_SKIPPED (per-workspace FORCE RLS)
        const wsNotifs = await db
          .selectFrom('internal_notifications')
          .select(['id'])
          .where('tenant_id', '=', targetTenantId)
          .where('workspace_id', '=', wsId)
          .where('status', 'in', ['PENDING', 'DEFERRED_QUIET_HOURS'])
          .where((eb) =>
            eb.or([eb('expires_at', '<=', new Date()), eb('created_at', '<=', backupPit)]),
          )
          .execute();

        if (wsNotifs.length > 0) {
          if (parsed.dry_run) {
            pendingReapplyCount += wsNotifs.length;
          } else {
            const ids = wsNotifs.map((r) => r.id);
            await db
              .updateTable('internal_notifications')
              .set({
                status: 'EXPIRED_DR_SKIPPED',
                updated_at: new Date(),
                updated_by: parsed.initiated_by,
                row_version: sql`row_version + 1`,
              })
              .where('id', 'in', ids)
              .execute();
            cancelledInternalNotificationsCount += ids.length;
          }
        }
      });
    }

    const blocked = pendingReapplyCount > 0;
    return {
      restore_run_id: parsed.restore_run_id,
      gate_status: blocked ? 'BLOCKED' : 'PASSED',
      reapplied_erasure_count: reappliedErasureCount,
      reapplied_suppression_count: reappliedSuppressionCount,
      reapplied_consent_revokes_count: reappliedConsentRevokesCount,
      reapplied_legal_holds_count: reappliedLegalHoldsCount,
      reapplied_vendor_freezes_count: reappliedVendorFreezesCount,
      cancelled_outbound_intents_count: cancelledOutboundIntentsCount,
      cancelled_internal_outbox_count: cancelledInternalOutboxCount,
      cancelled_internal_notifications_count: cancelledInternalNotificationsCount,
      pending_reapply_count: pendingReapplyCount,
      hmac_keys_verified: true,
      blocked_reason: blocked ? 'PENDING_REAPPLY_NONZERO' : null,
      verified_at: nowIso,
    };
  }

  // --- Governance CRUD for /ops/security ---

  public async createEndpointSuppression(params: {
    ctx: ScopedDbContext;
    channel: Channel;
    rawEndpoint: string;
    reasonCode:
      | 'UNSUBSCRIBE'
      | 'CONSENT_REVOKED'
      | 'HARD_BOUNCE'
      | 'SOFT_BOUNCE_COOLDOWN'
      | 'SPAM_COMPLAINT'
      | 'REFUSED_CALLBACK'
      | 'MANUAL_DNC';
    source: string;
    purposeScope?: string[];
    scopeTenantWide?: boolean;
  }) {
    if (!params.ctx.workspaceId) {
      throw nonDisclosureNotFound(params.ctx.correlationId);
    }
    const workspaceId = params.ctx.workspaceId;
    const keyVer = this.runtimeConfig.hmacKeys.activeVersion;
    const key = this.runtimeConfig.hmacKeys.endpointLookup[keyVer] ?? 'sl00-v1';
    const canonical = canonicalizeEndpoint({ channel: params.channel, rawEndpoint: params.rawEndpoint });
    const hash = computeHmacSha256Hex(key, canonical);
    const masked = redactSensitiveText(params.rawEndpoint).slice(0, 120);

    return this.dbRunner.run(params.ctx, async ({ db }) => {
      const inserted = await db
        .insertInto('endpoint_suppressions')
        .values({
          tenant_id: params.ctx.tenantId,
          workspace_id: workspaceId,
          channel: params.channel,
          endpoint_lookup_hash: hash,
          hmac_key_version: keyVer,
          endpoint_masked: masked,
          scope_tenant_wide: params.scopeTenantWide ?? false,
          purpose_scope: JSON.stringify(params.purposeScope ?? ['ALL']),
          reason_code: params.reasonCode,
          source: params.source,
          status: 'ACTIVE',
          created_by: params.ctx.principalId,
          updated_by: params.ctx.principalId,
        })
        .returningAll()
        .executeTakeFirstOrThrow();

      if (this.c23Port) {
        await this.c23Port.publishInternalOutboxEvent({
          tenant_id: params.ctx.tenantId,
          workspace_id: workspaceId,
          lane: 'STANDARD_INTERACTIVE',
          aggregate_type: 'ENDPOINT_SUPPRESSION',
          aggregate_id: inserted.id,
          aggregate_version: 1,
          event_type: 'M20.EndpointSuppressed',
          envelope_schema_version: '1.1',
          contract_version: '1.0',
          payload_json: {
            suppression_id: inserted.id,
            parent_suppression_group_id: null,
            scope_tenant_wide: inserted.scope_tenant_wide,
            channel: params.channel,
            endpoint_lookup_hash: hash,
            hmac_key_version: keyVer,
            purpose_scope: params.purposeScope ?? ['ALL'],
            reason_code: params.reasonCode,
            effective_at: new Date(inserted.effective_at).toISOString(),
          },
          idempotency_key: `m20-supp-${inserted.id}`,
          correlation_id: params.ctx.correlationId,
          causation_id: null,
          available_at: null,
        });
      }

      return inserted;
    });
  }

  public async createLegalHold(params: {
    ctx: ScopedDbContext;
    holdCode: string;
    targetScopeType: C14ResourceType;
    targetId: string;
    holdReason: string;
    legalBasis: string;
    reviewDueAt: string;
  }) {
    return this.dbRunner.run(params.ctx, async ({ db }) => {
      const hold = await db
        .insertInto('legal_holds')
        .values({
          tenant_id: params.ctx.tenantId,
          workspace_id: params.ctx.workspaceId,
          hold_code: params.holdCode,
          target_scope_type: params.targetScopeType,
          target_id: params.targetId,
          hold_reason: redactSensitiveText(params.holdReason),
          legal_basis: params.legalBasis,
          status: 'ACTIVE',
          authority_user_id: params.ctx.principalId,
          review_due_at: new Date(params.reviewDueAt),
          created_by: params.ctx.principalId,
          updated_by: params.ctx.principalId,
        })
        .returningAll()
        .executeTakeFirstOrThrow();

      await db
        .insertInto('legal_hold_scope_registry')
        .values({
          tenant_id: params.ctx.tenantId,
          legal_hold_id: hold.id,
          target_scope_type: params.targetScopeType,
          target_id: params.targetId,
          target_workspace_id: params.ctx.workspaceId,
          hold_status: 'ACTIVE',
          active_legal_hold_ids: [hold.id],
          review_due_at: new Date(params.reviewDueAt),
          created_by: params.ctx.principalId,
          updated_by: params.ctx.principalId,
        })
        .onConflict((oc) =>
          oc
            .columns(['tenant_id', 'legal_hold_id', 'target_scope_type', 'target_id'])
            .doUpdateSet({ hold_status: 'ACTIVE', updated_at: new Date() }),
        )
        .execute();

      if (this.c23Port) {
        await this.c23Port.publishInternalOutboxEvent({
          tenant_id: params.ctx.tenantId,
          workspace_id: params.ctx.workspaceId,
          lane: 'STANDARD_INTERACTIVE',
          aggregate_type: 'LEGAL_HOLD',
          aggregate_id: hold.id,
          aggregate_version: 1,
          event_type: 'M20.LegalHoldChanged',
          envelope_schema_version: '1.1',
          contract_version: '1.0',
          payload_json: {
            legal_hold_id: hold.id,
            hold_code: hold.hold_code,
            target_scope_type: params.targetScopeType,
            target_id: params.targetId,
            status: 'ACTIVE',
            review_due_at: new Date(hold.review_due_at).toISOString(),
          },
          idempotency_key: `m20-hold-active-${hold.id}`,
          correlation_id: params.ctx.correlationId,
          causation_id: null,
          available_at: null,
        });
      }

      return hold;
    });
  }

  public async releaseLegalHold(params: { ctx: ScopedDbContext; legalHoldId: string }) {
    return this.dbRunner.run(params.ctx, async ({ db }) => {
      const updated = await db
        .updateTable('legal_holds')
        .set({
          status: 'RELEASED',
          released_at: new Date(),
          released_by: params.ctx.principalId,
          updated_at: new Date(),
          updated_by: params.ctx.principalId,
          row_version: sql`row_version + 1`,
        })
        .where('tenant_id', '=', params.ctx.tenantId)
        .where('id', '=', params.legalHoldId)
        .returningAll()
        .executeTakeFirst();

      if (!updated) {
        throw nonDisclosureNotFound(params.ctx.correlationId);
      }

      await db
        .updateTable('legal_hold_scope_registry')
        .set({
          hold_status: 'RELEASED',
          released_at: new Date(),
          active_legal_hold_ids: [],
          updated_at: new Date(),
          updated_by: params.ctx.principalId,
          row_version: sql`row_version + 1`,
        })
        .where('tenant_id', '=', params.ctx.tenantId)
        .where('legal_hold_id', '=', updated.id)
        .execute();

      if (this.c23Port) {
        await this.c23Port.publishInternalOutboxEvent({
          tenant_id: params.ctx.tenantId,
          workspace_id: params.ctx.workspaceId,
          lane: 'STANDARD_INTERACTIVE',
          aggregate_type: 'LEGAL_HOLD',
          aggregate_id: updated.id,
          aggregate_version: Number(updated.row_version),
          event_type: 'M20.LegalHoldChanged',
          envelope_schema_version: '1.1',
          contract_version: '1.0',
          payload_json: {
            legal_hold_id: updated.id,
            hold_code: updated.hold_code,
            target_scope_type: updated.target_scope_type,
            target_id: updated.target_id,
            status: 'RELEASED',
            review_due_at: new Date(updated.review_due_at).toISOString(),
          },
          idempotency_key: `m20-hold-released-${updated.id}-v${updated.row_version}`,
          correlation_id: params.ctx.correlationId,
          causation_id: null,
          available_at: null,
        });
      }

      return updated;
    });
  }

  public async recordDeletionLedgerEntry(params: {
    ctx: ScopedDbContext;
    subjectIdentifier: string;
    endpointHashes: string[];
    erasedScopes: string[];
    scopeTenantWide: boolean;
    privacyRequestId?: string | null;
  }) {
    const keyVer = this.runtimeConfig.hmacKeys.activeVersion;
    const delKey = this.runtimeConfig.hmacKeys.deletionLedger[keyVer] ?? 'sl00-del-v1';
    const subjectHmac = computeHmacSha256Hex(delKey, params.subjectIdentifier.normalize('NFKC'));

    return this.dbRunner.run(params.ctx, async ({ db }) => {
      const entry = await db
        .insertInto('deletion_ledger')
        .values({
          tenant_id: params.ctx.tenantId,
          workspace_id: params.scopeTenantWide ? null : params.ctx.workspaceId,
          privacy_request_id: params.privacyRequestId ?? null,
          scope_tenant_wide: params.scopeTenantWide,
          subject_hmac_sha256: subjectHmac,
          endpoint_hmac_hashes: JSON.stringify(params.endpointHashes),
          erased_scopes: JSON.stringify(params.erasedScopes),
          hmac_key_version: keyVer,
          executed_by: params.ctx.principalId,
          created_by: params.ctx.principalId,
          correlation_id: params.ctx.correlationId,
        })
        .returningAll()
        .executeTakeFirstOrThrow();

      if (this.c23Port) {
        await this.c23Port.publishInternalOutboxEvent({
          tenant_id: params.ctx.tenantId,
          workspace_id: params.scopeTenantWide ? null : params.ctx.workspaceId,
          lane: 'HEAVY_BATCH_BACKFILL',
          aggregate_type: 'PRIVACY_REQUEST',
          aggregate_id: params.privacyRequestId ?? entry.id,
          aggregate_version: 1,
          event_type: 'M20.SubjectErasureExecuted',
          envelope_schema_version: '1.1',
          contract_version: '1.0',
          payload_json: {
            privacy_request_id: params.privacyRequestId ?? entry.id,
            deletion_ledger_id: entry.id,
            subject_hmac_sha256: subjectHmac,
            erased_subject_refs: [],
            endpoint_hmac_hashes_by_version: params.endpointHashes.map((h) => ({
              hmac_key_version: keyVer,
              hash: h,
            })),
            hmac_key_version: keyVer,
            erased_scopes: params.erasedScopes,
            retained_legal_hold_scopes: [],
            scope_tenant_wide: params.scopeTenantWide,
          },
          idempotency_key: `m20-erasure-${entry.id}`,
          correlation_id: params.ctx.correlationId,
          causation_id: null,
          available_at: null,
        });
      }

      return entry;
    });
  }

  public async listPrivacySummary(ctx: ScopedDbContext) {
    return this.dbRunner.run(ctx, async ({ db }) => {
      const [legalHolds, privacyRequests, suppressions, deletionLedger] = await Promise.all([
        db.selectFrom('legal_holds').selectAll().orderBy('created_at', 'desc').limit(50).execute(),
        db
          .selectFrom('privacy_requests')
          .selectAll()
          .orderBy('created_at', 'desc')
          .limit(50)
          .execute(),
        ctx.workspaceId
          ? db
              .selectFrom('endpoint_suppressions')
              .selectAll()
              .orderBy('created_at', 'desc')
              .limit(50)
              .execute()
          : Promise.resolve([]),
        db
          .selectFrom('deletion_ledger')
          .selectAll()
          .orderBy('created_at', 'desc')
          .limit(50)
          .execute(),
      ]);
      return {
        legal_holds: legalHolds,
        privacy_requests: privacyRequests,
        endpoint_suppressions: suppressions,
        deletion_ledger: deletionLedger,
      };
    });
  }
}
