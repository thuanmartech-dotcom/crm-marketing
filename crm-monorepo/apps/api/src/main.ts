import { SL00_REGISTERED_MODULE_SCOPES } from './app.module.js';

export function getSl00ApiBootstrapManifest(): readonly string[] {
  return SL00_REGISTERED_MODULE_SCOPES;
}
