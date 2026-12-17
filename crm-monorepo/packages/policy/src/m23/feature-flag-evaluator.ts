import type { FeatureFlagState } from '@crm/contracts/c23';

/**
 * Canonical Feature Flag Dependency Graph (SL00 §2.3, RV20, SL00-T09).
 * Prevents enabling downstream flags when prerequisite capabilities are OFF.
 */
export const CANONICAL_FEATURE_FLAG_DEPENDENCIES: Readonly<Record<string, readonly string[]>> = {
  SL00_CORE_KERNEL: [],
  SL01_INTERNAL_WORK: ['SL00_CORE_KERNEL'],
  SL02_OMNICHANNEL_INBOX_MOCK: ['SL00_CORE_KERNEL', 'SL01_INTERNAL_WORK'],
  SL03_PIPELINE_APPOINTMENT_CORE_BI: ['SL02_OMNICHANNEL_INBOX_MOCK'],
  SL04_COMMERCIAL_DELIVERY_CX: ['SL03_PIPELINE_APPOINTMENT_CORE_BI'],
  SL05_FINANCE_CORE: ['SL04_COMMERCIAL_DELIVERY_CX'],
  ENABLE_M21_CORE_P0: ['SL04_COMMERCIAL_DELIVERY_CX'],
  ENABLE_M21_API_READ_P1: [
    'ENABLE_M21_CORE_P0',
    'SL02_OMNICHANNEL_INBOX_MOCK',
    'M19_ADAPTER_CAPABILITY_VERIFIED',
    'M20_PRIVACY_PROCESSING_ACTIVE',
  ],
  ENABLE_M21_FILE_IMPORT_P0: ['ENABLE_M21_CORE_P0'],
  ENABLE_M21_FILE_XLSX_P0: ['ENABLE_M21_FILE_IMPORT_P0'],
  ENABLE_M21_ORDER_DRILLDOWN_P1: ['ENABLE_M21_CORE_P0'],
  ENABLE_M06_AI_COPILOT_P1: ['ENABLE_M20_PLACEHOLDER_VAULT', 'SL02_OMNICHANNEL_INBOX_MOCK'],
  ENABLE_M06_RAG_KNOWLEDGE_P1: ['ENABLE_M06_AI_COPILOT_P1'],
  ENABLE_M24_BULK_ACTIONS: ['SL03_PIPELINE_APPOINTMENT_CORE_BI'],
  ENABLE_M24_ASYNC_EXPORT: ['SL04_COMMERCIAL_DELIVERY_CX'],
  ENABLE_M22_HR_C_PAYROLL_INTERNAL: ['ENABLE_M22_HR_A_CORE', 'ENABLE_M22_HR_B_SHIFT_OT'],
  ENABLE_M22_HR_C_BANK_API_PAYOUT: ['ENABLE_M22_HR_C_PAYROLL_INTERNAL'],
};

export interface FeatureFlagCapabilityCheck {
  readonly flagKey: string;
  readonly state: FeatureFlagState;
  readonly enabled: boolean;
  readonly hideFromDom: boolean;
  readonly httpStatus: 200 | 404;
  readonly errorCode: 'CAPABILITY_DISABLED' | null;
}

export interface FeatureFlagDependencyCheckResult {
  readonly allowed: boolean;
  readonly httpStatus: 200 | 422;
  readonly errorCode: 'FEATURE_FLAG_DEPENDENCY_UNMET' | null;
  readonly missingDependencies: readonly string[];
  readonly verifiedDependencies: readonly string[];
}

export function isFlagStateEnabled(state: FeatureFlagState | null | undefined): boolean {
  return state === 'ON' || state === 'PILOT' || state === 'SHADOW';
}

/**
 * RV20 Fail-Closed Capability Guard: OFF or unknown flags strictly return 404 CAPABILITY_DISABLED
 * and instruct UI to omit 100% of related DOM nodes.
 */
export function evaluateFeatureFlagCapability(
  flagKey: string,
  state: FeatureFlagState | null | undefined,
): FeatureFlagCapabilityCheck {
  const effectiveState: FeatureFlagState = state ?? 'OFF';
  if (effectiveState === 'OFF') {
    return {
      flagKey,
      state: 'OFF',
      enabled: false,
      hideFromDom: true,
      httpStatus: 404,
      errorCode: 'CAPABILITY_DISABLED',
    };
  }
  return {
    flagKey,
    state: effectiveState,
    enabled: true,
    hideFromDom: false,
    httpStatus: 200,
    errorCode: null,
  };
}

/**
 * Validates dependency closure when activating a Feature Flag (SL00-T09, M23-F09).
 * Turning a flag OFF is always allowed (kill-switch), while enabling SHADOW/PILOT/ON
 * requires every declared + canonical dependency to be enabled.
 */
export function validateFeatureFlagActivationClosure(params: {
  flagKey: string;
  targetState: FeatureFlagState;
  declaredDependencies?: readonly string[];
  currentFlagStates: Readonly<Record<string, FeatureFlagState | undefined>>;
}): FeatureFlagDependencyCheckResult {
  if (params.targetState === 'OFF') {
    return {
      allowed: true,
      httpStatus: 200,
      errorCode: null,
      missingDependencies: [],
      verifiedDependencies: [],
    };
  }

  const requiredSet = new Set<string>([
    ...(CANONICAL_FEATURE_FLAG_DEPENDENCIES[params.flagKey] ?? []),
    ...(params.declaredDependencies ?? []),
  ]);

  const missingDependencies: string[] = [];
  const verifiedDependencies: string[] = [];

  for (const dep of requiredSet) {
    const depState = params.currentFlagStates[dep];
    if (isFlagStateEnabled(depState)) {
      verifiedDependencies.push(dep);
    } else {
      missingDependencies.push(dep);
    }
  }

  if (missingDependencies.length > 0) {
    return {
      allowed: false,
      httpStatus: 422,
      errorCode: 'FEATURE_FLAG_DEPENDENCY_UNMET',
      missingDependencies,
      verifiedDependencies,
    };
  }

  return {
    allowed: true,
    httpStatus: 200,
    errorCode: null,
    missingDependencies: [],
    verifiedDependencies,
  };
}
