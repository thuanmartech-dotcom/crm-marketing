import { M14_PUBLIC_PORT_SCOPE } from './modules/m14/public-ports/index.js';
import { M19_PUBLIC_PORT_SCOPE } from './modules/m19/public-ports/index.js';
import { M20_PUBLIC_PORT_SCOPE } from './modules/m20/public-ports/index.js';
import { M23_PUBLIC_PORT_SCOPE } from './modules/m23/public-ports/index.js';
import { M24_PUBLIC_PORT_SCOPE } from './modules/m24/public-ports/index.js';

/**
 * SL00 Stage 1 Composition Root Boundary Stub (PR #1).
 * Only SL00 Core Kernel modules (M14, M19, M20, M23, M24) are authorized.
 * Full NestJS 11 + Fastify 5 runtime bootstrap lands in Stage 2 after Sub-Gate PR #1 sign-off.
 */
export const SL00_REGISTERED_MODULE_SCOPES = [
  M14_PUBLIC_PORT_SCOPE,
  M19_PUBLIC_PORT_SCOPE,
  M20_PUBLIC_PORT_SCOPE,
  M23_PUBLIC_PORT_SCOPE,
  M24_PUBLIC_PORT_SCOPE,
] as const;
