import { Body, Controller, Inject, Post, Req } from '@nestjs/common';
import type {
  CancelStaleDomainOutboundIntentsInput,
  DispatchOutboundIntentInput,
  EnqueueOutboundIntentInput,
} from '@crm/contracts/c19';
import type { FastifyRequest } from 'fastify';
import {
  extractActorContext,
  nonDisclosureNotFound,
  toScopedDbContext,
} from '../../../common/index.js';
import { M19OutboxService } from '../internal/m19-outbox.service.js';

@Controller('ops/integrations')
export class M19OpsController {
  constructor(
    @Inject(M19OutboxService)
    private readonly m19Service: M19OutboxService,
  ) {}

  @Post('connections')
  public async registerConnection(
    @Req() req: FastifyRequest,
    @Body()
    body: {
      provider: string;
      provider_category:
        | 'MESSAGING'
        | 'EMAIL'
        | 'VOIP'
        | 'PMS'
        | 'PARTNER_POS_READ'
        | 'ERP_FINANCE'
        | 'HRM_DEVICE_OR_BANK';
      provider_namespace: string;
      external_account_id: string;
      webhook_endpoint_token: string;
      display_name: string;
      owner_user_id: string;
    },
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m19Service.registerChannelConnection({
      ctx: toScopedDbContext(actor),
      provider: body.provider,
      providerCategory: body.provider_category,
      providerNamespace: body.provider_namespace,
      externalAccountId: body.external_account_id,
      webhookEndpointToken: body.webhook_endpoint_token,
      displayName: body.display_name,
      ownerUserId: body.owner_user_id,
    });
  }

  @Post('outbound-intents')
  public async enqueueOutboundIntent(
    @Req() req: FastifyRequest,
    @Body() body: Omit<EnqueueOutboundIntentInput, 'tenant_id' | 'correlation_id'>,
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m19Service.enqueueOutboundIntent({
      ...body,
      tenant_id: actor.tenantId,
      correlation_id: actor.correlationId,
    });
  }

  @Post('outbound-intents/dispatch')
  public async dispatchOutboundIntent(
    @Req() req: FastifyRequest,
    @Body() body: Omit<DispatchOutboundIntentInput, 'tenant_id' | 'correlation_id'>,
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m19Service.dispatchOutboundIntent({
      ...body,
      tenant_id: actor.tenantId,
      correlation_id: actor.correlationId,
    });
  }

  @Post('outbound-intents/reap')
  public async reapExpired(@Req() req: FastifyRequest) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    const reaped = await this.m19Service.reapExpiredOutboundIntents(toScopedDbContext(actor));
    return { reaped_count: reaped.length, items: reaped };
  }

  @Post('outbound-intents/cancel-stale')
  public async cancelStale(
    @Req() req: FastifyRequest,
    @Body() body: Omit<CancelStaleDomainOutboundIntentsInput, 'tenant_id' | 'correlation_id'>,
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m19Service.cancelStaleDomainOutboundIntents({
      ...body,
      tenant_id: actor.tenantId,
      correlation_id: actor.correlationId,
    });
  }

  @Post('webhooks/ingest')
  public async ingestWebhookDisabled(@Req() req: FastifyRequest) {
    const actor = extractActorContext(req, { requireOpsShell: false });
    throw nonDisclosureNotFound(actor.correlationId, 'CAPABILITY_DISABLED');
  }
}
