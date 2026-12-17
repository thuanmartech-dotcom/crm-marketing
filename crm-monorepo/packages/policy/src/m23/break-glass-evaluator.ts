import type { OperatingMode } from '@crm/contracts/common';

export const BREAK_GLASS_MAX_TTL_MINUTES_GM08 = 240 as const;

const PAYROLL_SCOPE_RE = /(?:^M22_PAYROLL$|^PAYROLL$|SALARY_PAYMENT|HR_PAYROLL)/i;

export interface BreakGlassPolicyInput {
  readonly incidentTicketId: string | null | undefined;
  readonly ttlMinutes: number;
  readonly scopeResourceTypes: readonly string[];
  readonly hrPayrollExplicitlyApproved: boolean;
  readonly operatingMode: OperatingMode;
  readonly requestedBy: string;
  readonly userId: string;
  readonly approvedBy?: string | null;
  readonly delegatedFromId?: string | null;
}

export interface BreakGlassPolicyResult {
  readonly allowed: boolean;
  readonly httpStatus: 200 | 403 | 422;
  readonly errorCode:
    | 'BREAK_GLASS_INCIDENT_TICKET_REQUIRED'
    | 'BREAK_GLASS_TTL_EXCEEDED'
    | 'BREAK_GLASS_PAYROLL_APPROVAL_REQUIRED'
    | 'SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE'
    | null;
  readonly message: string;
  readonly selfApprovedInPilotMode: boolean;
}

/**
 * Pure deterministic Break-Glass Policy Guard (`GM-08`, `ADR-003`, `INV-22`, `SL00-T07`):
 * 1. Requires non-empty `incident_ticket_id` (`422`).
 * 2. Requires `0 < ttl_minutes <= 240` (`422`).
 * 3. Blocks any HR/Payroll scope (`M22_PAYROLL`, `PAYROLL`, `SALARY_PAYMENT_BATCH`)
 *    unless `hr_payroll_explicitly_approved === true` (`403`).
 * 4. Enforces `Maker != Checker` in `TEAM` mode (`403`).
 */
export function evaluateBreakGlassPolicy(input: BreakGlassPolicyInput): BreakGlassPolicyResult {
  if (!input.incidentTicketId || input.incidentTicketId.trim().length === 0) {
    return {
      allowed: false,
      httpStatus: 422,
      errorCode: 'BREAK_GLASS_INCIDENT_TICKET_REQUIRED',
      message: 'GM-08: Break-Glass request requires a non-empty incident_ticket_id',
      selfApprovedInPilotMode: false,
    };
  }

  if (
    !Number.isInteger(input.ttlMinutes) ||
    input.ttlMinutes <= 0 ||
    input.ttlMinutes > BREAK_GLASS_MAX_TTL_MINUTES_GM08
  ) {
    return {
      allowed: false,
      httpStatus: 422,
      errorCode: 'BREAK_GLASS_TTL_EXCEEDED',
      message: `GM-08: Break-Glass ttl_minutes must be between 1 and ${BREAK_GLASS_MAX_TTL_MINUTES_GM08} (received ${input.ttlMinutes})`,
      selfApprovedInPilotMode: false,
    };
  }

  const touchesPayroll = input.scopeResourceTypes.some((rt) => PAYROLL_SCOPE_RE.test(rt));
  if (touchesPayroll && !input.hrPayrollExplicitlyApproved) {
    return {
      allowed: false,
      httpStatus: 403,
      errorCode: 'BREAK_GLASS_PAYROLL_APPROVAL_REQUIRED',
      message:
        'GM-08 / Master 6.8: Break-Glass targeting M22_PAYROLL requires hr_payroll_explicitly_approved = true',
      selfApprovedInPilotMode: false,
    };
  }

  if (input.approvedBy) {
    const effectiveApprover = input.delegatedFromId ?? input.approvedBy;
    const isSelfApproval =
      effectiveApprover === input.requestedBy ||
      effectiveApprover === input.userId ||
      input.approvedBy === input.requestedBy ||
      input.approvedBy === input.userId;

    if (input.operatingMode === 'TEAM' && isSelfApproval) {
      return {
        allowed: false,
        httpStatus: 403,
        errorCode: 'SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE',
        message: 'INV-22: TEAM mode forbids self-approval of Break-Glass requests',
        selfApprovedInPilotMode: false,
      };
    }

    if (input.operatingMode === 'SOLO_PILOT' && isSelfApproval) {
      return {
        allowed: true,
        httpStatus: 200,
        errorCode: null,
        message: 'Break-Glass authorized in SOLO_PILOT mode (self_approved_in_pilot_mode = true)',
        selfApprovedInPilotMode: true,
      };
    }
  }

  return {
    allowed: true,
    httpStatus: 200,
    errorCode: null,
    message: 'Break-Glass policy check passed',
    selfApprovedInPilotMode: false,
  };
}
