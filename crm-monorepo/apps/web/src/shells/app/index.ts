import { createElement } from 'react';
import { NonDisclosureNotFoundCard } from '@crm/ui';
import { evaluateSl00RouteShellGuard } from '../guards/index.js';

export const APP_SHELL_GUARD = evaluateSl00RouteShellGuard('app');

/**
 * Shell 1 (`/app/*`) is hard-locked to `404 CAPABILITY_DISABLED` in SL00 (`RV20`).
 * Renders ZERO SL01–SL11 menus, tabs, or domain buttons.
 */
export function LockedAppShellView({ pathname = '/app' }: { readonly pathname?: string }) {
  return createElement(NonDisclosureNotFoundCard, {
    code: 'CAPABILITY_DISABLED',
    requestedPath: pathname,
  });
}
