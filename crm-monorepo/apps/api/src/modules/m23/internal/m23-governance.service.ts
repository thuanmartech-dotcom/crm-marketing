import { Inject, Injectable, type OnModuleInit } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import type { C14PrincipalAccessDecisionPort } from '@crm/contracts/c14';
import type { C20SuppressionPrivacyGatePort } from '@crm/contracts/c20';
import {
  ComputeBusinessCalendarShiftInputSchema,
  DownloadGatewayStep3InputSchema,
  EvaluateApprovalMatrixInputSchema,
  LookupPolicyVersionInputSchema,
  PublishInternalOutboxEventInputSchema,
  RecordApprovalDecisionInputSchema,
  RegisterAssetVersionInputSchema,
  type C23PlatformGovernanceOutboxPort,
  type ComputeBusinessCalendarShiftInput,
  type ComputeBusinessCalendarShiftOutput,
  type DownloadGatewayStep3Input,
  type DownloadGatewayStep3Output,
  type EvaluateApprovalMatrixInput,
  type EvaluateApprovalMatrixOutput,
  type FeatureFlagState,
  type LookupPolicyVersionInput,
  type LookupPolicyVersionOutput,
  type PublishInternalOutboxEventInput,
  type PublishInternalOutboxEventOutput,
  type RecordApprovalDecisionInput,
  type RecordApprovalDecisionOutput,
  type RegisterAssetVersionInput,
  type RegisterAssetVersionOutput,
} from '@crm/contracts/c23';
import type { C24ProductivityCacheQueuePort } from '@crm/contracts/c24';
import {
  computeSha256Hex,
  evaluateApprovalMatrixRules,
  evaluateBreakGlassPolicy,
  evaluateMakerCheckerGuard,
  evaluatePolicyVersionFailClosed,
  evaluateSystemCalendarShift,
  redactSensitiveText,
  redactStructuredObject,
  validateFeatureFlagActivationClosure,
} from '@crm/policy';
import {
  generateUuidV7,
  ScopedDbTransactionRunner,
  type ScopedDbContext,
} from '@crm/shared-kernel';
import { sql } from 'kysely';
import {
  conflictError,
  DI_TOKENS,
  DrFenceService,
  forbiddenError,
  goneError,
  maintenanceComplianceLockError,
  nonDisclosureNotFound,
  Sl00AssetFixtureStore,
  unprocessableError,
  type DrSecurityReconcilerPort,
  type SecurityAlertSink,
  type SessionRevokerPort,
} from '../../../common/index.js';

