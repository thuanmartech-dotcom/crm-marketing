import { createElement } from 'react';
import { NonDisclosureNotFoundCard } from '@crm/ui';
import { evaluateSl00RouteShellGuard } from '../guards/index.js';

export const PORTAL_SHELL_GUARD = evaluateSl00RouteShellGuard('portal');

/**
 * Shell 2 (`/portal/*`) is hard-locked to `404 CAPABILITY_DISABLED` in SL00 (`RV20`).
 */
export function LockedPortalShellView({ pathname = '/portal' }: { readonly pathname?: string }) {
  return createElement(NonDisclosureNotFoundCard, {
    code: 'CAPABILITY_DISABLED',
    requestedPath: pathname,
  });
}
