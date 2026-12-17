import { describe, expect, it } from 'vitest';
import {
  canonicalizeEndpoint,
  computeHmacSha256Hex,
  detectSensitiveDataClassesInText,
  evaluateApprovalMatrixRules,
  evaluateBreakGlassPolicy,
  evaluateFeatureFlagCapability,
  evaluateMakerCheckerGuard,
  evaluateNonProdSendGuard,
  evaluateOperatingModeTransition,
  evaluatePolicyVersionFailClosed,
  evaluateSystemCalendarShift,
  redactSensitiveText,
  redactStructuredObject,
  validateFeatureFlagActivationClosure,
} from '../src/m23/index.js';

const CORR_ID = '11111111-1111-4111-8111-111111111111';
const TENANT_ID = '00000000-0000-4000-8000-000000000001';
const WS_ID = '00000000-0000-4000-8000-000000000020';
const USER_A = '22222222-2222-4222-8222-222222222221';
const USER_B = '22222222-2222-4222-8222-222222222222';
const USER_C = '22222222-2222-4222-8222-222222222223';

describe('packages/policy/src/m23 pure deterministic evaluators', () => {
  it('INV-14: Policy_Versions fails closed with 422 POLICY_MISSING_FAIL_CLOSED on missing/DRAFT/future', () => {
    const missing = evaluatePolicyVersionFailClosed({
      record: null,
      policyCode: 'M23_DLP_THRESHOLDS',
      correlationId: CORR_ID,
    });
    expect(missing.allowed).toBe(false);
    expect(missing.httpStatus).toBe(422);
    expect(missing.errorCode).toBe('POLICY_MISSING_FAIL_CLOSED');
    expect(missing.output.config_payload).toBeNull();

    const draft = evaluatePolicyVersionFailClosed({
      record: {
        policyDefinitionId: TENANT_ID,
        policyVersionId: WS_ID,
        policyCode: 'M23_DLP_THRESHOLDS',
        domainModule: 'M23',
        versionNo: 1,
        status: 'DRAFT',
        ownerRoleId: USER_A,
        effectiveFrom: null,
        configPayload: { threshold: 10 },
      },
      policyCode: 'M23_DLP_THRESHOLDS',
      correlationId: CORR_ID,
    });
    expect(draft.allowed).toBe(false);
    expect(draft.httpStatus).toBe(422);
    expect(draft.output.config_payload).toBeNull();

    const active = evaluatePolicyVersionFailClosed({
      record: {
        policyDefinitionId: TENANT_ID,
        policyVersionId: WS_ID,
        policyCode: 'M23_OPERATING_MODE_GOVERNANCE',
        domainModule: 'M23',
        versionNo: 1,
        status: 'ACTIVE',
        ownerRoleId: USER_A,
        effectiveFrom: '2026-12-01T00:00:00Z',
        configPayload: { team_mode_min_approvers: 3 },
      },
      policyCode: 'M23_OPERATING_MODE_GOVERNANCE',
      correlationId: CORR_ID,
      nowUtc: new Date('2026-12-16T00:00:00Z'),
    });
    expect(active.allowed).toBe(true);
    expect(active.httpStatus).toBe(200);
    expect(active.output.config_payload).toEqual({ team_mode_min_approvers: 3 });
  });

  it('GAP-16: System_Calendars returns 422 CALENDAR_NOT_CONFIGURED when DRAFT and computes shifts when ACTIVE', () => {
    const baseInput = {
      tenant_id: TENANT_ID,
      workspace_id: WS_ID,
      branch_id: null,
      legal_entity_id: null,
      calendar_id: null,
      operation: 'ADD_BUSINESS_MINUTES' as const,
      start_at_utc: '2026-12-16T02:00:00Z', // 09:00 Asia/Ho_Chi_Minh (Wed)
      end_at_utc: null,
      minutes_delta: 240, // +4h crosses 12:00-13:30 lunch -> 14:30 VN = 07:30 UTC
      shift_value: null,
      shift_unit: null,
      timezone_override: null,
      correlation_id: CORR_ID,
    };

    const draftRes = evaluateSystemCalendarShift(
      {
        id: TENANT_ID,
        calendarCode: 'VN_DEFAULT',
        timezone: 'Asia/Ho_Chi_Minh',
        workingDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
        shifts: [
          { start: '08:30', end: '12:00' },
          { start: '13:30', end: '17:30' },
        ],
        holidays: [],
        quietHours: { start: '21:00', end: '08:00' },
        versionNo: 1,
        status: 'DRAFT',
      },
      baseInput,
    );
    expect(draftRes.ok).toBe(false);
    if (!draftRes.ok) {
      expect(draftRes.httpStatus).toBe(422);
      expect(draftRes.code).toBe('CALENDAR_NOT_CONFIGURED');
    }

    const activeRes = evaluateSystemCalendarShift(
      {
        id: TENANT_ID,
        calendarCode: 'VN_DEFAULT',
        timezone: 'Asia/Ho_Chi_Minh',
        workingDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
        shifts: [
          { start: '08:30', end: '12:00' },
          { start: '13:30', end: '17:30' },
        ],
        holidays: [],
        quietHours: { start: '21:00', end: '08:00' },
        versionNo: 1,
        status: 'ACTIVE',
      },
      baseInput,
    );
    expect(activeRes.ok).toBe(true);
    if (activeRes.ok) {
      expect(activeRes.output.computed_at_utc).toBe('2026-12-16T07:30:00.000Z');
      expect(activeRes.output.is_within_working_shift).toBe(true);
      expect(activeRes.output.is_within_quiet_hours).toBe(false);
    }
  });

  it('RV20: Feature_Flag_Configs blocks OFF capabilities (404 CAPABILITY_DISABLED) and enforces dependency closure (422)', () => {
    const offCheck = evaluateFeatureFlagCapability('SL01_INTERNAL_WORK', 'OFF');
    expect(offCheck.enabled).toBe(false);
    expect(offCheck.hideFromDom).toBe(true);
    expect(offCheck.httpStatus).toBe(404);
    expect(offCheck.errorCode).toBe('CAPABILITY_DISABLED');

    const depCheck = validateFeatureFlagActivationClosure({
      flagKey: 'ENABLE_M21_API_READ_P1',
      targetState: 'ON',
      currentFlagStates: { SL00_CORE_KERNEL: 'ON', ENABLE_M21_CORE_P0: 'OFF' },
    });
    expect(depCheck.allowed).toBe(false);
    expect(depCheck.httpStatus).toBe(422);
    expect(depCheck.errorCode).toBe('FEATURE_FLAG_DEPENDENCY_UNMET');
    expect(depCheck.missingDependencies).toContain('ENABLE_M21_CORE_P0');
  });

  it('GM-08 / INV-22: Maker != Checker (including delegation) & Operating Mode SOLO_PILOT <-> TEAM rules', () => {
    const pilotSelf = evaluateMakerCheckerGuard({
      operatingMode: 'SOLO_PILOT',
      makerId: USER_A,
      approverId: USER_A,
    });
    expect(pilotSelf.allowed).toBe(true);
    expect(pilotSelf.selfApprovedInPilotMode).toBe(true);

    const teamSelf = evaluateMakerCheckerGuard({
      operatingMode: 'TEAM',
      makerId: USER_A,
      approverId: USER_A,
    });
    expect(teamSelf.allowed).toBe(false);
    expect(teamSelf.httpStatus).toBe(403);
    expect(teamSelf.errorCode).toBe('SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE');

    // Delegated back to maker_id MUST still be blocked in TEAM mode
    const teamDelegatedSelf = evaluateMakerCheckerGuard({
      operatingMode: 'TEAM',
      makerId: USER_A,
      approverId: USER_B,
      delegatedFromId: USER_A,
    });
    expect(teamDelegatedSelf.allowed).toBe(false);
    expect(teamDelegatedSelf.httpStatus).toBe(403);
    expect(teamDelegatedSelf.errorCode).toBe('SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE');

    // Upgrade SOLO_PILOT -> TEAM requires >= 3 independent approvers
    const upgradeFail = evaluateOperatingModeTransition({
      currentMode: 'SOLO_PILOT',
      targetMode: 'TEAM',
      makerId: USER_A,
      approverIds: [USER_A],
      delegatedFromIds: [null],
      independentEligibleApproverCount: 2,
      hasOwnerCeoApproval: true,
    });
    expect(upgradeFail.allowed).toBe(false);
    expect(upgradeFail.httpStatus).toBe(422);

    const upgradePass = evaluateOperatingModeTransition({
      currentMode: 'SOLO_PILOT',
      targetMode: 'TEAM',
      makerId: USER_A,
      approverIds: [USER_A, USER_B, USER_C],
      delegatedFromIds: [null, null, null],
      independentEligibleApproverCount: 3,
      hasOwnerCeoApproval: true,
    });
    expect(upgradePass.allowed).toBe(true);

    // Downgrade TEAM -> SOLO_PILOT forbids self-approval and requires >= 2 independent approvers incl Owner/CEO
    const downgradeSelf = evaluateOperatingModeTransition({
      currentMode: 'TEAM',
      targetMode: 'SOLO_PILOT',
      makerId: USER_A,
      approverIds: [USER_A, USER_B],
      delegatedFromIds: [null, null],
      independentEligibleApproverCount: 3,
      hasOwnerCeoApproval: true,
    });
    expect(downgradeSelf.allowed).toBe(false);
    expect(downgradeSelf.httpStatus).toBe(403);

    const downgradeOk = evaluateOperatingModeTransition({
      currentMode: 'TEAM',
      targetMode: 'SOLO_PILOT',
      makerId: USER_A,
      approverIds: [USER_B, USER_C],
      delegatedFromIds: [null, null],
      independentEligibleApproverCount: 3,
      hasOwnerCeoApproval: true,
    });
    expect(downgradeOk.allowed).toBe(true);
  });

  it('Approval matrix evaluation fails closed when no ACTIVE rule matches', () => {
    const res = evaluateApprovalMatrixRules({
      input: {
        tenant_id: TENANT_ID,
        workspace_id: WS_ID,
        domain_module: 'M23',
        action_type: 'BREAK_GLASS_ACCESS',
        legal_entity_id: null,
        branch_id: null,
        currency: 'VND',
        monetary_delta: null,
        schedule_delta_days: null,
        requester_id: USER_A,
        target_resource_type: 'BREAK_GLASS_REQUEST',
        target_resource_id: WS_ID,
        correlation_id: CORR_ID,
      },
      rules: [],
      operatingMode: 'TEAM',
    });
    expect(res.matched).toBe(false);
    expect(res.httpStatus).toBe(422);
    expect(res.output.evaluation_status).toBe('POLICY_MISSING_FAIL_CLOSED');
  });

  it('GM-08: Break-Glass guard enforces incident_ticket_id, ttl <= 240, M22_PAYROLL, and TEAM SoD', () => {
    expect(
      evaluateBreakGlassPolicy({
        incidentTicketId: '',
        ttlMinutes: 60,
        scopeResourceTypes: ['AUDIT_LOG'],
        hrPayrollExplicitlyApproved: false,
        operatingMode: 'TEAM',
        requestedBy: USER_A,
        userId: USER_A,
      }).httpStatus,
    ).toBe(422);

    expect(
      evaluateBreakGlassPolicy({
        incidentTicketId: 'INC-2026-001',
        ttlMinutes: 300,
        scopeResourceTypes: ['AUDIT_LOG'],
        hrPayrollExplicitlyApproved: false,
        operatingMode: 'TEAM',
        requestedBy: USER_A,
        userId: USER_A,
      }).httpStatus,
    ).toBe(422);

    expect(
      evaluateBreakGlassPolicy({
        incidentTicketId: 'INC-2026-002',
        ttlMinutes: 120,
        scopeResourceTypes: ['M22_PAYROLL'],
        hrPayrollExplicitlyApproved: false,
        operatingMode: 'TEAM',
        requestedBy: USER_A,
        userId: USER_A,
      }).httpStatus,
    ).toBe(403);

    expect(
      evaluateBreakGlassPolicy({
        incidentTicketId: 'INC-2026-003',
        ttlMinutes: 120,
        scopeResourceTypes: ['CONTACT'],
        hrPayrollExplicitlyApproved: false,
        operatingMode: 'TEAM',
        requestedBy: USER_A,
        userId: USER_A,
        approvedBy: USER_B,
      }).allowed,
    ).toBe(true);
  });

  it('Master 7.5 Non-Prod Send Guard & NFR11 Redactor + ADR-007 NFKC Canonicalizer', () => {
    const blocked = evaluateNonProdSendGuard({
      runtimeEnv: 'staging',
      policyEnabled: true,
      blockLiveProviders: true,
      isMockTransport: false,
      providerName: 'ZALO_OA',
    });
    expect(blocked.allowed).toBe(false);
    expect(blocked.errorCode).toBe('NON_PROD_SEND_GUARD_BLOCKED');

    const raw =
      'CCCD: 079095001234, SDT 0901234567, STK: 19034567890123, email test.user@example.com, Bearer abcdef1234567890';
    const redacted = redactSensitiveText(raw);
    expect(redacted).not.toContain('079095001234');
    expect(redacted).not.toContain('0901234567');
    expect(redacted).not.toContain('19034567890123');
    expect(redacted).not.toContain('test.user@example.com');
    expect(redacted).not.toContain('abcdef1234567890');

    const dlp = detectSensitiveDataClassesInText(raw);
    expect(dlp).toContain('NATIONAL_ID_CCCD');
    expect(dlp).toContain('BANK_ACCOUNT_OR_PAYMENT');
    expect(dlp).toContain('CONTACT_PII_PHONE_EMAIL');

    const obj = redactStructuredObject({ password: 'secret', note: 'Call 0912345678' });
    expect(obj.password).toBe('[REDACTED]');
    expect(String(obj.note)).not.toContain('0912345678');

    expect(canonicalizeEndpoint({ channel: 'EMAIL', rawEndpoint: '  User.Name@Example.COM \n' })).toBe(
      'user.name@example.com',
    );
    expect(canonicalizeEndpoint({ channel: 'SMS', rawEndpoint: '090-123-4567' })).toBe('+84901234567');
    expect(computeHmacSha256Hex('test-key-v1', '+84901234567')).toMatch(/^[0-9a-f]{64}$/);
  });
});
