import { type CanActivate, type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { DrFenceService } from './dr-fence.service.js';
import { maintenanceComplianceLockError } from './errors.js';
import { DI_TOKENS } from './tokens.js';

const DR_EXEMPT_PREFIXES = ['/health', '/ops/integrations/dr-fence'];

/**
 * Global Guard blocking ALL non-DR API requests with `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE`
 * whenever DR Startup Fence Step 1 (`LOCK_ALL`) is engaged (`ADR-007`, `SL00-T05`).
 */
@Injectable()
export class DrFenceGuard implements CanActivate {
  constructor(
    @Inject(DI_TOKENS.DR_FENCE_SERVICE)
    private readonly drFence: DrFenceService,
  ) {}

  public canActivate(context: ExecutionContext): boolean {
    if (!this.drFence.isLocked()) {
      return true;
    }

    const req = context.switchToHttp().getRequest<FastifyRequest>();
    const url = req.url ?? '';
    if (DR_EXEMPT_PREFIXES.some((prefix) => url.startsWith(prefix))) {
      return true;
    }

    const corr =
      typeof req.headers['x-correlation-id'] === 'string'
        ? req.headers['x-correlation-id']
        : undefined;
    throw maintenanceComplianceLockError(corr);
  }
}
