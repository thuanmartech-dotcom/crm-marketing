import { Global, Module } from '@nestjs/common';
import type { C20SuppressionPrivacyGatePort } from '@crm/contracts/c20';
import { DI_TOKENS } from '../../../common/index.js';
import { M20PrivacyService } from '../internal/m20-privacy.service.js';
import { M20OpsController } from './m20.controller.js';

export const M20_PUBLIC_PORT_SCOPE = 'M20' as const;
export type M20PublicPortContract = C20SuppressionPrivacyGatePort;

@Global()
@Module({
  controllers: [M20OpsController],
  providers: [
    M20PrivacyService,
    {
      provide: DI_TOKENS.C20_PORT,
      useExisting: M20PrivacyService,
    },
  ],
  exports: [M20PrivacyService, DI_TOKENS.C20_PORT],
})
export class M20Module {}

export { M20PrivacyService, M20OpsController };
