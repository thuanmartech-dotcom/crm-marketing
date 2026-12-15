/**
 * SL00 Route-Guard & Cache Isolation Contracts (UX-IA-DESIGN-SYSTEM.md §2.1 & SL00 §4.3).
 * In SL00, ONLY Shell 3 (/ops/*) is active; /app/*, /portal/* and /ext/* strictly return
 * 404 CAPABILITY_DISABLED and keep isolated cache keys.
 */
export type RouteShellId = 'ops' | 'app' | 'portal' | 'ext';

export interface RouteShellGuardDecision {
  readonly shell: RouteShellId;
  readonly allowed: boolean;
  readonly httpStatus: 200 | 404;
  readonly code: 'OK' | 'CAPABILITY_DISABLED';
  readonly isolatedCacheNamespace: string;
}

export function evaluateSl00RouteShellGuard(shell: RouteShellId): RouteShellGuardDecision {
  if (shell === 'ops') {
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
