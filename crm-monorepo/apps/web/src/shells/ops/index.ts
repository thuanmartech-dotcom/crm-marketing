import { evaluateSl00RouteShellGuard } from '../guards/index.js';

export const OPS_SHELL_ROUTES = [
  '/ops/platform',
  '/ops/security',
  '/ops/config',
  '/ops/integrations',
] as const;

export const OPS_SHELL_GUARD = evaluateSl00RouteShellGuard('ops');
