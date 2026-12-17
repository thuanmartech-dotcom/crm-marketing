import { Global, Module } from '@nestjs/common';
import type { C14PrincipalAccessDecisionPort } from '@crm/contracts/c14';
import { DI_TOKENS } from '../../../common/index.js';
import { M14AccessService } from '../internal/m14-access.service.js';
import { M14OpsController } from './m14.controller.js';

export const M14_PUBLIC_PORT_SCOPE = 'M14' as const;
export type M14PublicPortContract = C14PrincipalAccessDecisionPort;

@Global()
@Module({
  controllers: [M14OpsController],
  providers: [
    M14AccessService,
    {
      provide: DI_TOKENS.C14_PORT,
      useExisting: M14AccessService,
    },
    {
      provide: DI_TOKENS.DR_SECURITY_RECONCILER,
      useExisting: M14AccessService,
    },
  ],
  exports: [M14AccessService, DI_TOKENS.C14_PORT, DI_TOKENS.DR_SECURITY_RECONCILER],
})
export class M14Module {}

export { M14AccessService, M14OpsController };