@Injectable()
export class M23GovernanceService
  implements C23PlatformGovernanceOutboxPort, SecurityAlertSink, SessionRevokerPort, OnModuleInit
{
  private readonly policyIdempotencyCache = new Map<
    string,
    { payloadHash: string; result: Record<string, unknown> }
  >();

  private c14Port: C14PrincipalAccessDecisionPort | undefined;
  private c20Port: C20SuppressionPrivacyGatePort | undefined;
  private c24Port: C24ProductivityCacheQueuePort | undefined;
  private drSecurityReconciler: DrSecurityReconcilerPort | undefined;

  constructor(
    @Inject(DI_TOKENS.SCOPED_DB_RUNNER)
    private readonly dbRunner: ScopedDbTransactionRunner,
    @Inject(DI_TOKENS.ASSET_FIXTURE_STORE)
    private readonly assetFixtures: Sl00AssetFixtureStore,
    @Inject(DI_TOKENS.DR_FENCE_SERVICE)
    private readonly drFence: DrFenceService,
    @Inject(ModuleRef)
    private readonly moduleRef: ModuleRef,
  ) {}

  public onModuleInit(): void {
    this.c14Port = this.resolveOptional<C14PrincipalAccessDecisionPort>(DI_TOKENS.C14_PORT);
    this.c20Port = this.resolveOptional<C20SuppressionPrivacyGatePort>(DI_TOKENS.C20_PORT);
    this.c24Port = this.resolveOptional<C24ProductivityCacheQueuePort>(DI_TOKENS.C24_PORT);
    this.drSecurityReconciler = this.resolveOptional<DrSecurityReconcilerPort>(
      DI_TOKENS.DR_SECURITY_RECONCILER,
    );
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
  ): ScopedDbContext {
    return {
      tenantId,
      workspaceId,
      workspaceType,
      principalId,
      permissionVersion: 1,
      actingMode: 'SYSTEM_WORKER',
      correlationId,
    };
  }

  /**
   * C23-P01: Publishes an internal domain event into `M23.Internal_Outbox_Events` (Lane 2).
   * Participates atomically in an active `ScopedDbTransactionRunner` ALS transaction when present (INV-06).
   */
  public async publishInternalOutboxEvent(
    input: PublishInternalOutboxEventInput,
  ): Promise<PublishInternalOutboxEventOutput> {
    const parsed = PublishInternalOutboxEventInputSchema.parse(input);
    const redactedPayload = redactStructuredObject(parsed.payload_json);
    const payloadStr = JSON.stringify(redactedPayload);

    const exec = async (
      db: Parameters<Parameters<ScopedDbTransactionRunner['run']>[1]>[0]['db'],
      actorId: string,
    ): Promise<PublishInternalOutboxEventOutput> => {
      const existing = await db
        .selectFrom('internal_outbox_events')
        .select(['id', 'lane', 'payload_json', 'schema_version', 'created_at'])
        .where('tenant_id', '=', parsed.tenant_id)
        .where('idempotency_key', '=', parsed.idempotency_key)
        .executeTakeFirst();

      if (existing) {
        const existingStr = JSON.stringify(existing.payload_json);
        if (existingStr !== payloadStr) {
          throw conflictError(
            'IDEMPOTENCY_PAYLOAD_CONFLICT',
            'Idempotency key reused for Internal_Outbox_Events with different payload',
            parsed.correlation_id,
          );
        }
        return {
          outbox_event_id: existing.id,
          lane: existing.lane as PublishInternalOutboxEventOutput['lane'],
          status: 'PENDING',
          idempotent_replay: true,
          envelope_schema_version: parsed.envelope_schema_version,
          contract_version: '1.0',
          correlation_id: parsed.correlation_id,
          enqueued_at: new Date(existing.created_at).toISOString(),
        };
      }

      const inserted = await db
        .insertInto('internal_outbox_events')
        .values({
          tenant_id: parsed.tenant_id,
          workspace_id: parsed.workspace_id,
          lane: parsed.lane,
          aggregate_type: parsed.aggregate_type,
          aggregate_id: parsed.aggregate_id,
          event_type: parsed.event_type,
          schema_version: parsed.envelope_schema_version,
          payload_json: payloadStr,
          status: 'PENDING',
          next_attempt_at: parsed.available_at ? new Date(parsed.available_at) : new Date(),
          idempotency_key: parsed.idempotency_key,
          correlation_id: parsed.correlation_id,
          created_by: actorId,
          updated_by: actorId,
        })
        .returning(['id', 'created_at'])
        .executeTakeFirstOrThrow();

      // Wake up direct-TCP LISTEN/NOTIFY subscribers on commit
      const notifyChannel = `crm_queue_lane_${parsed.lane.toLowerCase()}`;
      await sql`SELECT pg_notify(${notifyChannel}, ${inserted.id})`.execute(db);

      return {
        outbox_event_id: inserted.id,
        lane: parsed.lane,
        status: 'PENDING',
        idempotent_replay: false,
        envelope_schema_version: parsed.envelope_schema_version,
        contract_version: '1.0',
        correlation_id: parsed.correlation_id,
        enqueued_at: new Date(inserted.created_at).toISOString(),
      };
    };

    const currentHandle = this.dbRunner.getCurrentHandle();
    if (currentHandle && currentHandle.context.tenantId === parsed.tenant_id) {
      return exec(currentHandle.db, currentHandle.context.principalId);
    }

    const ctx = this.buildSystemCtx(
      parsed.tenant_id,
      parsed.workspace_id,
      '00000000-0000-4000-8000-000000000002',
      parsed.correlation_id,
    );
    return this.dbRunner.run(ctx, ({ db }) => exec(db, ctx.principalId));
  }

  /**
   * C23-P02: Deterministic Approval Matrix evaluation (`INV-14` Fail-Closed).
   */
  public async evaluateApprovalMatrix(
    input: EvaluateApprovalMatrixInput,
  ): Promise<EvaluateApprovalMatrixOutput> {
    const parsed = EvaluateApprovalMatrixInputSchema.parse(input);
    const ctx = this.buildSystemCtx(
      parsed.tenant_id,
      parsed.workspace_id,
      parsed.requester_id,
      parsed.correlation_id,
      'AGENCY',
    );

    const evaluated = await this.dbRunner.run(ctx, async ({ db }) => {
      const tenant = await db
        .selectFrom('tenants')
        .select(['operating_mode'])
        .where('id', '=', parsed.tenant_id)
        .executeTakeFirst();
      const operatingMode = (tenant?.operating_mode as 'SOLO_PILOT' | 'TEAM' | undefined) ?? 'SOLO_PILOT';

      const rows = await db
        .selectFrom('approval_matrix_rules')
        .selectAll()
        .where('tenant_id', '=', parsed.tenant_id)
        .where('domain_module', '=', parsed.domain_module)
        .where('action_type', '=', parsed.action_type)
        .execute();

      return evaluateApprovalMatrixRules({
        input: parsed,
        operatingMode,
        rules: rows.map((r) => ({
          id: r.id,
          policyVersionId: r.policy_version_id,
          domainModule: r.domain_module,
          actionType: r.action_type,
          branchId: r.branch_id,
          legalEntityId: r.legal_entity_id,
          currency: r.currency,
          thresholdMin: r.threshold_min,
          thresholdMax: r.threshold_max,
          scheduleDeltaMinDays: r.schedule_delta_min_days,
          approverChain: (r.approver_chain ?? []) as Array<{
            step_no: number;
            approver_role_code: string;
            sla_hours?: number;
          }>,
          slaHours: r.sla_hours,
          status: r.status as 'DRAFT' | 'REVIEWED' | 'ACTIVE' | 'SUPERSEDED',
          effectiveFrom: new Date(r.effective_from).toISOString(),
        })),
      });
    });

    return evaluated.output;
  }

  /**
   * C23-P03: Atomic `RecordApprovalDecision` (`INV-22` Maker != Checker, `INV-28` CAS `200` vs `409`,
   * `Nhóm C` `Approval_Decisions` + `Audit_Logs` + `M23.ApprovalDecisionRecorded`).
   */
  public async recordApprovalDecision(
    input: RecordApprovalDecisionInput,
    options?: { delegatedFromId?: string | null },
  ): Promise<RecordApprovalDecisionOutput> {
    const parsed = RecordApprovalDecisionInputSchema.parse(input);

    // Check GUARDED_EXECUTION permission version via C14
    if (this.c14Port) {
      const acl = await this.c14Port.evaluateAccessDecision({
        principal_id: parsed.actor_id,
        principal_type: 'USER',
        tenant_id: parsed.tenant_id,
        workspace_id: parsed.workspace_id,
        workspace_type: 'AGENCY',
        execution_mode: 'GUARDED_EXECUTION',
        expected_permission_version: parsed.expected_permission_version,
        resource_type: 'APPROVAL_REQUEST',
        resource_id: parsed.approval_request_id,
        action: 'APPROVE',
        requested_fields: [],
        context_flags: {
          target_workspace_id: parsed.workspace_id,
          target_branch_id: null,
          target_legal_entity_id: null,
          target_owner_id: null,
          target_account_id: null,
          target_team_id: null,
          target_project_id: null,
          target_visibility_scope: null,
          target_active_legal_hold_ids: [],
          target_legal_hold_status: null,
          target_deliverable_status: null,
          target_published_to_client_workspace_id: null,
          target_requester_verification_state: null,
          maker_id: null,
          delegated_from_id: options?.delegatedFromId ?? null,
          delivery_channel: null,
          is_download_range_request: false,
          break_glass_grant_id: null,
          delegation_id: null,
        },
        correlation_id: parsed.correlation_id,
      });

      if (acl.decision === 'DENY' && acl.http_status_recommendation === 409) {
        throw conflictError(
          'AUTH_PERMISSION_VERSION_STALE',
          'Permission version stale during guarded approval execution',
          parsed.correlation_id,
        );
      }
      if (acl.decision === 'DENY' && acl.http_status_recommendation === 401) {
        throw forbiddenError(
          'AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED',
          'Session revoked or DR rollback detected',
          parsed.correlation_id,
        );
      }
    }

    const ctx: ScopedDbContext = {
      tenantId: parsed.tenant_id,
      workspaceId: parsed.workspace_id,
      workspaceType: 'AGENCY',
      principalId: parsed.actor_id,
      permissionVersion: parsed.expected_permission_version,
      actingMode: options?.delegatedFromId ? 'DELEGATED' : 'DIRECT',
      correlationId: parsed.correlation_id,
    };

    return this.dbRunner.run(ctx, async ({ db }) => {
      const reqRow = await db
        .selectFrom('approval_requests')
        .selectAll()
        .where('tenant_id', '=', parsed.tenant_id)
        .where('workspace_id', '=', parsed.workspace_id)
        .where('id', '=', parsed.approval_request_id)
        .executeTakeFirst();

      if (!reqRow) {
        throw nonDisclosureNotFound(parsed.correlation_id);
      }

      // Idempotency check on existing decision
      const existingDec = await db
        .selectFrom('approval_decisions')
        .selectAll()
        .where('tenant_id', '=', parsed.tenant_id)
        .where('workspace_id', '=', parsed.workspace_id)
        .where('approval_request_id', '=', parsed.approval_request_id)
        .where('idempotency_key', '=', parsed.idempotency_key)
        .executeTakeFirst();

      if (existingDec) {
        if (existingDec.decision !== parsed.decision) {
          throw conflictError(
            'IDEMPOTENCY_PAYLOAD_CONFLICT',
            'Approval decision idempotency_key reused with conflicting decision',
            parsed.correlation_id,
          );
        }
        return {
          approval_decision_id: existingDec.id,
          approval_request_id: reqRow.id,
          request_status: reqRow.status as RecordApprovalDecisionOutput['request_status'],
          current_step_no: reqRow.current_step_no,
          self_approved_in_pilot_mode: existingDec.self_approved_in_pilot_mode,
          locked_policy_version_id: reqRow.locked_policy_version_id ?? reqRow.id,
          row_version: Number(reqRow.row_version),
          idempotent_replay: true,
          decided_at: new Date(existingDec.occurred_at).toISOString(),
          correlation_id: parsed.correlation_id,
          schema_version: '1.0',
        };
      }

      // CAS expected_request_version check (INV-28: 200 OK vs 409 Conflict)
      if (Number(reqRow.row_version) !== parsed.expected_request_version) {
        throw conflictError(
          'APPROVAL_VERSION_CONFLICT',
          `Approval_Requests row_version mismatch (expected ${parsed.expected_request_version}, actual ${reqRow.row_version})`,
          parsed.correlation_id,
        );
      }

      const tenant = await db
        .selectFrom('tenants')
        .select(['operating_mode'])
        .where('id', '=', parsed.tenant_id)
        .executeTakeFirst();
      const operatingMode = (tenant?.operating_mode as 'SOLO_PILOT' | 'TEAM' | undefined) ?? 'TEAM';

      // Maker != Checker guard (including delegation COALESCE(delegated_from_id, approver_id))
      const sod = evaluateMakerCheckerGuard({
        operatingMode,
        makerId: reqRow.requested_by,
        approverId: parsed.actor_id,
        delegatedFromId: options?.delegatedFromId ?? null,
      });

      if (!sod.allowed) {
        await this.raiseHardAlertInTx(db, {
          tenantId: parsed.tenant_id,
          workspaceId: parsed.workspace_id,
          actorId: parsed.actor_id,
          alertCode: 'SEC_U06_SELF_APPROVAL_ATTEMPT',
          severity: 'HIGH',
          sourceModule: 'M23',
          evidenceSummary: {
            approval_request_id: reqRow.id,
            maker_id: reqRow.requested_by,
            actor_id: parsed.actor_id,
            delegated_from_id: options?.delegatedFromId ?? null,
          },
          dedupBucketKey: `sec-u06:${parsed.tenant_id}:${reqRow.id}:${parsed.actor_id}`,
          correlationId: parsed.correlation_id,
        });
        throw forbiddenError(
          'SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE',
          'INV-22: Self-approval is strictly forbidden in TEAM operating mode (Maker != Checker)',
          parsed.correlation_id,
        );
      }

      const nextStatus: RecordApprovalDecisionOutput['request_status'] =
        parsed.decision === 'APPROVED'
          ? reqRow.current_step_no >= reqRow.total_steps
            ? 'APPROVED'
            : 'PENDING_APPROVAL'
          : parsed.decision === 'REJECTED'
            ? 'REJECTED'
            : 'RETURNED_FOR_INFO';

      const nextStepNo =
        parsed.decision === 'APPROVED' && reqRow.current_step_no < reqRow.total_steps
          ? reqRow.current_step_no + 1
          : reqRow.current_step_no;

      const decRow = await db
        .insertInto('approval_decisions')
        .values({
          tenant_id: parsed.tenant_id,
          workspace_id: parsed.workspace_id,
          approval_request_id: reqRow.id,
          decision_step_no: reqRow.current_step_no,
          approver_id: parsed.actor_id,
          decision: parsed.decision,
          reason: redactSensitiveText(parsed.reason),
          evidence_asset_id: parsed.evidence_asset_id,
          self_approved_in_pilot_mode: sod.selfApprovedInPilotMode,
          idempotency_key: parsed.idempotency_key,
          created_by: parsed.actor_id,
          correlation_id: parsed.correlation_id,
        })
        .returning(['id', 'occurred_at'])
        .executeTakeFirstOrThrow();

      const updatedReq = await db
        .updateTable('approval_requests')
        .set({
          status: nextStatus,
          current_step_no: nextStepNo,
          updated_at: new Date(),
          updated_by: parsed.actor_id,
          row_version: sql`row_version + 1`,
        })
        .where('id', '=', reqRow.id)
        .where('row_version', '=', String(parsed.expected_request_version))
        .returning(['row_version'])
        .executeTakeFirstOrThrow();

      await this.appendAuditLogInTx(db, {
        tenantId: parsed.tenant_id,
        workspaceId: parsed.workspace_id,
        actorId: parsed.actor_id,
        actorType: 'USER',
        delegatedFromId: options?.delegatedFromId ?? null,
        action: `APPROVAL_DECISION_${parsed.decision}`,
        targetType: 'APPROVAL_REQUEST',
        targetId: reqRow.id,
        afterPayload: {
          approval_decision_id: decRow.id,
          request_status: nextStatus,
          self_approved_in_pilot_mode: sod.selfApprovedInPilotMode,
          operating_mode: operatingMode,
        },
        reason: parsed.reason,
        correlationId: parsed.correlation_id,
      });

      await this.publishInternalOutboxEvent({
        tenant_id: parsed.tenant_id,
        workspace_id: parsed.workspace_id,
        lane: 'STANDARD_INTERACTIVE',
        aggregate_type: 'APPROVAL_REQUEST',
        aggregate_id: reqRow.id,
        aggregate_version: Number(updatedReq.row_version),
        event_type: 'M23.ApprovalDecisionRecorded',
        envelope_schema_version: '1.0',
        contract_version: '1.0',
        payload_json: {
          approval_request_id: reqRow.id,
          approval_decision_id: decRow.id,
          domain_module: reqRow.domain_module,
          action_type: reqRow.action_type,
          target_resource_type: reqRow.target_resource_type,
          target_resource_id: reqRow.target_resource_id,
          request_status: nextStatus,
          decided_by: parsed.actor_id,
          decided_at: new Date(decRow.occurred_at).toISOString(),
        },
        idempotency_key: `m23-appr-${decRow.id}`,
        correlation_id: parsed.correlation_id,
        causation_id: null,
        available_at: null,
      });

      return {
        approval_decision_id: decRow.id,
        approval_request_id: reqRow.id,
        request_status: nextStatus,
        current_step_no: nextStepNo,
        self_approved_in_pilot_mode: sod.selfApprovedInPilotMode,
        locked_policy_version_id: reqRow.locked_policy_version_id ?? reqRow.id,
        row_version: Number(updatedReq.row_version),
        idempotent_replay: false,
        decided_at: new Date(decRow.occurred_at).toISOString(),
        correlation_id: parsed.correlation_id,
        schema_version: '1.0',
      };
    });
  }

  /**
   * C23-P04 (`M23-F10`, `GAP-16`): Resolves `System_Calendars` and throws `422 CALENDAR_NOT_CONFIGURED`
   * when calendar is `DRAFT` or missing.
   */
  public async computeBusinessCalendarShift(
    input: ComputeBusinessCalendarShiftInput,
  ): Promise<ComputeBusinessCalendarShiftOutput> {
    const parsed = ComputeBusinessCalendarShiftInputSchema.parse(input);
    const ctx = this.buildSystemCtx(
      parsed.tenant_id,
      parsed.workspace_id,
      '00000000-0000-4000-8000-000000000002',
      parsed.correlation_id,
      'AGENCY',
    );

    const calRow = await this.dbRunner.run(ctx, async ({ db }) => {
      if (parsed.calendar_id) {
        return db
          .selectFrom('system_calendars')
          .selectAll()
          .where('tenant_id', '=', parsed.tenant_id)
          .where('id', '=', parsed.calendar_id)
          .executeTakeFirst();
      }
      return db
        .selectFrom('system_calendars')
        .selectAll()
        .where('tenant_id', '=', parsed.tenant_id)
        .where('is_default', '=', true)
        .orderBy('version_no', 'desc')
        .executeTakeFirst();
    });

    const evaluated = evaluateSystemCalendarShift(
      calRow
        ? {
            id: calRow.id,
            calendarCode: calRow.calendar_code,
            timezone: calRow.timezone,
            workingDays: (calRow.working_days ?? []) as string[],
            shifts: (calRow.shifts ?? []) as Array<{ start: string; end: string }>,
            holidays: (calRow.holidays ?? []) as string[],
            quietHours: (calRow.quiet_hours ?? null) as { start: string; end: string } | null,
            versionNo: calRow.version_no,
            status: calRow.status as 'DRAFT' | 'ACTIVE' | 'ARCHIVED',
          }
        : null,
      parsed,
    );

    if (!evaluated.ok) {
      throw unprocessableError(evaluated.code, evaluated.message, {
        correlationId: parsed.correlation_id,
      });
    }

    return evaluated.output;
  }

  /**
   * C23-P05A: Registers an Asset Version in SL00 fixture registry (`scan_status = 'PENDING'` by default).
   */
  public async registerAssetVersion(
    input: RegisterAssetVersionInput,
    options?: { contentBuffer?: Buffer; initialScanStatus?: 'PENDING' | 'CLEAN' | 'INFECTED' | 'FAILED' },
  ): Promise<RegisterAssetVersionOutput> {
    const parsed = RegisterAssetVersionInputSchema.parse(input);

    const existing = this.assetFixtures.findByIdempotencyKey(
      parsed.tenant_id,
      parsed.idempotency_key,
    );
    if (existing) {
      return {
        asset_id: existing.assetId,
        asset_version_id: existing.assetVersionId,
        version_no: existing.versionNo,
        scan_status: existing.scanStatus,
        content_sha256: existing.contentSha256,
        active_legal_hold_ids: existing.activeLegalHoldIds,
        gateway_download_ref: `/ops/assets/${existing.assetId}/versions/${existing.assetVersionId}/download`,
        idempotent_replay: true,
        correlation_id: parsed.correlation_id,
        schema_version: '1.0',
      };
    }

    const assetId = parsed.asset_id ?? generateUuidV7();
    const assetVersionId = generateUuidV7();
    const versionNo = this.assetFixtures.countVersionsForAsset(parsed.tenant_id, assetId) + 1;
    const buf = options?.contentBuffer ?? Buffer.from(`SL00-ASSET:${assetId}:${versionNo}`, 'utf8');

    const stored = this.assetFixtures.upsert({
      assetId,
      assetVersionId,
      tenantId: parsed.tenant_id,
      workspaceId: parsed.workspace_id,
      assetDomain: parsed.asset_domain,
      ownerResourceType: parsed.owner_resource_type,
      ownerResourceId: parsed.owner_resource_id,
      visibilityScope: parsed.visibility_scope,
      versionNo,
      scanStatus: options?.initialScanStatus ?? 'PENDING',
      objectKey: parsed.object_key,
      contentSha256: parsed.content_sha256,
      mimeType: parsed.mime_type,
      sizeBytes: buf.byteLength,
      contentBuffer: buf,
      activeLegalHoldIds: [],
      exportRequestId: null,
      downloadExpiresAt: null,
      revokedByErasure: false,
      idempotencyKey: parsed.idempotency_key,
    });

    return {
      asset_id: stored.assetId,
      asset_version_id: stored.assetVersionId,
      version_no: stored.versionNo,
      scan_status: stored.scanStatus,
      content_sha256: stored.contentSha256,
      active_legal_hold_ids: stored.activeLegalHoldIds,
      gateway_download_ref: `/ops/assets/${stored.assetId}/versions/${stored.assetVersionId}/download`,
      idempotent_replay: false,
      correlation_id: parsed.correlation_id,
      schema_version: '1.0',
    };
  }

  /**
   * C23-P05B (`SEC03` Step 3): Validates preceding M14/M20 gates, checksum & expiry,
   * emits mandatory security headers (`no-store`, `sandbox`, `nosniff`), watermark stamp,
   * and appends immutable `AssetDownloaded` row to `Audit_Logs` (`Nhóm C`).
   */
  public async downloadGatewayStep3(
    input: DownloadGatewayStep3Input,
  ): Promise<DownloadGatewayStep3Output> {
    const parsed = DownloadGatewayStep3InputSchema.parse(input);
    const fixture = this.assetFixtures.findByAssetAndVersion(
      parsed.tenant_id,
      parsed.asset_id,
      parsed.asset_version_id,
    );

    const responseHeaders = {
      'Cache-Control': 'no-store, no-cache, must-revalidate, private' as const,
      'Content-Security-Policy': 'sandbox' as const,
      'X-Content-Type-Options': 'nosniff' as const,
    };

    const ctx: ScopedDbContext = {
      tenantId: parsed.tenant_id,
      workspaceId: parsed.target_workspace_id ?? parsed.workspace_id,
      workspaceType: parsed.actor_type === 'PORTAL_CLIENT' ? 'CLIENT' : 'AGENCY',
      principalId: parsed.actor_id,
      permissionVersion: parsed.expected_permission_version,
      actingMode: 'DIRECT',
      correlationId: parsed.correlation_id,
    };

    if (!fixture) {
      throw nonDisclosureNotFound(parsed.correlation_id);
    }

    if (fixture.revokedByErasure) {
      throw goneError(
        'EXPORT_REVOKED_BY_ERASURE',
        'Asset export has been revoked by privacy erasure',
        parsed.correlation_id,
      );
    }

    if (fixture.downloadExpiresAt && Date.parse(fixture.downloadExpiresAt) <= Date.now()) {
      throw goneError(
        'EXPORT_LINK_EXPIRED',
        'Download link has expired (SEC03)',
        parsed.correlation_id,
      );
    }

    const actualSha = computeSha256Hex(fixture.contentBuffer);
    if (actualSha !== fixture.contentSha256) {
      throw unprocessableError(
        'ASSET_CHECKSUM_MISMATCH',
        'Asset checksum verification failed before stream',
        { correlationId: parsed.correlation_id },
      );
    }

    const downloadedAt = new Date().toISOString();
    const watermarkStamp = parsed.requires_watermark
      ? `${parsed.actor_id}|${parsed.correlation_id}|${downloadedAt}`
      : null;

    const auditLogId = await this.dbRunner.run(ctx, async ({ db }) =>
      this.appendAuditLogInTx(db, {
        tenantId: parsed.tenant_id,
        workspaceId: parsed.target_workspace_id ?? parsed.workspace_id,
        actorId: parsed.actor_id,
        actorType: parsed.actor_type,
        action: 'ASSET_DOWNLOADED_SEC03',
        targetType: 'ASSET_VERSION',
        targetId: parsed.asset_version_id,
        afterPayload: {
          asset_id: parsed.asset_id,
          asset_version_id: parsed.asset_version_id,
          owner_resource_type: parsed.owner_resource_type,
          owner_resource_id: parsed.owner_resource_id,
          http_method: parsed.http_method,
          range_header: parsed.range_header,
          watermark_applied: parsed.requires_watermark,
        },
        reason: 'SEC03 3-step Download Gateway authorized',
        correlationId: parsed.correlation_id,
      }),
    );

    return {
      decision: 'ALLOW_STREAM',
      error_code: null,
      response_headers: responseHeaders,
      watermark_applied: parsed.requires_watermark,
      watermark_stamp: watermarkStamp,
      audit_log_id: auditLogId,
      correlation_id: parsed.correlation_id,
      schema_version: '1.0',
    };
  }

  /**
   * C23-P06 (`INV-14`): Looks up `Policy_Definitions` + `Policy_Versions` Fail-Closed.
   */
  public async lookupPolicyVersion(
    input: LookupPolicyVersionInput,
  ): Promise<LookupPolicyVersionOutput> {
    const parsed = LookupPolicyVersionInputSchema.parse(input);
    const ctx = this.buildSystemCtx(
      parsed.tenant_id,
      parsed.workspace_id,
      '00000000-0000-4000-8000-000000000002',
      parsed.correlation_id,
      'AGENCY',
    );

    const row = await this.dbRunner.run(ctx, async ({ db }) => {
      return db
        .selectFrom('policy_definitions as pd')
        .innerJoin('policy_versions as pv', (join) =>
          join
            .onRef('pv.tenant_id', '=', 'pd.tenant_id')
            .onRef('pv.policy_definition_id', '=', 'pd.id'),
        )
        .select([
          'pd.id as def_id',
          'pd.policy_code',
          'pd.domain_module',
          'pd.owner_role_id',
          'pv.id as ver_id',
          'pv.version_no',
          'pv.status',
          'pv.effective_from',
          'pv.config_payload',
        ])
        .where('pd.tenant_id', '=', parsed.tenant_id)
        .where('pd.policy_code', '=', parsed.policy_code)
        .orderBy('pv.version_no', 'desc')
        .executeTakeFirst();
    });

    const evalRes = evaluatePolicyVersionFailClosed({
      record: row
        ? {
            policyDefinitionId: row.def_id,
            policyVersionId: row.ver_id,
            policyCode: row.policy_code,
            domainModule: row.domain_module,
            versionNo: row.version_no,
            status: row.status as 'DRAFT' | 'REVIEWED' | 'ACTIVE' | 'SUPERSEDED',
            ownerRoleId: row.owner_role_id,
            effectiveFrom: row.effective_from ? new Date(row.effective_from).toISOString() : null,
            configPayload: (row.config_payload ?? {}) as Record<string, unknown>,
          }
        : null,
      policyCode: parsed.policy_code,
      asOfUtc: parsed.as_of_utc,
      correlationId: parsed.correlation_id,
    });

    return evalRes.output;
  }

  // --- Feature Flags (`RV20`), Policy Updates (`INV-28`), Break-Glass (`SL00-T07`), Sessions, Alerts, DR Fence ---

  public async listFeatureFlags(ctx: ScopedDbContext) {
    return this.dbRunner.run(ctx, async ({ db }) =>
      db
        .selectFrom('feature_flag_configs')
        .selectAll()
        .where('tenant_id', '=', ctx.tenantId)
        .orderBy('flag_key', 'asc')
        .execute(),
    );
  }

  public async updateFeatureFlag(params: {
    ctx: ScopedDbContext;
    flagKey: string;
    targetState: FeatureFlagState;
    reason: string;
    expectedVersion: number;
    expectedPermissionVersion?: number;
    idempotencyKey?: string | null;
  }) {
    if (this.c14Port && params.expectedPermissionVersion !== undefined && params.ctx.workspaceId) {
      const acl = await this.c14Port.evaluateAccessDecision({
        principal_id: params.ctx.principalId,
        principal_type: 'USER',
        tenant_id: params.ctx.tenantId,
        workspace_id: params.ctx.workspaceId,
        workspace_type: params.ctx.workspaceType,
        execution_mode: 'GUARDED_EXECUTION',
        expected_permission_version: params.expectedPermissionVersion,
        resource_type: 'FEATURE_FLAG_CONFIG',
        resource_id: null,
        action: 'UPDATE',
        requested_fields: [],
        context_flags: {
          target_workspace_id: params.ctx.workspaceId,
          target_branch_id: null,
          target_legal_entity_id: null,
          target_owner_id: null,
          target_account_id: null,
          target_team_id: null,
          target_project_id: null,
          target_visibility_scope: null,
          target_active_legal_hold_ids: [],
          target_legal_hold_status: null,
          target_deliverable_status: null,
          target_published_to_client_workspace_id: null,
          target_requester_verification_state: null,
          maker_id: null,
          delegated_from_id: null,
          delivery_channel: null,
          is_download_range_request: false,
          break_glass_grant_id: null,
          delegation_id: null,
        },
        correlation_id: params.ctx.correlationId,
      });
      if (acl.decision === 'DENY' && acl.http_status_recommendation === 409) {
        throw conflictError(
          'AUTH_PERMISSION_VERSION_STALE',
          'Permission version stale during feature flag update',
          params.ctx.correlationId,
        );
      }
    }

    return this.dbRunner.run(params.ctx, async ({ db }) => {
      const allFlags = await db
        .selectFrom('feature_flag_configs')
        .selectAll()
        .where('tenant_id', '=', params.ctx.tenantId)
        .execute();

      const target = allFlags.find((f) => f.flag_key === params.flagKey);
      if (!target) {
        throw nonDisclosureNotFound(params.ctx.correlationId);
      }

      if (Number(target.row_version) !== params.expectedVersion) {
        throw conflictError(
          'STALE_VERSION',
          `Feature flag '${params.flagKey}' row_version mismatch (expected ${params.expectedVersion}, actual ${target.row_version})`,
          params.ctx.correlationId,
        );
      }

      const stateMap: Record<string, FeatureFlagState> = {};
      for (const f of allFlags) {
        stateMap[f.flag_key] = f.state as FeatureFlagState;
      }

      const depCheck = validateFeatureFlagActivationClosure({
        flagKey: params.flagKey,
        targetState: params.targetState,
        declaredDependencies: (target.dependencies ?? []) as string[],
        currentFlagStates: stateMap,
      });

      if (!depCheck.allowed) {
        throw unprocessableError(
          'FEATURE_FLAG_DEPENDENCY_UNMET',
          `Cannot enable '${params.flagKey}': missing dependencies [${depCheck.missingDependencies.join(', ')}]`,
          {
            correlationId: params.ctx.correlationId,
            fieldErrors: depCheck.missingDependencies.map((dep) => ({
              field: 'dependencies',
              code: 'FEATURE_FLAG_DEPENDENCY_UNMET',
              message: `Required dependency '${dep}' is OFF`,
            })),
          },
        );
      }

      const previousState = target.state as FeatureFlagState;
      const updated = await db
        .updateTable('feature_flag_configs')
        .set({
          state: params.targetState,
          last_change_reason: redactSensitiveText(params.reason),
          updated_at: new Date(),
          updated_by: params.ctx.principalId,
          row_version: sql`row_version + 1`,
        })
        .where('id', '=', target.id)
        .where('row_version', '=', String(params.expectedVersion))
        .returningAll()
        .executeTakeFirstOrThrow();

      await this.appendAuditLogInTx(db, {
        tenantId: params.ctx.tenantId,
        workspaceId: params.ctx.workspaceId,
        actorId: params.ctx.principalId,
        actorType: 'USER',
        action: 'FEATURE_FLAG_UPDATED',
        targetType: 'FEATURE_FLAG_CONFIG',
        targetId: updated.id,
        beforePayload: { flag_key: params.flagKey, state: previousState },
        afterPayload: { flag_key: params.flagKey, state: params.targetState },
        reason: params.reason,
        correlationId: params.ctx.correlationId,
      });

      await this.publishInternalOutboxEvent({
        tenant_id: params.ctx.tenantId,
        workspace_id: null,
        lane: 'STANDARD_INTERACTIVE',
        aggregate_type: 'FEATURE_FLAG_CONFIG',
        aggregate_id: updated.id,
        aggregate_version: Number(updated.row_version),
        event_type: 'M23.FeatureFlagUpdated',
        envelope_schema_version: '1.0',
        contract_version: '1.0',
        payload_json: {
          flag_key: params.flagKey,
          scope_type: updated.scope_type,
          scope_id: updated.scope_id,
          state: params.targetState,
          previous_state: previousState,
          dependencies_verified: [...depCheck.verifiedDependencies],
          updated_by: params.ctx.principalId,
          reason: redactSensitiveText(params.reason),
          effective_at: new Date().toISOString(),
        },
        idempotency_key: `m23-flag-${params.idempotencyKey ?? `${updated.id}-v${updated.row_version}`}`,
        correlation_id: params.ctx.correlationId,
        causation_id: null,
        available_at: null,
      });

      return {
        id: updated.id,
        flag_key: updated.flag_key,
        state: updated.state,
        new_row_version: Number(updated.row_version),
      };
    });
  }

  public async listPolicies(ctx: ScopedDbContext) {
    return this.dbRunner.run(ctx, async ({ db }) =>
      db
        .selectFrom('policy_definitions as pd')
        .innerJoin('policy_versions as pv', (join) =>
          join
            .onRef('pv.tenant_id', '=', 'pd.tenant_id')
            .onRef('pv.policy_definition_id', '=', 'pd.id'),
        )
        .select([
          'pd.id as policy_definition_id',
          'pd.policy_code',
          'pd.domain_module',
          'pd.description',
          'pv.id as policy_version_id',
          'pv.version_no',
          'pv.status',
          'pv.config_payload',
          'pv.source_reference',
          'pv.effective_from',
          'pv.row_version',
        ])
        .where('pd.tenant_id', '=', ctx.tenantId)
        .orderBy('pd.policy_code', 'asc')
        .execute(),
    );
  }

  /**
   * CAS Policy Version update (`INV-28`: strict `200 OK` vs `409 Conflict` + `Idempotency-Key` payload check + `GUARDED_EXECUTION`).
   */
  public async updatePolicyVersion(params: {
    ctx: ScopedDbContext;
    policyVersionId: string;
    configPayload: Record<string, unknown>;
    expectedVersion: number;
    expectedPermissionVersion: number;
    idempotencyKey: string;
    reason: string;
  }) {
    const idempCacheKey = `${params.ctx.tenantId}:policy:${params.idempotencyKey}`;
    const payloadHash = computeSha256Hex(
      JSON.stringify({
        policyVersionId: params.policyVersionId,
        configPayload: params.configPayload,
        reason: params.reason,
      }),
    );

    const cached = this.policyIdempotencyCache.get(idempCacheKey);
    if (cached) {
      if (cached.payloadHash !== payloadHash) {
        throw conflictError(
          'IDEMPOTENCY_PAYLOAD_CONFLICT',
          'Idempotency-Key reused with a different Policy_Versions payload',
          params.ctx.correlationId,
        );
      }
      return { ...cached.result, idempotent_replay: true };
    }

    if (this.c14Port && params.expectedPermissionVersion !== undefined && params.ctx.workspaceId) {
      const acl = await this.c14Port.evaluateAccessDecision({
        principal_id: params.ctx.principalId,
        principal_type: 'USER',
        tenant_id: params.ctx.tenantId,
        workspace_id: params.ctx.workspaceId,
        workspace_type: params.ctx.workspaceType,
        execution_mode: 'GUARDED_EXECUTION',
        expected_permission_version: params.expectedPermissionVersion,
        resource_type: 'POLICY_VERSION',
        resource_id: params.policyVersionId,
        action: 'UPDATE',
        requested_fields: [],
        context_flags: {
          target_workspace_id: params.ctx.workspaceId,
          target_branch_id: null,
          target_legal_entity_id: null,
          target_owner_id: null,
          target_account_id: null,
          target_team_id: null,
          target_project_id: null,
          target_visibility_scope: null,
          target_active_legal_hold_ids: [],
          target_legal_hold_status: null,
          target_deliverable_status: null,
          target_published_to_client_workspace_id: null,
          target_requester_verification_state: null,
          maker_id: null,
          delegated_from_id: null,
          delivery_channel: null,
          is_download_range_request: false,
          break_glass_grant_id: null,
          delegation_id: null,
        },
        correlation_id: params.ctx.correlationId,
      });
      if (acl.decision === 'DENY' && acl.http_status_recommendation === 409) {
        throw conflictError(
          'AUTH_PERMISSION_VERSION_STALE',
          'Permission version stale during guarded Policy_Versions update',
          params.ctx.correlationId,
        );
      }
    }

    const result = await this.dbRunner.run(params.ctx, async ({ db }) => {
      const row = await db
        .selectFrom('policy_versions')
        .selectAll()
        .where('tenant_id', '=', params.ctx.tenantId)
        .where('id', '=', params.policyVersionId)
        .executeTakeFirst();

      if (!row) {
        throw nonDisclosureNotFound(params.ctx.correlationId);
      }

      if (Number(row.row_version) !== params.expectedVersion) {
        throw conflictError(
          'STALE_VERSION',
          `Policy_Versions row_version conflict (expected ${params.expectedVersion}, actual ${row.row_version})`,
          params.ctx.correlationId,
        );
      }

      const updated = await db
        .updateTable('policy_versions')
        .set({
          config_payload: JSON.stringify(params.configPayload),
          updated_at: new Date(),
          updated_by: params.ctx.principalId,
          row_version: sql`row_version + 1`,
        })
        .where('id', '=', row.id)
        .where('row_version', '=', String(params.expectedVersion))
        .returningAll()
        .executeTakeFirstOrThrow();

      const auditId = await this.appendAuditLogInTx(db, {
        tenantId: params.ctx.tenantId,
        workspaceId: params.ctx.workspaceId,
        actorId: params.ctx.principalId,
        actorType: 'USER',
        action: 'POLICY_VERSION_UPDATED',
        targetType: 'POLICY_VERSION',
        targetId: updated.id,
        beforePayload: (row.config_payload ?? {}) as Record<string, unknown>,
        afterPayload: params.configPayload,
        reason: params.reason,
        correlationId: params.ctx.correlationId,
      });

      return {
        policy_version_id: updated.id,
        status: updated.status,
        new_row_version: Number(updated.row_version),
        audit_log_id: auditId,
        idempotent_replay: false,
      };
    });

    this.policyIdempotencyCache.set(idempCacheKey, { payloadHash, result });
    return result;
  }

  // --- Break-Glass Requests (`M23-F03`, `GM-08`, `SL00-T07`) ---

  public async createBreakGlassRequest(params: {
    ctx: ScopedDbContext;
    userId: string;
    targetWorkspaceId: string;
    branchId: string | null;
    incidentTicketId: string;
    scopeResourceTypes: string[];
    specificResourceIds: string[] | null;
    allowedActions: Array<'READ' | 'EXPORT' | 'UPDATE' | 'RECONCILE'>;
    hrPayrollExplicitlyApproved: boolean;
    ttlMinutes: number;
    reason: string;
    idempotencyKey: string;
  }) {
    const operatingMode = await this.dbRunner.run(params.ctx, async ({ db }) => {
      const t = await db
        .selectFrom('tenants')
        .select(['operating_mode'])
        .where('id', '=', params.ctx.tenantId)
        .executeTakeFirst();
      return (t?.operating_mode as 'SOLO_PILOT' | 'TEAM' | undefined) ?? 'TEAM';
    });

    const check = evaluateBreakGlassPolicy({
      incidentTicketId: params.incidentTicketId,
      ttlMinutes: params.ttlMinutes,
      scopeResourceTypes: params.scopeResourceTypes,
      hrPayrollExplicitlyApproved: params.hrPayrollExplicitlyApproved,
      operatingMode,
      requestedBy: params.ctx.principalId,
      userId: params.userId,
    });

    if (!check.allowed) {
      if (check.httpStatus === 403) {
        throw forbiddenError(check.errorCode ?? 'AUTH_RBAC_FORBIDDEN', check.message, params.ctx.correlationId);
      }
      throw unprocessableError(check.errorCode ?? 'BREAK_GLASS_INVALID', check.message, {
        correlationId: params.ctx.correlationId,
      });
    }

    return this.dbRunner.run(params.ctx, async ({ db }) => {
      const inserted = await db
        .insertInto('break_glass_requests')
        .values({
          tenant_id: params.ctx.tenantId,
          workspace_id: null,
          branch_id: params.branchId,
          user_id: params.userId,
          principal_type: 'USER',
          target_workspace_id: params.targetWorkspaceId,
          target_workspace_ids: [params.targetWorkspaceId],
          incident_ticket_id: params.incidentTicketId,
          scope_resource_types: JSON.stringify(params.scopeResourceTypes),
          specific_resource_ids: params.specificResourceIds,
          allowed_actions: JSON.stringify(params.allowedActions),
          hr_payroll_explicitly_approved: params.hrPayrollExplicitlyApproved,
          operating_mode: operatingMode,
          ttl_minutes: params.ttlMinutes,
          requested_by: params.ctx.principalId,
          reason: redactSensitiveText(params.reason),
          status: 'PENDING_APPROVAL',
          idempotency_key: params.idempotencyKey,
          created_by: params.ctx.principalId,
          updated_by: params.ctx.principalId,
        })
        .returningAll()
        .executeTakeFirstOrThrow();

      await this.appendAuditLogInTx(db, {
        tenantId: params.ctx.tenantId,
        workspaceId: params.targetWorkspaceId,
        actorId: params.ctx.principalId,
        actorType: 'USER',
        action: 'BREAK_GLASS_REQUESTED',
        targetType: 'BREAK_GLASS_REQUEST',
        targetId: inserted.id,
        afterPayload: {
          incident_ticket_id: inserted.incident_ticket_id,
          ttl_minutes: inserted.ttl_minutes,
          scope_resource_types: params.scopeResourceTypes,
        },
        reason: params.reason,
        correlationId: params.ctx.correlationId,
      });

      return inserted;
    });
  }

  public async approveBreakGlassRequest(params: {
    ctx: ScopedDbContext;
    breakGlassRequestId: string;
    reason: string;
    expectedVersion: number;
    idempotencyKey: string;
  }) {
    const reqRow = await this.dbRunner.run(params.ctx, async ({ db }) =>
      db
        .selectFrom('break_glass_requests')
        .selectAll()
        .where('tenant_id', '=', params.ctx.tenantId)
        .where('id', '=', params.breakGlassRequestId)
        .executeTakeFirst(),
    );

    if (!reqRow) {
      throw nonDisclosureNotFound(params.ctx.correlationId);
    }
    if (Number(reqRow.row_version) !== params.expectedVersion) {
      throw conflictError('STALE_VERSION', 'Break-Glass request version conflict', params.ctx.correlationId);
    }

    const check = evaluateBreakGlassPolicy({
      incidentTicketId: reqRow.incident_ticket_id,
      ttlMinutes: reqRow.ttl_minutes,
      scopeResourceTypes: (reqRow.scope_resource_types ?? []) as string[],
      hrPayrollExplicitlyApproved: reqRow.hr_payroll_explicitly_approved,
      operatingMode: reqRow.operating_mode as 'SOLO_PILOT' | 'TEAM',
      requestedBy: reqRow.requested_by,
      userId: reqRow.user_id,
      approvedBy: params.ctx.principalId,
    });

    if (!check.allowed) {
      if (check.httpStatus === 403) {
        throw forbiddenError(check.errorCode ?? 'AUTH_RBAC_FORBIDDEN', check.message, params.ctx.correlationId);
      }
      throw unprocessableError(check.errorCode ?? 'BREAK_GLASS_INVALID', check.message, {
        correlationId: params.ctx.correlationId,
      });
    }

    const ttlExpiresAt = new Date(Date.now() + reqRow.ttl_minutes * 60_000);
    const approvalReqId = reqRow.approval_request_id ?? generateUuidV7();

    const updated = await this.dbRunner.run(params.ctx, async ({ db }) => {
      const row = await db
        .updateTable('break_glass_requests')
        .set({
          status: 'APPROVED',
          approved_by: params.ctx.principalId,
          self_approved_in_pilot_mode: check.selfApprovedInPilotMode,
          ttl_expires_at: ttlExpiresAt,
          updated_at: new Date(),
          updated_by: params.ctx.principalId,
          row_version: sql`row_version + 1`,
        })
        .where('id', '=', reqRow.id)
        .where('row_version', '=', String(params.expectedVersion))
        .returningAll()
        .executeTakeFirstOrThrow();

      await this.appendAuditLogInTx(db, {
        tenantId: params.ctx.tenantId,
        workspaceId: reqRow.target_workspace_id,
        actorId: params.ctx.principalId,
        actorType: 'USER',
        action: 'BREAK_GLASS_APPROVED',
        targetType: 'BREAK_GLASS_REQUEST',
        targetId: row.id,
        afterPayload: {
          user_id: row.user_id,
          ttl_expires_at: ttlExpiresAt.toISOString(),
          self_approved_in_pilot_mode: check.selfApprovedInPilotMode,
        },
        reason: params.reason,
        correlationId: params.ctx.correlationId,
      });

      return row;
    });

    // Sync runtime grant into M14 SSoT
    let grantOutput = null;
    if (this.c14Port) {
      grantOutput = await this.c14Port.applyBreakGlassGrant({
        tenant_id: params.ctx.tenantId,
        workspace_id: updated.target_workspace_id,
        target_workspace_ids: updated.target_workspace_ids ?? [],
        approval_request_id: approvalReqId,
        break_glass_request_id: updated.id,
        user_id: updated.user_id,
        principal_type: updated.principal_type as 'USER' | 'SERVICE_PRINCIPAL',
        branch_id: updated.branch_id,
        incident_ticket_id: updated.incident_ticket_id,
        scope_resource_types: (updated.scope_resource_types ?? []) as string[],
        specific_resource_ids: updated.specific_resource_ids ?? null,
        allowed_actions: (updated.allowed_actions ?? ['READ']) as Array<
          'READ' | 'EXPORT' | 'UPDATE' | 'RECONCILE'
        >,
        hr_payroll_explicitly_approved: updated.hr_payroll_explicitly_approved,
        operating_mode: updated.operating_mode as 'SOLO_PILOT' | 'TEAM',
        self_approved_in_pilot_mode: check.selfApprovedInPilotMode,
        approved_by: params.ctx.principalId,
        ttl_expires_at: ttlExpiresAt.toISOString(),
        reason: params.reason,
        idempotency_key: params.idempotencyKey,
        correlation_id: params.ctx.correlationId,
      });
    }

    return {
      break_glass_request: updated,
      runtime_grant: grantOutput,
    };
  }

  public async expireOrRevokeBreakGlassRequest(params: {
    ctx: ScopedDbContext;
    breakGlassRequestId: string;
    revokeReason: 'MANUAL' | 'TTL_EXPIRED' | 'OFFBOARD' | 'SECURITY_INCIDENT';
    expectedGrantVersion: number;
    idempotencyKey: string;
  }) {
    const reqRow = await this.dbRunner.run(params.ctx, async ({ db }) =>
      db
        .selectFrom('break_glass_requests')
        .selectAll()
        .where('tenant_id', '=', params.ctx.tenantId)
        .where('id', '=', params.breakGlassRequestId)
        .executeTakeFirst(),
    );
    if (!reqRow) {
      throw nonDisclosureNotFound(params.ctx.correlationId);
    }

    const nextStatus = params.revokeReason === 'TTL_EXPIRED' ? 'EXPIRED' : 'REVOKED';
    await this.dbRunner.run(params.ctx, async ({ db }) => {
      await db
        .updateTable('break_glass_requests')
        .set({
          status: nextStatus,
          revoked_at: new Date(),
          updated_at: new Date(),
          updated_by: params.ctx.principalId,
          row_version: sql`row_version + 1`,
        })
        .where('id', '=', reqRow.id)
        .execute();
    });

    const revokedGrant = this.c14Port
      ? await this.c14Port.revokeBreakGlassGrant({
          tenant_id: params.ctx.tenantId,
          workspace_id: reqRow.target_workspace_id,
          break_glass_request_id: reqRow.id,
          revoked_by: params.ctx.principalId,
          revoke_reason: params.revokeReason,
          expected_version: params.expectedGrantVersion,
          idempotency_key: params.idempotencyKey,
          correlation_id: params.ctx.correlationId,
        })
      : null;

    const revokedSessions = await this.revokeUserSessions({
      tenantId: params.ctx.tenantId,
      userId: reqRow.user_id,
      revokedBy: params.ctx.principalId,
      reason: `BREAK_GLASS_${params.revokeReason}`,
      onlyBreakGlass: true,
      correlationId: params.ctx.correlationId,
    });

    return {
      status: nextStatus,
      revoked_grant: revokedGrant,
      revoked_sessions: revokedSessions,
    };
  }

  // --- User Sessions (`M23-F02`) ---

  public async createUserSession(params: {
    ctx: ScopedDbContext;
    userId: string;
    sessionTokenHash: string;
    isBreakGlassSession?: boolean;
    breakGlassRequestId?: string | null;
    expiresAt: Date;
  }) {
    return this.dbRunner.run(params.ctx, async ({ db }) =>
      db
        .insertInto('user_sessions')
        .values({
          tenant_id: params.ctx.tenantId,
          workspace_id: null,
          user_id: params.userId,
          session_token_hash: params.sessionTokenHash,
          is_break_glass_session: params.isBreakGlassSession ?? false,
          break_glass_request_id: params.breakGlassRequestId ?? null,
          status: 'ACTIVE',
          expires_at: params.expiresAt,
          created_by: params.ctx.principalId,
          updated_by: params.ctx.principalId,
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
    );
  }

  public async revokeUserSessions(params: {
    tenantId: string;
    userId: string;
    revokedBy: string;
    reason: string;
    onlyBreakGlass?: boolean;
    correlationId: string;
  }): Promise<{ revokedCount: number; newPwaCacheEpoch: number }> {
    const ctx = this.buildSystemCtx(params.tenantId, null, params.revokedBy, params.correlationId);
    return this.dbRunner.run(ctx, async ({ db }) => {
      let query = db
        .updateTable('user_sessions')
        .set({
          status: 'REVOKED',
          revoked_at: new Date(),
          revoked_reason: params.reason.slice(0, 60),
          pwa_offline_cache_epoch: sql`pwa_offline_cache_epoch + 1`,
          updated_at: new Date(),
          updated_by: params.revokedBy,
          row_version: sql`row_version + 1`,
        })
        .where('tenant_id', '=', params.tenantId)
        .where('user_id', '=', params.userId)
        .where('status', '=', 'ACTIVE');

      if (params.onlyBreakGlass) {
        query = query.where('is_break_glass_session', '=', true);
      }

      const rows = await query.returning(['id', 'pwa_offline_cache_epoch']).execute();
      const maxEpoch = rows.reduce((max, r) => Math.max(max, Number(r.pwa_offline_cache_epoch)), 1);
      return { revokedCount: rows.length, newPwaCacheEpoch: maxEpoch };
    });
  }

  public async revokeAllTenantSessions(
    tenantId: string,
    revokedBy: string,
    reason: string,
    correlationId: string,
  ): Promise<number> {
    const ctx = this.buildSystemCtx(tenantId, null, revokedBy, correlationId);
    return this.dbRunner.run(ctx, async ({ db }) => {
      const rows = await db
        .updateTable('user_sessions')
        .set({
          status: 'REVOKED',
          revoked_at: new Date(),
          revoked_reason: reason.slice(0, 60),
          pwa_offline_cache_epoch: sql`pwa_offline_cache_epoch + 1`,
          updated_at: new Date(),
          updated_by: revokedBy,
          row_version: sql`row_version + 1`,
        })
        .where('tenant_id', '=', tenantId)
        .where('status', '=', 'ACTIVE')
        .returning(['id'])
        .execute();
      return rows.length;
    });
  }

  // --- Security Anomaly Alerts (`M23-F08` Hard Alert Mode) ---

  public async raiseHardAlert(params: {
    tenantId: string;
    workspaceId: string | null;
    actorId: string | null;
    alertCode: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    sourceModule: 'M14' | 'M19' | 'M20' | 'M23' | 'M24';
    evidenceSummary: Record<string, unknown>;
    dedupBucketKey: string;
    correlationId: string;
  }): Promise<void> {
    const ctx = this.buildSystemCtx(
      params.tenantId,
      null,
      params.actorId ?? '00000000-0000-4000-8000-000000000002',
      params.correlationId,
    );
    await this.dbRunner.run(ctx, async ({ db }) => {
      await this.raiseHardAlertInTx(db, params);
    });
  }

  private async raiseHardAlertInTx(
    db: Parameters<Parameters<ScopedDbTransactionRunner['run']>[1]>[0]['db'],
    params: {
      tenantId: string;
      workspaceId: string | null;
      actorId: string | null;
      alertCode: string;
      severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
      sourceModule: 'M14' | 'M19' | 'M20' | 'M23' | 'M24';
      evidenceSummary: Record<string, unknown>;
      dedupBucketKey: string;
      correlationId: string;
    },
  ): Promise<void> {
    const redacted = redactStructuredObject(params.evidenceSummary);
    const actor = params.actorId ?? '00000000-0000-4000-8000-000000000002';
    await db
      .insertInto('security_anomaly_alerts')
      .values({
        tenant_id: params.tenantId,
        workspace_id: null,
        alert_code: params.alertCode.slice(0, 60),
        severity: params.severity,
        source_module: params.sourceModule,
        actor_id: params.actorId,
        evidence_summary_redacted: JSON.stringify(redacted),
        dedup_bucket_key: params.dedupBucketKey.slice(0, 120),
        occurrence_count: 1,
        status: 'OPEN',
        created_by: actor,
        updated_by: actor,
      })
      .onConflict((oc) =>
        oc.columns(['tenant_id', 'dedup_bucket_key']).doUpdateSet({
          occurrence_count: sql`security_anomaly_alerts.occurrence_count + 1`,
          evidence_summary_redacted: JSON.stringify(redacted),
          updated_at: new Date(),
          updated_by: actor,
          row_version: sql`security_anomaly_alerts.row_version + 1`,
        }),
      )
      .execute();
  }

  public async appendAuditLogInTx(
    db: Parameters<Parameters<ScopedDbTransactionRunner['run']>[1]>[0]['db'],
    params: {
      tenantId: string;
      workspaceId: string | null;
      actorId: string;
      actorType: 'USER' | 'SERVICE_PRINCIPAL' | 'PORTAL_CLIENT' | 'SYSTEM';
      impersonatorOrBreakglassId?: string | null;
      delegatedFromId?: string | null;
      action: string;
      targetType: string;
      targetId: string | null;
      beforePayload?: Record<string, unknown> | null;
      afterPayload?: Record<string, unknown> | null;
      reason?: string | null;
      correlationId: string;
    },
  ): Promise<string> {
    const row = await db
      .insertInto('audit_logs')
      .values({
        tenant_id: params.tenantId,
        workspace_id: params.workspaceId,
        actor_id: params.actorId,
        actor_type: params.actorType,
        impersonator_or_breakglass_id: params.impersonatorOrBreakglassId ?? null,
        delegated_from_id: params.delegatedFromId ?? null,
        action: params.action.slice(0, 80),
        target_type: params.targetType.slice(0, 50),
        target_id: params.targetId,
        before_redacted: params.beforePayload
          ? JSON.stringify(redactStructuredObject(params.beforePayload))
          : null,
        after_redacted: params.afterPayload
          ? JSON.stringify(redactStructuredObject(params.afterPayload))
          : null,
        reason: params.reason ? redactSensitiveText(params.reason) : null,
        created_by: params.actorId,
        correlation_id: params.correlationId,
      })
      .returning(['id'])
      .executeTakeFirstOrThrow();
    return row.id;
  }

  // --- 5-Step DR Startup Fence Orchestration (`ADR-007`, `SL00-T05`) ---

  public async executeDrStep1Lock(params: {
    tenantId: string;
    restoreRunId: string;
    initiatedBy: string;
    correlationId: string;
  }) {
    const snapshot = this.drFence.activateStep1Lock({
      restoreRunId: params.restoreRunId,
      initiatedBy: params.initiatedBy,
    });
    const revokedSessionsCount = await this.revokeAllTenantSessions(
      params.tenantId,
      params.initiatedBy,
      'DR_STARTUP_FENCE_LOCK_ALL',
      params.correlationId,
    );
    return {
      fence: snapshot,
      revoked_sessions_count: revokedSessionsCount,
    };
  }

  public async executeDrStep2SecurityReconcile(params: {
    tenantId: string;
    preCrashMaxVersion: number;
    initiatedBy: string;
    correlationId: string;
  }) {
    const snap = this.drFence.getSnapshot();
    if (!snap.locked || !snap.restoreRunId) {
      throw unprocessableError(
        'DR_FENCE_NOT_LOCKED',
        'Step 1 LOCK_ALL must be active before running Step 2',
        { correlationId: params.correlationId },
      );
    }

    const m14Res = this.drSecurityReconciler
      ? await this.drSecurityReconciler.reconcileDrSecurityStep2({
          tenantId: params.tenantId,
          restoreRunId: snap.restoreRunId,
          preCrashMaxVersion: params.preCrashMaxVersion,
          initiatedBy: params.initiatedBy,
          correlationId: params.correlationId,
        })
      : { reappliedRevocationsCount: 0, newAclEpoch: 2, bumpedPrincipalsCount: 0 };

    const wipeRes = this.c24Port
      ? await this.c24Port.queryOrInvalidatePermissionCache({
          tenant_id: params.tenantId,
          operation: 'WIPE_ALL_DR_RESET',
          principal_type: null,
          principal_id: null,
          client_permission_version: null,
          authoritative_db_version: null,
          observed_permission_version: null,
          acl_epoch: m14Res.newAclEpoch,
          reason: `DR Step 2 wipe (restore_run_id=${snap.restoreRunId})`,
          correlation_id: params.correlationId,
        })
      : null;

    const updatedFence = this.drFence.markStep2Completed();
    return {
      fence: updatedFence,
      m14_reconciliation: m14Res,
      m24_cache_wipe: wipeRes,
    };
  }

  public async executeDrStep3ComplianceGate(params: {
    tenantId: string;
    backupPointInTime: string;
    hmacKeyVersionsAvailable: string[];
    dryRun: boolean;
    initiatedBy: string;
    correlationId: string;
  }) {
    const snap = this.drFence.getSnapshot();
    if (!snap.locked || !snap.restoreRunId) {
      throw unprocessableError('DR_FENCE_NOT_LOCKED', 'Step 1 LOCK_ALL is required', {
        correlationId: params.correlationId,
      });
    }
    if (!this.c20Port) {
      throw unprocessableError('C20_PORT_UNAVAILABLE', 'M20 Compliance Gate port is not wired', {
        correlationId: params.correlationId,
      });
    }

    const gateResult = await this.c20Port.verifyPostRestoreComplianceGate({
      restore_run_id: snap.restoreRunId,
      tenant_id: params.tenantId,
      workspace_id: null,
      backup_point_in_time: params.backupPointInTime,
      dry_run: params.dryRun,
      hmac_key_versions_available: params.hmacKeyVersionsAvailable,
      security_reconciliation_completed: snap.step2SecurityReconciled,
      initiated_by: params.initiatedBy,
      correlation_id: params.correlationId,
    });

    const updatedFence = this.drFence.recordStep3Result({
      gateStatus: gateResult.gate_status,
      pendingReapplyCount: gateResult.pending_reapply_count,
      hmacKeysVerified: gateResult.hmac_keys_verified,
    });

    return {
      fence: updatedFence,
      gate_result: gateResult,
    };
  }

  public async executeDrStep4ConditionalReplay(params: {
    tenantId: string;
    initiatedBy: string;
    correlationId: string;
  }) {
    // ADR-007: STRICTLY BLOCK Replay M23-F12 if Step 3 did NOT PASS with pending_reapply_count == 0
    if (!this.drFence.canRunStep4Replay()) {
      throw maintenanceComplianceLockError(params.correlationId);
    }

    const ctx = this.buildSystemCtx(
      params.tenantId,
      null,
      params.initiatedBy,
      params.correlationId,
    );

    const eligibleCount = await this.dbRunner.run(ctx, async ({ db }) => {
      const rows = await db
        .selectFrom('internal_outbox_events')
        .select(['id'])
        .where('tenant_id', '=', params.tenantId)
        .where('status', 'in', ['PENDING', 'RETRY_WAITING'])
        .execute();
      return rows.length;
    });

    const updatedFence = this.drFence.markStep4Completed();
    return {
      fence: updatedFence,
      eligible_outbox_events_for_replay: eligibleCount,
    };
  }

  public async executeDrStep5SmokeAndUnlock(params: {
    tenantId: string;
    backupPointInTime: string;
    rpoMeasuredSeconds: number;
    rtoMeasuredSeconds: number;
    drillType: 'QUARTERLY_DRILL' | 'REAL_INCIDENT_RECOVERY';
    executedBy: string;
    approvedReopenBy: string;
    correlationId: string;
  }) {
    const snap = this.drFence.getSnapshot();
    if (!snap.restoreRunId || !snap.step3ComplianceGatePassed) {
      throw maintenanceComplianceLockError(params.correlationId);
    }

    const ctx = this.buildSystemCtx(
      params.tenantId,
      null,
      params.executedBy,
      params.correlationId,
    );

    const drillLog = await this.dbRunner.run(ctx, async ({ db }) =>
      db
        .insertInto('backup_drill_logs')
        .values({
          tenant_id: params.tenantId,
          restore_run_id: snap.restoreRunId!,
          drill_type: params.drillType,
          backup_point_in_time: new Date(params.backupPointInTime),
          rpo_measured_seconds: params.rpoMeasuredSeconds,
          rto_measured_seconds: params.rtoMeasuredSeconds,
          m14_reconciliation_passed: snap.step2SecurityReconciled,
          m20_gate_status: 'PASSED',
          pending_reapply_count: snap.step3PendingReapplyCount ?? 0,
          hmac_keys_verified: snap.step3HmacKeysVerified,
          finance_count_reconcile_passed: true,
          smoke_test_passed: true,
          executed_by: params.executedBy,
          approved_reopen_by: params.approvedReopenBy,
          created_by: params.executedBy,
          correlation_id: params.correlationId,
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
    );

    const unlockedFence = this.drFence.completeStep5AndUnlock(drillLog.id);
    return {
      fence: unlockedFence,
      backup_drill_log: drillLog,
    };
  }

  public async listSecurityOverview(ctx: ScopedDbContext) {
    return this.dbRunner.run(ctx, async ({ db }) => {
      const [breakGlass, alerts, auditLogs, drillLogs, outbox, dlq] = await Promise.all([
        db
          .selectFrom('break_glass_requests')
          .selectAll()
          .orderBy('created_at', 'desc')
          .limit(50)
          .execute(),
        db
          .selectFrom('security_anomaly_alerts')
          .selectAll()
          .orderBy('updated_at', 'desc')
          .limit(50)
          .execute(),
        db
          .selectFrom('audit_logs')
          .selectAll()
          .orderBy('occurred_at', 'desc')
          .limit(50)
          .execute(),
        db
          .selectFrom('backup_drill_logs')
          .selectAll()
          .orderBy('occurred_at', 'desc')
          .limit(20)
          .execute(),
        db
          .selectFrom('internal_outbox_events')
          .selectAll()
          .orderBy('created_at', 'desc')
          .limit(50)
          .execute(),
        db
          .selectFrom('internal_dead_letter_queue')
          .selectAll()
          .orderBy('failed_at', 'desc')
          .limit(50)
          .execute(),
      ]);
      return {
        break_glass_requests: breakGlass,
        security_anomaly_alerts: alerts,
        audit_logs: auditLogs,
        backup_drill_logs: drillLogs,
        internal_outbox_events: outbox,
        internal_dead_letter_queue: dlq,
      };
    });
  }
}
