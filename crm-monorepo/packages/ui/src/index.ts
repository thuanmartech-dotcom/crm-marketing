import type { ErrorEnvelope } from '@crm/contracts/common';

/**
 * SL00 Stage 1 placeholder for UX-IA-DESIGN-SYSTEM tokens & global UI error contract.
 * Strictly isolated from @crm/shared-kernel and @crm/db-migrations (ADR-010 §3).
 */
export interface UiErrorPolicyResult {
  readonly preserveDraft: boolean;
  readonly forceLogoutAndWipeCache: boolean;
  readonly code: ErrorEnvelope['code'];
}

export function classifyGlobalUiError(status: number, envelope: ErrorEnvelope): UiErrorPolicyResult {
  if (status === 401) {
    return {
      preserveDraft: false,
      forceLogoutAndWipeCache: true,
      code: envelope.code,
    };
  }
  return {
    preserveDraft: status === 403 || status === 409 || status === 422 || status === 503,
    forceLogoutAndWipeCache: false,
    code: envelope.code,
  };
}
