import { All, Controller, Get, Inject, Req } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { DrFenceService } from './dr-fence.service.js';
import { nonDisclosureNotFound } from './errors.js';
import { DI_TOKENS } from './tokens.js';

/**
 * Health check + hard-locked SL01–SL11 Shell Route Guard (`RV20`, `SL00-T09`, `DEC-20261216-STAGE-GATE-SL00`).
 * In SL00, ONLY Shell 3 (`/ops/*`) is active. All `/app/*`, `/portal/*`, `/ext/*`, and future
 * domain endpoints MUST return `404 CAPABILITY_DISABLED`.
 */
@Controller()
export class DisabledShellsController {
  constructor(
    @Inject(DI_TOKENS.DR_FENCE_SERVICE)
    private readonly drFence: DrFenceService,
  ) {}

  @Get('health')
  public health(): {
    status: 'ok' | 'maintenance_compliance_lock';
    slice: 'SL00';
    dr_locked: boolean;
  } {
    const locked = this.drFence.isLocked();
    return {
      status: locked ? 'maintenance_compliance_lock' : 'ok',
      slice: 'SL00',
      dr_locked: locked,
    };
  }

  @All(['app', 'app/*'])
  public blockAppShell(@Req() req: FastifyRequest): never {
    const corr =
      typeof req.headers['x-correlation-id'] === 'string'
        ? req.headers['x-correlation-id']
        : undefined;
    throw nonDisclosureNotFound(corr, 'CAPABILITY_DISABLED');
  }

  @All(['portal', 'portal/*'])
  public blockPortalShell(@Req() req: FastifyRequest): never {
    const corr =
      typeof req.headers['x-correlation-id'] === 'string'
        ? req.headers['x-correlation-id']
        : undefined;
    throw nonDisclosureNotFound(corr, 'CAPABILITY_DISABLED');
  }

  @All(['ext', 'ext/*'])
  public blockExtShell(@Req() req: FastifyRequest): never {
    const corr =
      typeof req.headers['x-correlation-id'] === 'string'
        ? req.headers['x-correlation-id']
        : undefined;
    throw nonDisclosureNotFound(corr, 'CAPABILITY_DISABLED');
  }

  @All('v1/*')
  public blockFutureDomainApis(@Req() req: FastifyRequest): never {
    const corr =
      typeof req.headers['x-correlation-id'] === 'string'
        ? req.headers['x-correlation-id']
        : undefined;
    throw nonDisclosureNotFound(corr, 'CAPABILITY_DISABLED');
  }
}
