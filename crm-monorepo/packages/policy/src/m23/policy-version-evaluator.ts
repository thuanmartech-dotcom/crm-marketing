import type { LookupPolicyVersionOutput } from '@crm/contracts/c23';

export interface PolicyVersionRecordInput {
  readonly policyDefinitionId: string;
  readonly policyVersionId: string;
  readonly policyCode: string;
  readonly domainModule: string;
  readonly versionNo: number;
  readonly status: 'DRAFT' | 'REVIEWED' | 'ACTIVE' | 'SUPERSEDED';
  readonly ownerRoleId: string;
  readonly effectiveFrom: string | null;
  readonly configPayload: Record<string, unknown>;
}

export interface PolicyVersionFailClosedEvaluation {
  readonly allowed: boolean;
  readonly httpStatus: 200 | 422;
  readonly errorCode: 'POLICY_MISSING_FAIL_CLOSED' | null;
  readonly output: LookupPolicyVersionOutput;
}

/**
 * Pure deterministic INV-14 Policy_Versions evaluator.
 * Any missing, DRAFT, REVIEWED, SUPERSEDED, or future-dated policy fails closed with
 * HTTP 422 `POLICY_MISSING_FAIL_CLOSED` and config_payload = null.
 */
export function evaluatePolicyVersionFailClosed(params: {
  record: PolicyVersionRecordInput | null | undefined;
  policyCode: string;
  asOfUtc?: string | null;
  correlationId: string;
  nowUtc?: Date;
}): PolicyVersionFailClosedEvaluation {
  const { record, policyCode, correlationId } = params;
  const referenceMs = params.asOfUtc
    ? Date.parse(params.asOfUtc)
    : (params.nowUtc ?? new Date()).getTime();

  if (!record) {
    return {
      allowed: false,
      httpStatus: 422,
      errorCode: 'POLICY_MISSING_FAIL_CLOSED',
      output: {
        policy_definition_id: null,
        policy_version_id: null,
        version_no: null,
        status: 'POLICY_MISSING_FAIL_CLOSED',
        owner_role_id: null,
        effective_from: null,
        config_payload: null,
        fail_closed_reason: `INV-14 Fail-Closed: Policy '${policyCode}' is not configured`,
        correlation_id: correlationId,
        schema_version: '1.0',
      },
    };
  }

  if (record.status !== 'ACTIVE') {
    return {
      allowed: false,
      httpStatus: 422,
      errorCode: 'POLICY_MISSING_FAIL_CLOSED',
      output: {
        policy_definition_id: record.policyDefinitionId,
        policy_version_id: record.policyVersionId,
        version_no: record.versionNo,
        status: 'POLICY_MISSING_FAIL_CLOSED',
        owner_role_id: record.ownerRoleId,
        effective_from: record.effectiveFrom,
        config_payload: null,
        fail_closed_reason: `INV-14 Fail-Closed: Policy '${policyCode}' is in status '${record.status}' (requires ACTIVE)`,
        correlation_id: correlationId,
        schema_version: '1.0',
      },
    };
  }

  if (!record.effectiveFrom || Number.isNaN(Date.parse(record.effectiveFrom))) {
    return {
      allowed: false,
      httpStatus: 422,
      errorCode: 'POLICY_MISSING_FAIL_CLOSED',
      output: {
        policy_definition_id: record.policyDefinitionId,
        policy_version_id: record.policyVersionId,
        version_no: record.versionNo,
        status: 'POLICY_MISSING_FAIL_CLOSED',
        owner_role_id: record.ownerRoleId,
        effective_from: null,
        config_payload: null,
        fail_closed_reason: `INV-14 Fail-Closed: Policy '${policyCode}' is missing a valid effective_from timestamp`,
        correlation_id: correlationId,
        schema_version: '1.0',
      },
    };
  }

  if (Date.parse(record.effectiveFrom) > referenceMs) {
    return {
      allowed: false,
      httpStatus: 422,
      errorCode: 'POLICY_MISSING_FAIL_CLOSED',
      output: {
        policy_definition_id: record.policyDefinitionId,
        policy_version_id: record.policyVersionId,
        version_no: record.versionNo,
        status: 'POLICY_MISSING_FAIL_CLOSED',
        owner_role_id: record.ownerRoleId,
        effective_from: record.effectiveFrom,
        config_payload: null,
        fail_closed_reason: `INV-14 Fail-Closed: Policy '${policyCode}' effective_from (${record.effectiveFrom}) is after reference time`,
        correlation_id: correlationId,
        schema_version: '1.0',
      },
    };
  }

  return {
    allowed: true,
    httpStatus: 200,
    errorCode: null,
    output: {
      policy_definition_id: record.policyDefinitionId,
      policy_version_id: record.policyVersionId,
      version_no: record.versionNo,
      status: 'ACTIVE',
      owner_role_id: record.ownerRoleId,
      effective_from: record.effectiveFrom,
      config_payload: record.configPayload,
      fail_closed_reason: null,
      correlation_id: correlationId,
      schema_version: '1.0',
    },
  };
}
