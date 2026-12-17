export type RuntimeEnvironment = 'development' | 'test' | 'staging' | 'uat' | 'production';

export interface NonProdSendGuardInput {
  readonly runtimeEnv: RuntimeEnvironment;
  readonly policyEnabled: boolean;
  readonly blockLiveProviders: boolean;
  readonly isMockTransport: boolean;
  readonly providerName: string;
}

export interface NonProdSendGuardResult {
  readonly allowed: boolean;
  readonly httpStatus: 200 | 422;
  readonly errorCode: 'NON_PROD_SEND_GUARD_BLOCKED' | null;
  readonly message: string;
}

/**
 * Pure deterministic Non-Prod Send Guard (`Master 7.5`, `SL00-T12`).
 * Blocks 100% of live external provider dispatches from any non-production environment
 * (`development`, `test`, `staging`, `uat`) whenever `blockLiveProviders` is active.
 */
export function evaluateNonProdSendGuard(input: NonProdSendGuardInput): NonProdSendGuardResult {
  if (input.runtimeEnv === 'production') {
    return {
      allowed: true,
      httpStatus: 200,
      errorCode: null,
      message: 'Production runtime permitted',
    };
  }

  if (input.isMockTransport) {
    return {
      allowed: true,
      httpStatus: 200,
      errorCode: null,
      message: 'Mock/sandbox harness transport permitted in non-prod',
    };
  }

  if (input.policyEnabled && input.blockLiveProviders) {
    return {
      allowed: false,
      httpStatus: 422,
      errorCode: 'NON_PROD_SEND_GUARD_BLOCKED',
      message: `Master 7.5 Non-Prod Send Guard: Blocked live dispatch to provider '${input.providerName}' from environment '${input.runtimeEnv}'`,
    };
  }

  return {
    allowed: true,
    httpStatus: 200,
    errorCode: null,
    message: 'Non-prod send guard disabled by explicit policy',
  };
}
