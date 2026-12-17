import { Global, Module } from '@nestjs/common';
import type { C23PlatformGovernanceOutboxPort } from '@crm/contracts/c23';
import { DI_TOKENS } from '../../../common/index.js';
import { M23GovernanceService } from '../internal/m23-governance.service.js';
import { M23OpsController } from './m23.controller.js';

export const M23_PUBLIC_PORT_SCOPE = 'M23' as const;
export type M23PublicPortContract = C23PlatformGovernanceOutboxPort;

@Global()
@Module({
  controllers: [M23OpsController],
  providers: [
    M23GovernanceService,
    {
      provide: DI_TOKENS.C23_PORT,
      useExisting: M23GovernanceService,
    },
    {
      provide: DI_TOKENS.SECURITY_ALERT_SINK,
      useExisting: M23GovernanceService,
    },
    {
      provide: DI_TOKENS.SESSION_REVOKER,
      useExisting: M23GovernanceService,
    },
  ],
  exports: [
    M23GovernanceService,
    DI_TOKENS.C23_PORT,
    DI_TOKENS.SECURITY_ALERT_SINK,
    DI_TOKENS.SESSION_REVOKER,
  ],
})
export class M23Module {}

export { M23GovernanceService, M23OpsController };
