import { Body, Controller, Get, Inject, Post, Req } from '@nestjs/common';
import type {
  CancelScheduledOffboardingInput,
  EvaluateAccessDecisionInput,
  InitiateOffboardingOrTransferInput,
  SetTenantOperatingModeInput,
} from '@crm/contracts/c14';
import type { FastifyRequest } from 'fastify';
import {
  applyBoplaFieldPolicy,
  extractActorContext,
  forbiddenError,
  nonDisclosureNotFound,
  toScopedDbContext,
  unauthorizedSessionRevoked,
  conflictError,
} from '../../../common/index.js';
import { M14AccessService } from '../internal/m14-access.service.js';

@Controller('ops')
export class M14OpsController {
  constructor(
    @Inject(M14AccessService)
    private readonly m14Service: M14AccessService,
  ) {}

  @Get('platform/organization')
  public async getOrganization(@Req() req: FastifyRequest) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m14Service.getTenantOrganizationSummary(toScopedDbContext(actor));
  }

  @Post('platform/operating-mode')
  public async setOperatingMode(
    @Req() req: FastifyRequest,
    @Body() body: Omit<SetTenantOperatingModeInput, 'tenant_id' | 'correlation_id'>,
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m14Service.setTenantOperatingMode({
      ...body,
      tenant_id: actor.tenantId,
      correlation_id: actor.correlationId,
    });
  }

  @Post('security/access-check')
  public async checkAccess(
    @Req() req: FastifyRequest,
    @Body()
    body: Omit<
      EvaluateAccessDecisionInput,
      'tenant_id' | 'principal_id' | 'principal_type' | 'workspace_id' | 'workspace_type' | 'correlation_id'
    > & { sample_dto?: Record<string, unknown> },
  ) {
    const actor = extractActorContext(req, { requireOpsShell: false });
    if (!actor.workspaceId) {
      throw nonDisclosureNotFound(actor.correlationId);
    }

    const decision = await this.m14Service.evaluateAccessDecision({
      principal_id: actor.principalId,
      principal_type: actor.principalType,
      tenant_id: actor.tenantId,
      workspace_id: actor.workspaceId,
      workspace_type: actor.workspaceType,
      execution_mode: body.execution_mode,
      expected_permission_version:
        body.expected_permission_version ?? actor.permissionVersion,
      resource_type: body.resource_type,
      resource_id: body.resource_id,
      action: body.action,
      requested_fields: body.requested_fields,
      context_flags: body.context_flags,
      correlation_id: actor.correlationId,
    });

    if (decision.decision === 'DENY') {
      if (decision.http_status_recommendation === 401) {
        throw unauthorizedSessionRevoked(
          'Session revoked or DR rollback detected',
          actor.correlationId,
          decision.internal_reason_code,
        );
      }
      if (decision.http_status_recommendation === 404) {
        throw nonDisclosureNotFound(actor.correlationId, 'RESOURCE_NOT_FOUND_OR_DENIED');
      }
      if (decision.http_status_recommendation === 409) {
        throw conflictError(
          decision.internal_reason_code,
          'Permission version stale',
          actor.correlationId,
        );
      }
      throw forbiddenError(
        decision.internal_reason_code,
        'Access denied by M14 policy',
        actor.correlationId,
      );
    }

    return {
      decision,
      ...(body.sample_dto
        ? { sanitized_dto: applyBoplaFieldPolicy(body.sample_dto, decision.field_policy) }
        : {}),
    };
  }

  @Post('security/offboarding')
  public async initiateOffboarding(
    @Req() req: FastifyRequest,
    @Body() body: Omit<InitiateOffboardingOrTransferInput, 'tenant_id' | 'correlation_id'>,
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m14Service.initiateOffboardingOrTransfer({
      ...body,
      tenant_id: actor.tenantId,
      correlation_id: actor.correlationId,
    });
  }

  @Post('security/offboarding/cancel')
  public async cancelOffboarding(
    @Req() req: FastifyRequest,
    @Body() body: Omit<CancelScheduledOffboardingInput, 'tenant_id' | 'correlation_id'>,
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m14Service.cancelScheduledOffboarding({
      ...body,
      tenant_id: actor.tenantId,
      correlation_id: actor.correlationId,
    });
  }
}
