import { Body, Controller, Get, Inject, Post, Req } from '@nestjs/common';
import type {
  EnqueueInternalNotificationDispatchInput,
  EnqueueQueueLaneTaskInput,
  QueryOrInvalidatePermissionCacheInput,
} from '@crm/contracts/c24';
import type { FastifyRequest } from 'fastify';
import {
  extractActorContext,
  nonDisclosureNotFound,
  toScopedDbContext,
  unauthorizedSessionRevoked,
} from '../../../common/index.js';
import { M24CacheQueueService } from '../internal/m24-cache-queue.service.js';

@Controller('ops/integrations')
export class M24OpsController {
  constructor(
    @Inject(M24CacheQueueService)
    private readonly m24Service: M24CacheQueueService,
  ) {}

  @Get('queues')
  public async getQueueOverview(@Req() req: FastifyRequest) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m24Service.listQueueLanesAndNotifications(toScopedDbContext(actor));
  }

  @Post('queues/tasks')
  public async enqueueTask(
    @Req() req: FastifyRequest,
    @Body() body: Omit<EnqueueQueueLaneTaskInput, 'tenant_id' | 'correlation_id'>,
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m24Service.enqueueQueueLaneTask({
      ...body,
      tenant_id: actor.tenantId,
      correlation_id: actor.correlationId,
    });
  }

  @Post('permission-cache/query')
  public async queryPermissionCache(
    @Req() req: FastifyRequest,
    @Body() body: Omit<QueryOrInvalidatePermissionCacheInput, 'tenant_id' | 'correlation_id'>,
  ) {
    const actor = extractActorContext(req, { requireOpsShell: false });
    const res = await this.m24Service.queryOrInvalidatePermissionCache({
      ...body,
      tenant_id: actor.tenantId,
      correlation_id: actor.correlationId,
    });
    if (res.cache_status === 'BLOCK_DR_ROLLBACK_401') {
      throw unauthorizedSessionRevoked(
        'DR rollback detected: client_permission_version exceeds authoritative Primary DB version',
        actor.correlationId,
        'BLOCK_DR_ROLLBACK_401',
      );
    }
    return res;
  }

  @Post('notifications')
  public async enqueueNotification(
    @Req() req: FastifyRequest,
    @Body() body: Omit<EnqueueInternalNotificationDispatchInput, 'tenant_id' | 'correlation_id'>,
  ) {
    const actor = extractActorContext(req, { requireOpsShell: true });
    return this.m24Service.enqueueInternalNotificationDispatch({
      ...body,
      tenant_id: actor.tenantId,
      correlation_id: actor.correlationId,
    });
  }

  @Post('bulk-commands')
  public async bulkDisabled(@Req() req: FastifyRequest) {
    const actor = extractActorContext(req, { requireOpsShell: false });
    throw nonDisclosureNotFound(actor.correlationId, 'CAPABILITY_DISABLED');
  }
}
