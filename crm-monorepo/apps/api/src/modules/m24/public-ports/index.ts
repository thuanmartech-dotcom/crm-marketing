import { Global, Module } from '@nestjs/common';
import type { C24ProductivityCacheQueuePort } from '@crm/contracts/c24';
import { DI_TOKENS } from '../../../common/index.js';
import { M24CacheQueueService } from '../internal/m24-cache-queue.service.js';
import { M24OpsController } from './m24.controller.js';

export const M24_PUBLIC_PORT_SCOPE = 'M24' as const;
export type M24PublicPortContract = C24ProductivityCacheQueuePort;

@Global()
@Module({
  controllers: [M24OpsController],
  providers: [
    M24CacheQueueService,
    {
      provide: DI_TOKENS.C24_PORT,
      useExisting: M24CacheQueueService,
    },
  ],
  exports: [M24CacheQueueService, DI_TOKENS.C24_PORT],
})
export class M24Module {}

export { M24CacheQueueService, M24OpsController };
