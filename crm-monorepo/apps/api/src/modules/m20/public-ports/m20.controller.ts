import { Body, Controller, Get, Inject, Param, Post, Req } from '@nestjs/common';
import type { Channel } from '@crm/contracts/common';
import type { C14ResourceType } from '@crm/contracts/c14';
import type {
  EvaluateOutboundComplianceInput,
  VerifyPostRestoreComplianceGateInput,
} from '@crm/contracts/c20';
import type { FastifyRequest } from 'fastify';
import { extractActorContext, toScopedDbContext } from '../../../common/index.js';
import { M20PrivacyService } from '../internal/m20-privacy.service.js';

@Controller('ops/security/privacy')
export class M20OpsController {
  constructor(
    @Inject(M20PrivacyService)
    private readonly m20Service: M20PrivacyService,
  ) {}

  @Get('summary')
  public async getSummary(@Req() req: FastifyRequest) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m20Service.listPrivacySummary(toScopedDbContext(actor));
  }

  @Post('suppressions')
  public async createSuppression(
    @Req() req: FastifyRequest,
    @Body()
    body: {
      channel: Channel;
      raw_endpoint: string;
      reason_code:
        | 'UNSUBSCRIBE'
        | 'CONSENT_REVOKED'
        | 'HARD_BOUNCE'
        | 'SOFT_BOUNCE_COOLDOWN'
        | 'SPAM_COMPLAINT'
        | 'REFUSED_CALLBACK'
        | 'MANUAL_DNC';
      source: string;
      purpose_scope?: string[];
      scope_tenant_wide?: boolean;
    },
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m20Service.createEndpointSuppression({
      ctx: toScopedDbContext(actor),
      channel: body.channel,
      rawEndpoint: body.raw_endpoint,
      reasonCode: body.reason_code,
      source: body.source,
      ...(body.purpose_scope ? { purposeScope: body.purpose_scope } : {}),
      ...(body.scope_tenant_wide !== undefined ? { scopeTenantWide: body.scope_tenant_wide } : {}),
    });
  }

  @Post('legal-holds')
  public async createLegalHold(
    @Req() req: FastifyRequest,
    @Body()
    body: {
      hold_code: string;
      target_scope_type: C14ResourceType;
      target_id: string;
      hold_reason: string;
      legal_basis: string;
      review_due_at: string;
    },
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m20Service.createLegalHold({
      ctx: toScopedDbContext(actor),
      holdCode: body.hold_code,
      targetScopeType: body.target_scope_type,
      targetId: body.target_id,
      holdReason: body.hold_reason,
      legalBasis: body.legal_basis,
      reviewDueAt: body.review_due_at,
    });
  }

  @Post('legal-holds/:id/release')
  public async releaseLegalHold(@Req() req: FastifyRequest, @Param('id') id: string) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m20Service.releaseLegalHold({
      ctx: toScopedDbContext(actor),
      legalHoldId: id,
    });
  }

  @Post('outbound-compliance-check')
  public async evaluateOutboundCompliance(
    @Req() req: FastifyRequest,
    @Body() body: Omit<EvaluateOutboundComplianceInput, 'tenant_id' | 'correlation_id'>,
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m20Service.evaluateOutboundCompliance({
      ...body,
      tenant_id: actor.tenantId,
      correlation_id: actor.correlationId,
    });
  }

  @Post('verify-post-restore')
  public async verifyPostRestore(
    @Req() req: FastifyRequest,
    @Body() body: Omit<VerifyPostRestoreComplianceGateInput, 'correlation_id'>,
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m20Service.verifyPostRestoreComplianceGate({
      ...body,
      correlation_id: actor.correlationId,
    });
  }
}
