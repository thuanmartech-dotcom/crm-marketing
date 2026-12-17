import { Global, Module } from '@nestjs/common';
import type { C19DurableIngestOutboxPort } from '@crm/contracts/c19';
import { DI_TOKENS } from '../../../common/index.js';
import { M19OutboxService } from '../internal/m19-outbox.service.js';
import { M19OpsController } from './m19.controller.js';

export const M19_PUBLIC_PORT_SCOPE = 'M19' as const;
export type M19PublicPortContract = C19DurableIngestOutboxPort;

@Global()
@Module({
  controllers: [M19OpsController],
  providers: [
    M19OutboxService,
    {
      provide: DI_TOKENS.C19_PORT,
      useExisting: M19OutboxService,
    },
  ],
  exports: [M19OutboxService, DI_TOKENS.C19_PORT],
})
export class M19Module {}

export { M19OutboxService, M19OpsController };
