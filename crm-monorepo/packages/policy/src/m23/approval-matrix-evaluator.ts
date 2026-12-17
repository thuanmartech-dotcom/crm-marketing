import type { OperatingMode } from '@crm/contracts/common';
import type {
  EvaluateApprovalMatrixInput,
  EvaluateApprovalMatrixOutput,
} from '@crm/contracts/c23';

export interface ApprovalMatrixRuleRecord {
  readonly id: string;
  readonly policyVersionId: string | null;
  readonly domainModule: string;
  readonly actionType: string;
  readonly branchId: string | null;
  readonly legalEntityId: string | null;
  readonly currency: string | null;
  readonly thresholdMin: string | null;
  readonly thresholdMax: string | null;
  readonly scheduleDeltaMinDays: number | null;
  readonly approverChain: ReadonlyArray<{
    readonly step_no: number;
    readonly approver_role_code: string;
    readonly sla_hours?: number;
  }>;
  readonly slaHours: number;
  readonly status: 'DRAFT' | 'REVIEWED' | 'ACTIVE' | 'SUPERSEDED';
  readonly effectiveFrom: string;
}

export interface MakerCheckerEvaluationResult {
  readonly allowed: boolean;
  readonly httpStatus: 200 | 403;
  readonly errorCode: 'SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE' | null;
  readonly selfApprovedInPilotMode: boolean;
  readonly requiresOwnerCeoAlert: boolean;
  readonly effectiveApproverId: string;
}

export interface OperatingModeTransitionEvaluationResult {
  readonly allowed: boolean;
  readonly httpStatus: 200 | 403 | 422;
  readonly errorCode:
    | 'SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE'
    | 'TEAM_MODE_MIN_APPROVERS_UNMET'
    | 'MODE_DOWNGRADE_QUORUM_UNMET'
    | null;
  readonly message: string;
  readonly uniqueIndependentApproverCount: number;
}

/**
 * Exact decimal string scaling (x 10^6) into BigInt — strictly avoids IEEE-754 float drift.
 */
function parseDecimalToScaledBigInt(raw: string): bigint {
  const trimmed = raw.trim();
  const negative = trimmed.startsWith('-');
  const unsigned = negative ? trimmed.slice(1) : trimmed;
  const parts = unsigned.split('.');
  const intPart = parts[0] ?? '0';
  const fracPart = (parts[1] ?? '').padEnd(6, '0').slice(0, 6);
  const value = BigInt(intPart) * 1_000_000n + BigInt(fracPart);
  return negative ? -value : value;
}

/**
 * Pure deterministic Approval Matrix evaluator (C23 §2.2 & INV-14).
 * Returns POLICY_MISSING_FAIL_CLOSED when no ACTIVE rule matches.
 */
export function evaluateApprovalMatrixRules(params: {
  input: EvaluateApprovalMatrixInput;
  rules: readonly ApprovalMatrixRuleRecord[];
  operatingMode: OperatingMode;
  nowUtc?: Date;
}): {
  readonly matched: boolean;
  readonly httpStatus: 200 | 422;
  readonly output: EvaluateApprovalMatrixOutput;
} {
  const nowMs = (params.nowUtc ?? new Date()).getTime();
  const { input, rules, operatingMode } = params;

  const candidates = rules.filter((r) => {
    if (r.status !== 'ACTIVE') return false;
    if (Date.parse(r.effectiveFrom) > nowMs) return false;
    if (r.domainModule !== input.domain_module || r.actionType !== input.action_type) return false;
    if (r.branchId !== null && r.branchId !== input.branch_id) return false;
    if (r.legalEntityId !== null && r.legalEntityId !== input.legal_entity_id) return false;
    if (r.currency !== null && r.currency !== input.currency) return false;

    if (r.thresholdMin !== null || r.thresholdMax !== null) {
      if (input.monetary_delta === null) return false;
      const val = parseDecimalToScaledBigInt(input.monetary_delta);
      if (r.thresholdMin !== null && val < parseDecimalToScaledBigInt(r.thresholdMin)) return false;
      if (r.thresholdMax !== null && val > parseDecimalToScaledBigInt(r.thresholdMax)) return false;
    }

    if (r.scheduleDeltaMinDays !== null) {
      if (input.schedule_delta_days === null || input.schedule_delta_days < r.scheduleDeltaMinDays) {
        return false;
      }
    }

    return true;
  });

  // Prefer more specific scope (branch + legal_entity + threshold) deterministically
  candidates.sort((a, b) => {
    const score = (r: ApprovalMatrixRuleRecord): number =>
      (r.branchId ? 4 : 0) + (r.legalEntityId ? 2 : 0) + (r.thresholdMin !== null ? 1 : 0);
    return score(b) - score(a);
  });

  const matched = candidates[0];
  if (!matched) {
    return {
      matched: false,
      httpStatus: 422,
      output: {
        matched_rule_id: null,
        matched_policy_version_id: null,
        evaluation_status: 'POLICY_MISSING_FAIL_CLOSED',
        tenant_operating_mode: operatingMode,
        requires_dual_control: operatingMode === 'TEAM',
        required_steps: [],
        correlation_id: input.correlation_id,
        schema_version: '1.0',
      },
    };
  }

  return {
    matched: true,
    httpStatus: 200,
    output: {
      matched_rule_id: matched.id,
      matched_policy_version_id: matched.policyVersionId,
      evaluation_status: 'RULE_MATCHED',
      tenant_operating_mode: operatingMode,
      requires_dual_control: operatingMode === 'TEAM',
      required_steps: matched.approverChain.map((step) => ({
        step_no: step.step_no,
        approver_role_code: step.approver_role_code,
        sla_hours: step.sla_hours ?? matched.slaHours,
      })),
      correlation_id: input.correlation_id,
      schema_version: '1.0',
    },
  };
}

