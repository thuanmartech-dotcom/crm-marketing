import { createElement } from 'react';
import { NonDisclosureNotFoundCard } from '@crm/ui';
import { evaluateSl00RouteShellGuard } from '../guards/index.js';

export const EXT_SHELL_GUARD = evaluateSl00RouteShellGuard('ext');

/**
 * Shell 4 (`/ext/*`) is hard-locked to `404 CAPABILITY_DISABLED` in SL00 (`RV20`).
 */
export function LockedExtShellView({ pathname = '/ext' }: { readonly pathname?: string }) {
  return createElement(NonDisclosureNotFoundCard, {
    code: 'CAPABILITY_DISABLED',
    requestedPath: pathname,
  });
}
