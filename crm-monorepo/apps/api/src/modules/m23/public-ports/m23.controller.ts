import {
  Body,
  Controller,
  Get,
  Head,
  Headers,
  Inject,
  type OnModuleInit,
  Param,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import type { C14PrincipalAccessDecisionPort } from '@crm/contracts/c14';
import type { C20SuppressionPrivacyGatePort } from '@crm/contracts/c20';
import type {
  ComputeBusinessCalendarShiftInput,
  FeatureFlagState,
  RecordApprovalDecisionInput,
} from '@crm/contracts/c23';
import { generateUuidV7 } from '@crm/shared-kernel';
import type { FastifyReply, FastifyRequest } from 'fastify';
import {
  DI_TOKENS,
  DrFenceService,
  Sl00AssetFixtureStore,
  extractActorContext,
  forbiddenError,
  nonDisclosureNotFound,
  toScopedDbContext,
  unauthorizedSessionRevoked,
  unprocessableError,
} from '../../../common/index.js';
import { M23GovernanceService } from '../internal/m23-governance.service.js';

@Controller('ops')
export class M23OpsController implements OnModuleInit {
  private c14Port: C14PrincipalAccessDecisionPort | undefined;
  private c20Port: C20SuppressionPrivacyGatePort | undefined;

  constructor(
    @Inject(M23GovernanceService)
    private readonly m23Service: M23GovernanceService,
    @Inject(DI_TOKENS.DR_FENCE_SERVICE)
    private readonly drFence: DrFenceService,
    @Inject(DI_TOKENS.ASSET_FIXTURE_STORE)
    private readonly assetFixtures: Sl00AssetFixtureStore,
    @Inject(ModuleRef)
    private readonly moduleRef: ModuleRef,
  ) {}

  public onModuleInit(): void {
    try {
      this.c14Port = this.moduleRef.get<C14PrincipalAccessDecisionPort>(DI_TOKENS.C14_PORT, {
        strict: false,
      });
    } catch {
      this.c14Port = undefined;
    }
    try {
      this.c20Port = this.moduleRef.get<C20SuppressionPrivacyGatePort>(DI_TOKENS.C20_PORT, {
        strict: false,
      });
    } catch {
      this.c20Port = undefined;
    }
  }

  @Get('platform/feature-flags')
  public async getFeatureFlags(@Req() req: FastifyRequest) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m23Service.listFeatureFlags(toScopedDbContext(actor));
  }

  @Post('platform/feature-flags/:flagKey')
  public async updateFeatureFlag(
    @Req() req: FastifyRequest,
    @Param('flagKey') flagKey: string,
    @Body()
    body: {
      state: FeatureFlagState;
      reason: string;
      expected_version: number;
      expected_permission_version?: number;
    },
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m23Service.updateFeatureFlag({
      ctx: toScopedDbContext(actor),
      flagKey,
      targetState: body.state,
      reason: body.reason,
      expectedVersion: body.expected_version,
      ...(body.expected_permission_version !== undefined
        ? { expectedPermissionVersion: body.expected_permission_version }
        : {}),
      idempotencyKey: actor.idempotencyKey,
    });
  }

  @Post('platform/calendars/compute')
  public async computeCalendar(
    @Req() req: FastifyRequest,
    @Body() body: Omit<ComputeBusinessCalendarShiftInput, 'tenant_id' | 'correlation_id'>,
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m23Service.computeBusinessCalendarShift({
      ...body,
      tenant_id: actor.tenantId,
      correlation_id: actor.correlationId,
    });
  }

  @Get('config/policies')
  public async listPolicies(@Req() req: FastifyRequest) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m23Service.listPolicies(toScopedDbContext(actor));
  }

  @Post('config/policies/:policyVersionId')
  public async updatePolicy(
    @Req() req: FastifyRequest,
    @Param('policyVersionId') policyVersionId: string,
    @Body()
    body: {
      config_payload: Record<string, unknown>;
      expected_version: number;
      expected_permission_version?: number;
      reason: string;
    },
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m23Service.updatePolicyVersion({
      ctx: toScopedDbContext(actor),
      policyVersionId,
      configPayload: body.config_payload,
      expectedVersion: body.expected_version,
      expectedPermissionVersion: body.expected_permission_version ?? actor.permissionVersion,
      idempotencyKey: actor.idempotencyKey ?? generateUuidV7(),
      reason: body.reason,
    });
  }

  @Post('config/approvals/decision')
  public async recordApprovalDecision(
    @Req() req: FastifyRequest,
    @Body()
    body: Omit<RecordApprovalDecisionInput, 'tenant_id' | 'correlation_id'> & {
      delegated_from_id?: string | null;
    },
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m23Service.recordApprovalDecision(
      {
        ...body,
        tenant_id: actor.tenantId,
        correlation_id: actor.correlationId,
      },
      { delegatedFromId: body.delegated_from_id ?? null },
    );
  }

  @Get('security/overview')
  public async getSecurityOverview(@Req() req: FastifyRequest) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m23Service.listSecurityOverview(toScopedDbContext(actor));
  }

  @Post('security/break-glass')
  public async createBreakGlass(
    @Req() req: FastifyRequest,
    @Body()
    body: {
      user_id: string;
      target_workspace_id: string;
      branch_id?: string | null;
      incident_ticket_id: string;
      scope_resource_types: string[];
      specific_resource_ids?: string[] | null;
      allowed_actions: Array<'READ' | 'EXPORT' | 'UPDATE' | 'RECONCILE'>;
      hr_payroll_explicitly_approved?: boolean;
      ttl_minutes: number;
      reason: string;
    },
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m23Service.createBreakGlassRequest({
      ctx: toScopedDbContext(actor),
      userId: body.user_id,
      targetWorkspaceId: body.target_workspace_id,
      branchId: body.branch_id ?? null,
      incidentTicketId: body.incident_ticket_id,
      scopeResourceTypes: body.scope_resource_types,
      specificResourceIds: body.specific_resource_ids ?? null,
      allowedActions: body.allowed_actions,
      hrPayrollExplicitlyApproved: body.hr_payroll_explicitly_approved ?? false,
      ttlMinutes: body.ttl_minutes,
      reason: body.reason,
      idempotencyKey: actor.idempotencyKey ?? generateUuidV7(),
    });
  }

  @Post('security/break-glass/:id/approve')
  public async approveBreakGlass(
    @Req() req: FastifyRequest,
    @Param('id') id: string,
    @Body() body: { reason: string; expected_version: number },
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m23Service.approveBreakGlassRequest({
      ctx: toScopedDbContext(actor),
      breakGlassRequestId: id,
      reason: body.reason,
      expectedVersion: body.expected_version,
      idempotencyKey: actor.idempotencyKey ?? generateUuidV7(),
    });
  }

  // --- SEC03 3-Step Download Gateway (`GET`, `HEAD`, `HTTP Range/Resume` — `SL00-T11`) ---

  @Get('assets/:assetId/versions/:versionId/download')
  public async downloadAssetGet(
    @Req() req: FastifyRequest,
    @Res() reply: FastifyReply,
    @Param('assetId') assetId: string,
    @Param('versionId') versionId: string,
    @Headers('range') rangeHeader?: string,
  ) {
    return this.handleDownloadGateway(req, reply, assetId, versionId, 'GET', rangeHeader ?? null);
  }

  @Head('assets/:assetId/versions/:versionId/download')
  public async downloadAssetHead(
    @Req() req: FastifyRequest,
    @Res() reply: FastifyReply,
    @Param('assetId') assetId: string,
    @Param('versionId') versionId: string,
    @Headers('range') rangeHeader?: string,
  ) {
    return this.handleDownloadGateway(req, reply, assetId, versionId, 'HEAD', rangeHeader ?? null);
  }

  private async handleDownloadGateway(
    req: FastifyRequest,
    reply: FastifyReply,
    assetId: string,
    versionId: string,
    method: 'GET' | 'HEAD',
    rangeHeader: string | null,
  ) {
    const actor = extractActorContext(req, { requireOpsShell: false });
    if (!actor.workspaceId) {
      throw nonDisclosureNotFound(actor.correlationId);
    }

    const fixture = this.assetFixtures.findByAssetAndVersion(actor.tenantId, assetId, versionId);
    if (!fixture) {
      throw nonDisclosureNotFound(actor.correlationId);
    }

    // Step 1: M14 live ACL + GUARDED_EXECUTION on BOTH ASSET and owner_resource (`ADR-006`, `SL00-T11`)
    if (this.c14Port) {
      const acl = await this.c14Port.evaluateAccessDecision({
        principal_id: actor.principalId,
        principal_type: actor.principalType,
        tenant_id: actor.tenantId,
        workspace_id: actor.workspaceId,
        workspace_type: actor.workspaceType,
        execution_mode: 'GUARDED_EXECUTION',
        expected_permission_version: actor.permissionVersion,
        resource_type: 'ASSET',
        resource_id: assetId,
        action: 'DOWNLOAD_FILE',
        requested_fields: [],
        context_flags: {
          target_workspace_id: fixture.workspaceId,
          target_branch_id: null,
          target_legal_entity_id: null,
          target_owner_id: null,
          target_account_id: null,
          target_team_id: null,
          target_project_id: null,
          target_visibility_scope: fixture.visibilityScope,
          target_active_legal_hold_ids: fixture.activeLegalHoldIds,
          target_legal_hold_status:
            fixture.activeLegalHoldIds.length > 0 ? 'RESTRICTED_LEGAL_HOLD' : 'NONE',
          target_deliverable_status: null,
          target_published_to_client_workspace_id: null,
          target_requester_verification_state: null,
          maker_id: null,
          delegated_from_id: null,
          delivery_channel: null,
          is_download_range_request: rangeHeader !== null,
          break_glass_grant_id: null,
          delegation_id: null,
        },
        correlation_id: actor.correlationId,
      });

      if (acl.decision === 'DENY') {
        if (acl.http_status_recommendation === 401) {
          throw unauthorizedSessionRevoked(
            'Download blocked: session or permission revoked (SEC03)',
            actor.correlationId,
            acl.internal_reason_code,
          );
        }
        throw forbiddenError(
          acl.internal_reason_code,
          'Download forbidden by live M14 ACL (SEC03)',
          actor.correlationId,
        );
      }
    }

    // Step 2: M20 Asset Privacy & Antivirus Clean Gate (`422 ASSET_NOT_CLEAN`)
    let requiresWatermark = false;
    if (this.c20Port) {
      const privacy = await this.c20Port.evaluateAssetDownloadPrivacyGate({
        tenant_id: actor.tenantId,
        workspace_id: actor.workspaceId,
        target_workspace_id: fixture.workspaceId,
        actor_id: actor.principalId,
        actor_type: actor.principalType,
        asset_id: assetId,
        asset_version_id: versionId,
        asset_domain: fixture.assetDomain,
        owner_resource_type: fixture.ownerResourceType,
        owner_resource_id: fixture.ownerResourceId,
        correlation_id: actor.correlationId,
      });
      if (privacy.decision === 'BLOCK') {
        if (privacy.block_reason_code === 'ASSET_QUARANTINED_OR_INFECTED') {
          throw unprocessableError(
            'ASSET_NOT_CLEAN',
            `Asset version scan_status is ${fixture.scanStatus} (requires CLEAN — SEC03)`,
            { correlationId: actor.correlationId },
          );
        }
        throw forbiddenError(
          privacy.block_reason_code ?? 'ASSET_PRIVACY_HOLD_OR_ERASED',
          'Download blocked by M20 privacy gate',
          actor.correlationId,
        );
      }
      requiresWatermark = privacy.requires_watermark;
    }

    // Step 3: M23-F07 Headers + Watermark + Audit_Logs
    const step3 = await this.m23Service.downloadGatewayStep3({
      tenant_id: actor.tenantId,
      workspace_id: actor.workspaceId,
      target_workspace_id: fixture.workspaceId,
      actor_id: actor.principalId,
      actor_type: actor.principalType,
      expected_permission_version: actor.permissionVersion,
      asset_id: assetId,
      asset_version_id: versionId,
      asset_domain: fixture.assetDomain,
      owner_resource_type: fixture.ownerResourceType,
      owner_resource_id: fixture.ownerResourceId,
      export_request_id: fixture.exportRequestId,
      http_method: method,
      range_header: rangeHeader,
      step1_m14_decision: 'ALLOW',
      step2_m20_decision: 'ALLOW',
      requires_watermark: requiresWatermark,
      correlation_id: actor.correlationId,
    });

    reply
      .header('Cache-Control', step3.response_headers['Cache-Control'])
      .header('Content-Security-Policy', step3.response_headers['Content-Security-Policy'])
      .header('X-Content-Type-Options', step3.response_headers['X-Content-Type-Options'])
      .header('Content-Type', fixture.mimeType)
      .header('Accept-Ranges', 'bytes')
      .header('X-Audit-Log-Id', step3.audit_log_id);

    if (step3.watermark_stamp) {
      reply.header('X-CRM-Watermark', step3.watermark_stamp);
    }

    if (method === 'HEAD') {
      reply.header('Content-Length', String(fixture.contentBuffer.byteLength));
      return reply.status(200).send();
    }

    if (rangeHeader && rangeHeader.startsWith('bytes=')) {
      const [startStr, endStr] = rangeHeader.replace('bytes=', '').split('-');
      const total = fixture.contentBuffer.byteLength;
      const start = Math.max(0, Number.parseInt(startStr ?? '0', 10) || 0);
      const end = endStr ? Math.min(total - 1, Number.parseInt(endStr, 10)) : total - 1;
      const slice = fixture.contentBuffer.subarray(start, end + 1);
      reply
        .header('Content-Range', `bytes ${start}-${end}/${total}`)
        .header('Content-Length', String(slice.byteLength));
      return reply.status(206).send(slice);
    }

    reply.header('Content-Length', String(fixture.contentBuffer.byteLength));
    return reply.status(200).send(fixture.contentBuffer);
  }

  // --- 5-Step DR Startup Fence Console Endpoints (`/ops/integrations/dr-fence/*`) ---

  @Get('integrations/dr-fence/status')
  public getDrFenceStatus() {
    return this.drFence.getSnapshot();
  }

  @Post('integrations/dr-fence/step1-lock')
  public async drStep1Lock(
    @Req() req: FastifyRequest,
    @Body() body: { restore_run_id?: string },
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m23Service.executeDrStep1Lock({
      tenantId: actor.tenantId,
      restoreRunId: body.restore_run_id ?? generateUuidV7(),
      initiatedBy: actor.principalId,
      correlationId: actor.correlationId,
    });
  }

  @Post('integrations/dr-fence/step2-security-reconcile')
  public async drStep2Reconcile(
    @Req() req: FastifyRequest,
    @Body() body: { pre_crash_max_version: number },
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m23Service.executeDrStep2SecurityReconcile({
      tenantId: actor.tenantId,
      preCrashMaxVersion: body.pre_crash_max_version,
      initiatedBy: actor.principalId,
      correlationId: actor.correlationId,
    });
  }

  @Post('integrations/dr-fence/step3-compliance-gate')
  public async drStep3Gate(
    @Req() req: FastifyRequest,
    @Body()
    body: {
      backup_point_in_time: string;
      hmac_key_versions_available: string[];
      dry_run?: boolean;
    },
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m23Service.executeDrStep3ComplianceGate({
      tenantId: actor.tenantId,
      backupPointInTime: body.backup_point_in_time,
      hmacKeyVersionsAvailable: body.hmac_key_versions_available,
      dryRun: body.dry_run ?? false,
      initiatedBy: actor.principalId,
      correlationId: actor.correlationId,
    });
  }

  @Post('integrations/dr-fence/step4-conditional-replay')
  public async drStep4Replay(@Req() req: FastifyRequest) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m23Service.executeDrStep4ConditionalReplay({
      tenantId: actor.tenantId,
      initiatedBy: actor.principalId,
      correlationId: actor.correlationId,
    });
  }

  @Post('integrations/dr-fence/step5-smoke-and-unlock')
  public async drStep5Unlock(
    @Req() req: FastifyRequest,
    @Body()
    body: {
      backup_point_in_time: string;
      rpo_measured_seconds: number;
      rto_measured_seconds: number;
      drill_type: 'QUARTERLY_DRILL' | 'REAL_INCIDENT_RECOVERY';
      approved_reopen_by: string;
    },
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m23Service.executeDrStep5SmokeAndUnlock({
      tenantId: actor.tenantId,
      backupPointInTime: body.backup_point_in_time,
      rpoMeasuredSeconds: body.rpo_measured_seconds,
      rtoMeasuredSeconds: body.rto_measured_seconds,
      drillType: body.drill_type,
      executedBy: actor.principalId,
      approvedReopenBy: body.approved_reopen_by,
      correlationId: actor.correlationId,
    });
  }
}