/**
 * Pure Maker != Checker guard (`INV-22`, `GM-08`, `SL00-T06`):
 * - In `TEAM` mode: blocks when `COALESCE(delegated_from_id, approver_id) === maker_id`
 *   OR `approver_id === maker_id` with HTTP 403 `SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE`.
 * - In `SOLO_PILOT` mode: permits self-approval ONLY with explicit audit flag
 *   `self_approved_in_pilot_mode = true` and immediate Owner/CEO alert.
 */
export function evaluateMakerCheckerGuard(params: {
  operatingMode: OperatingMode;
  makerId: string;
  approverId: string;
  delegatedFromId?: string | null;
}): MakerCheckerEvaluationResult {
  const effectiveApproverId = params.delegatedFromId ?? params.approverId;
  const isSelfApproval =
    effectiveApproverId === params.makerId || params.approverId === params.makerId;

  if (params.operatingMode === 'TEAM' && isSelfApproval) {
    return {
      allowed: false,
      httpStatus: 403,
      errorCode: 'SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE',
      selfApprovedInPilotMode: false,
      requiresOwnerCeoAlert: true,
      effectiveApproverId,
    };
  }

  if (params.operatingMode === 'SOLO_PILOT' && isSelfApproval) {
    return {
      allowed: true,
      httpStatus: 200,
      errorCode: null,
      selfApprovedInPilotMode: true,
      requiresOwnerCeoAlert: true,
      effectiveApproverId,
    };
  }

  return {
    allowed: true,
    httpStatus: 200,
    errorCode: null,
    selfApprovedInPilotMode: false,
    requiresOwnerCeoAlert: false,
    effectiveApproverId,
  };
}

/**
 * Pure bidirectional Operating Mode transition guard (`ADR-003`, `GM-08`, `INV-22`, `SL00-T06`):
 * - `SOLO_PILOT -> TEAM`: requires `>= 3` independent active approvers (`422 TEAM_MODE_MIN_APPROVERS_UNMET`).
 * - `TEAM -> SOLO_PILOT`: forbids self-downgrade (`403 SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE`)
 *   and requires `>= 2` independent approvers distinct from maker_id (accounting for delegation)
 *   INCLUDING at least one Owner/CEO approval (`422 MODE_DOWNGRADE_QUORUM_UNMET`).
 */
export function evaluateOperatingModeTransition(params: {
  currentMode: OperatingMode;
  targetMode: OperatingMode;
  makerId: string;
  approverIds: readonly string[];
  delegatedFromIds: readonly (string | null)[];
  independentEligibleApproverCount: number;
  hasOwnerCeoApproval: boolean;
  minApproversForTeam?: number;
}): OperatingModeTransitionEvaluationResult {
  const minTeam = params.minApproversForTeam ?? 3;

  if (params.currentMode === params.targetMode) {
    return {
      allowed: true,
      httpStatus: 200,
      errorCode: null,
      message: `Operating mode is already ${params.targetMode}`,
      uniqueIndependentApproverCount: params.independentEligibleApproverCount,
    };
  }

  if (params.currentMode === 'SOLO_PILOT' && params.targetMode === 'TEAM') {
    if (params.independentEligibleApproverCount < minTeam) {
      return {
        allowed: false,
        httpStatus: 422,
        errorCode: 'TEAM_MODE_MIN_APPROVERS_UNMET',
        message: `GM-08: Upgrading SOLO_PILOT -> TEAM requires >= ${minTeam} independent approvers (found ${params.independentEligibleApproverCount})`,
        uniqueIndependentApproverCount: params.independentEligibleApproverCount,
      };
    }
    return {
      allowed: true,
      httpStatus: 200,
      errorCode: null,
      message: 'Upgrade SOLO_PILOT -> TEAM authorized',
      uniqueIndependentApproverCount: params.independentEligibleApproverCount,
    };
  }

  // TEAM -> SOLO_PILOT downgrade
  const independentApprovers = new Set<string>();
  for (let i = 0; i < params.approverIds.length; i++) {
    const approverId = params.approverIds[i];
    if (!approverId) continue;
    const delegatedFromId = params.delegatedFromIds[i] ?? null;
    const effective = delegatedFromId ?? approverId;
    if (effective === params.makerId || approverId === params.makerId) {
      return {
        allowed: false,
        httpStatus: 403,
        errorCode: 'SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE',
        message:
          'ADR-003 / INV-22: Self-downgrading TEAM -> SOLO_PILOT is strictly forbidden (Maker != Checker)',
        uniqueIndependentApproverCount: independentApprovers.size,
      };
    }
    independentApprovers.add(effective);
  }

  if (independentApprovers.size < 2 || !params.hasOwnerCeoApproval) {
    return {
      allowed: false,
      httpStatus: 422,
      errorCode: 'MODE_DOWNGRADE_QUORUM_UNMET',
      message:
        'ADR-003: Downgrading TEAM -> SOLO_PILOT requires >= 2 independent approvers including Owner/CEO',
      uniqueIndependentApproverCount: independentApprovers.size,
    };
  }

  return {
    allowed: true,
    httpStatus: 200,
    errorCode: null,
    message: 'Downgrade TEAM -> SOLO_PILOT authorized',
    uniqueIndependentApproverCount: independentApprovers.size,
  };
}
