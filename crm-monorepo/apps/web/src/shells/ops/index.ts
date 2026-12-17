import { evaluateSl00RouteShellGuard } from '../guards/index.js';

export const OPS_SHELL_GUARD = evaluateSl00RouteShellGuard('ops');

export const OPS_ACTIVE_SUBMODULES = [
  '/ops/platform',
  '/ops/security',
  '/ops/config',
  '/ops/integrations',
] as const;

export * from './OpsPlatformPage.js';
export * from './OpsSecurityPage.js';
export * from './OpsConfigPage.js';
export * from './OpsIntegrationsPage.js';
