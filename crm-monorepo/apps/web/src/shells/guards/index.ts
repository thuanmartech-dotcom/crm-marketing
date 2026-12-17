/**
 * SL00 Route-Guard & Cache Isolation Contracts (`UX-IA-DESIGN-SYSTEM.md §2.1`, `RV20`, `SL00 §4.3`).
 * - In SL00, ONLY Shell 3 (`/ops/*`) is active; `/app/*`, `/portal/*`, `/ext/*` strictly return `404 CAPABILITY_DISABLED`.
 * - `PORTAL_CLIENT` attempting to enter `/ops/*` is strictly blocked with `404 RESOURCE_NOT_FOUND_OR_DENIED` (`0 hidden_count`).
 * - Every shell has a completely isolated cache namespace.
 */
export type RouteShellId = 'ops' | 'app' | 'portal' | 'ext';
export type RoutePrincipalType = 'USER' | 'PORTAL_CLIENT' | 'SERVICE_PRINCIPAL';

export interface RouteShellGuardDecision {
  readonly shell: RouteShellId;
  readonly allowed: boolean;
  readonly httpStatus: 200 | 404;
  readonly code: 'OK' | 'CAPABILITY_DISABLED' | 'RESOURCE_NOT_FOUND_OR_DENIED';
  readonly isolatedCacheNamespace: string;
}

export function evaluateSl00RouteShellGuard(
  shell: RouteShellId,
  principalType: RoutePrincipalType = 'USER',
): RouteShellGuardDecision {
  if (shell === 'ops') {
    if (principalType === 'PORTAL_CLIENT') {
      return {
        shell,
        allowed: false,
        httpStatus: 404,
        code: 'RESOURCE_NOT_FOUND_OR_DENIED',
        isolatedCacheNamespace: 'crm-cache:shell:ops:denied',
      };
    }
    return {
      shell,
      allowed: true,
      httpStatus: 200,
      code: 'OK',
      isolatedCacheNamespace: 'crm-cache:shell:ops',
    };
  }
  return {
    shell,
    allowed: false,
    httpStatus: 404,
    code: 'CAPABILITY_DISABLED',
    isolatedCacheNamespace: `crm-cache:shell:${shell}:disabled`,
  };
}
