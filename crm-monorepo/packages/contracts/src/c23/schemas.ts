import { z } from 'zod';
import {
  AssetDomainSchema,
  AssetScanStatusSchema,
  CurrencyCodeSchema,
  FiniteDecimalStringSchema,
  IsoUtcTimestampSchema,
  NonNegativeIntSchema,
  OperatingModeSchema,
  PositiveBigIntNumberSchema,
  PrincipalTypeSchema,
  QueueLaneNameSchema,
  Sha256HexSchema,
  UuidSchema,
} from '../common/index.js';
import { C14ResourceTypeSchema } from '../c14/schemas.js';

/**
 * CONTRACT-M23-PLATFORM-GOVERNANCE-v1.0 (1:1 with 02-specs/contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md)
 */

// --- 2.1 PublishInternalOutboxEvent ---

export const PublishInternalOutboxEventInputSchema = z.object({
  tenant_id: UuidSchema,
  workspace_id: UuidSchema.nullable(),
  lane: QueueLaneNameSchema,
  aggregate_type: z.string().min(1).max(80),
  aggregate_id: UuidSchema,
  aggregate_version: PositiveBigIntNumberSchema,
  event_type: z
    .string()
    .regex(
      /^(?:M\d{2}\.[A-Za-z0-9_]+|hr\.[a-z_]+\.[a-z_]+\.v1)$/,
      'event_type must follow <Module>.<EventName> or legacy hr.<entity>.<action>.v1',
    ),
  envelope_schema_version: z.enum(['1.0', '1.1', '1.2']),
  contract_version: z.literal('1.0'),
  payload_json: z.record(z.unknown()),
  idempotency_key: z.string().min(1).max(160),
  correlation_id: UuidSchema,
  causation_id: UuidSchema.nullable(),
  available_at: IsoUtcTimestampSchema.nullable(),
});
export type PublishInternalOutboxEventInput = z.infer<
  typeof PublishInternalOutboxEventInputSchema
>;

export const PublishInternalOutboxEventOutputSchema = z.object({
  outbox_event_id: UuidSchema,
  lane: QueueLaneNameSchema,
  status: z.literal('PENDING'),
  idempotent_replay: z.boolean(),
  envelope_schema_version: z.enum(['1.0', '1.1', '1.2']),
  contract_version: z.literal('1.0'),
  correlation_id: UuidSchema,
  enqueued_at: IsoUtcTimestampSchema,
});
export type PublishInternalOutboxEventOutput = z.infer<
  typeof PublishInternalOutboxEventOutputSchema
>;

// --- 2.2 EvaluateApprovalMatrix & RecordApprovalDecision ---

export const C23ApprovalDomainModuleSchema = z.enum([
  'M01',
  'M02',
  'M04',
  'M05',
  'M06',
  'M07',
  'M08',
  'M09',
  'M10',
  'M11',
  'M12',
  'M14',
  'M15',
  'M16',
  'M17',
  'M18',
  'M20',
  'M21',
  'M22',
  'M23',
]);
export type C23ApprovalDomainModule = z.infer<typeof C23ApprovalDomainModuleSchema>;

export const C23ApprovalActionTypeSchema = z.enum([
  'CONTACT_MERGE_DUAL_CONTROL',
  'DEAL_WON_REOPEN_CORRECTION',
  'DEAL_WON_FAST_TRACK',
  'JOURNEY_VERSION_ACTIVATION_APPROVAL',
  'JOURNEY_UNKNOWN_OUTCOME_OVERRIDE',
  'REFERRAL_PAYOUT_BATCH_APPROVAL',
  'REFERRAL_DISPUTE_RESOLUTION_APPROVAL',
  'REFERRAL_ATTRIBUTION_OVERRIDE_APPROVAL',
  'REFERRAL_UNKNOWN_OUTCOME_OVERRIDE',
  'QUOTE_DISCOUNT_EXCEPTION',
  'QUOTE_MARGIN_COST_EXCEPTION',
  'QUOTE_PAYMENT_TERMS_EXCEPTION',
  'QUOTE_SCOPE_EXCLUSIONS_EXCEPTION',
  'QUOTE_KPI_LIABILITY_EXCEPTION',
  'QUOTE_EXPIRY_REVALIDATE',
  'CONTRACT_NONSTANDARD_TERM',
  'CONTRACT_START_EXCEPTION',
  'CONTRACT_MEDIA_CREDIT_EXCEPTION',
  'CONTRACT_TERMINATION_SETTLEMENT',
  'CONTRACT_BUYER_GRANT_CHANGE',
  'PAYMENT_THIRD_PARTY_MATCH',
  'PAYMENT_SHORTFALL_WRITE_OFF',
  'PAYMENT_COMMERCIAL_DISCOUNT',
  'PAYMENT_REFUND_APPROVAL',
  'PAYMENT_UNKNOWN_OUTCOME_OVERRIDE',
  'FINANCE_PERIOD_CLOSE_EXCEPTION',
  'OBLIGATION_MANUAL_ADJUSTMENT',
  'COMMISSION_POLICY_SNAPSHOT_OVERRIDE',
  'COMMISSION_POOL_SHARE_CHANGE',
  'COMMISSION_PAYABLE_APPROVAL',
  'COMMISSION_PAYOUT_BATCH_APPROVAL',
  'COMMISSION_ADJUSTMENT',
  'COMMISSION_UNKNOWN_OUTCOME_OVERRIDE',
  'COMMISSION_CLAWBACK_WAIVER',
  'TICKET_REMEDY_PROPOSAL_APPROVAL',
  'TICKET_SLA_EXCEPTION_OVERRIDE',
  'RECOVERY_REMEDY_APPROVAL',
  'CAPA_LESSON_PUBLISH_APPROVAL',
  'CAMPAIGN_ASPECT_CREATIVE_APPROVAL',
  'CAMPAIGN_ASPECT_OFFER_CLAIM_APPROVAL',
  'CAMPAIGN_ASPECT_AUDIENCE_PURPOSE_APPROVAL',
  'CAMPAIGN_ASPECT_BUDGET_SPEND_APPROVAL',
  'CAMPAIGN_ASPECT_COMMERCIAL_TERMS_APPROVAL',
  'LEARNING_SANITIZATION_PUBLISH_APPROVAL',
  'BUDGET_INITIAL_APPROVAL',
  'BUDGET_REVISION_APPROVAL',
  'COST_COMMITMENT_OVERRIDE',
  'MEDIA_FUNDING_AUTHORIZATION_APPROVAL',
  'MEDIA_CREDIT_CAP_APPROVAL',
  'PROJECT_CHANGE_REQUEST',
  'TASK_SELF_REVIEW_OVERRIDE',
  'BUDGET_OVERRUN',
  'BREAK_GLASS_ACCESS',
  'PII_EXPORT_REQUEST',
  'TENANT_MODE_DOWNGRADE',
  'HR_PAYROLL_EXCEPTION',
  'HR_PAYROLL_LOCK_APPROVAL',
  'HR_SALARY_PAYMENT_BATCH_APPROVAL',
  'HR_SALARY_UNKNOWN_OUTCOME_OVERRIDE',
  'HR_ATTENDANCE_REOPEN_APPROVAL',
  'HR_OFFBOARDING_EXCEPTION_APPROVAL',
  'PARTNER_PROFILE_ACTIVATION_OR_MODE_CHANGE',
  'PARTNER_REPORT_CAVEAT_PUBLISH',
  'PARTNER_RECONCILIATION_OVERRIDE',
  'SANITIZED_FALLBACK_APPROVAL',
  'AI_DRAFT_TASK_CONFIRMATION',
  'AI_MODEL_POLICY_ACTIVATION',
  'KPI_DEFINITION_ACTIVATION',
  'HEALTH_OR_ATTRIBUTION_POLICY_ACTIVATION',
  'DATA_QUALITY_EXCEPTION_APPROVAL',
]);
export type C23ApprovalActionType = z.infer<typeof C23ApprovalActionTypeSchema>;

export const EvaluateApprovalMatrixInputSchema = z.object({
  tenant_id: UuidSchema,
  workspace_id: UuidSchema,
  domain_module: C23ApprovalDomainModuleSchema,
  action_type: C23ApprovalActionTypeSchema,
  legal_entity_id: UuidSchema.nullable(),
  branch_id: UuidSchema.nullable(),
  currency: CurrencyCodeSchema.nullable(),
  monetary_delta: FiniteDecimalStringSchema.nullable(),
  schedule_delta_days: z.number().int().safe().nullable(),
  requester_id: UuidSchema,
  target_resource_type: z.string().min(1).max(80),
  target_resource_id: UuidSchema,
  correlation_id: UuidSchema,
});
export type EvaluateApprovalMatrixInput = z.infer<
  typeof EvaluateApprovalMatrixInputSchema
>;

export const ApprovalRequiredStepSchema = z.object({
  step_no: PositiveBigIntNumberSchema,
  approver_role_code: z.string().min(1).max(80),
  sla_hours: PositiveBigIntNumberSchema,
});

export const EvaluateApprovalMatrixOutputSchema = z.object({
  matched_rule_id: UuidSchema.nullable(),
  matched_policy_version_id: UuidSchema.nullable(),
  evaluation_status: z.enum(['RULE_MATCHED', 'POLICY_MISSING_FAIL_CLOSED']),
  tenant_operating_mode: OperatingModeSchema,
  requires_dual_control: z.boolean(),
  required_steps: z.array(ApprovalRequiredStepSchema),
  correlation_id: UuidSchema,
  schema_version: z.literal('1.0'),
});
export type EvaluateApprovalMatrixOutput = z.infer<
  typeof EvaluateApprovalMatrixOutputSchema
>;

export const RecordApprovalDecisionInputSchema = z.object({
  tenant_id: UuidSchema,
  workspace_id: UuidSchema,
  approval_request_id: UuidSchema,
  actor_id: UuidSchema,
  expected_permission_version: PositiveBigIntNumberSchema,
  expected_request_version: PositiveBigIntNumberSchema,
  decision: z.enum(['APPROVED', 'REJECTED', 'RETURNED_FOR_INFO']),
  reason: z.string().min(1).max(1000),
  evidence_asset_id: UuidSchema.nullable(),
  idempotency_key: UuidSchema,
  correlation_id: UuidSchema,
});
export type RecordApprovalDecisionInput = z.infer<
  typeof RecordApprovalDecisionInputSchema
>;

export const RecordApprovalDecisionOutputSchema = z.object({
  approval_decision_id: UuidSchema,
  approval_request_id: UuidSchema,
  request_status: z.enum([
    'PENDING_APPROVAL',
    'APPROVED',
    'REJECTED',
    'RETURNED_FOR_INFO',
    'CANCELLED',
    'EXPIRED',
  ]),
  current_step_no: PositiveBigIntNumberSchema,
  self_approved_in_pilot_mode: z.boolean(),
  locked_policy_version_id: UuidSchema,
  row_version: PositiveBigIntNumberSchema,
  idempotent_replay: z.boolean(),
  decided_at: IsoUtcTimestampSchema,
  correlation_id: UuidSchema,
  schema_version: z.literal('1.0'),
});
export type RecordApprovalDecisionOutput = z.infer<
  typeof RecordApprovalDecisionOutputSchema
>;

// --- 2.3 ComputeBusinessCalendarShift ---

export const ComputeBusinessCalendarShiftInputSchema = z
  .object({
    tenant_id: UuidSchema,
    workspace_id: UuidSchema.nullable(),
    branch_id: UuidSchema.nullable(),
    legal_entity_id: UuidSchema.nullable(),
    calendar_id: UuidSchema.nullable(),
    operation: z.enum([
      'ADD_BUSINESS_MINUTES',
      'NEXT_SHIFT_START',
      'CHECK_QUIET_HOURS',
      'GET_WORKING_MINUTES',
      'SUBTRACT_BUSINESS_DAYS_OR_CALENDAR_SHIFT',
    ]),
    start_at_utc: IsoUtcTimestampSchema,
    end_at_utc: IsoUtcTimestampSchema.nullable(),
    minutes_delta: NonNegativeIntSchema.nullable(),
    shift_value: PositiveBigIntNumberSchema.nullable(),
    shift_unit: z.enum(['CALENDAR_DAYS', 'BUSINESS_DAYS', 'MONTHS']).nullable(),
    timezone_override: z.string().min(1).max(64).nullable(),
    correlation_id: UuidSchema,
  })
  .superRefine((data, ctx) => {
    if (data.operation === 'GET_WORKING_MINUTES' && data.end_at_utc === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['end_at_utc'],
        message: 'end_at_utc is required for GET_WORKING_MINUTES',
      });
    }
    if (data.operation === 'ADD_BUSINESS_MINUTES' && data.minutes_delta === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['minutes_delta'],
        message: 'minutes_delta is required for ADD_BUSINESS_MINUTES',
      });
    }
    if (data.operation === 'SUBTRACT_BUSINESS_DAYS_OR_CALENDAR_SHIFT') {
      if (data.shift_value === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['shift_value'],
          message: 'shift_value (> 0) is required for SUBTRACT_BUSINESS_DAYS_OR_CALENDAR_SHIFT',
        });
      }
      if (data.shift_unit === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['shift_unit'],
          message: 'shift_unit is required for SUBTRACT_BUSINESS_DAYS_OR_CALENDAR_SHIFT',
        });
      }
    }
  });
export type ComputeBusinessCalendarShiftInput = z.infer<
  typeof ComputeBusinessCalendarShiftInputSchema
>;

export const ComputeBusinessCalendarShiftOutputSchema = z.object({
  calendar_id: UuidSchema,
  calendar_version: PositiveBigIntNumberSchema,
  timezone: z.string().min(1).max(64),
  computed_at_utc: IsoUtcTimestampSchema,
  next_shift_start_utc: IsoUtcTimestampSchema,
  is_within_working_shift: z.boolean(),
  is_holiday: z.boolean(),
  is_within_quiet_hours: z.boolean(),
  working_minutes_between: NonNegativeIntSchema.nullable(),
  correlation_id: UuidSchema,
  contract_version: z.literal('1.0'),
  schema_version: z.literal('1.0'),
});
export type ComputeBusinessCalendarShiftOutput = z.infer<
  typeof ComputeBusinessCalendarShiftOutputSchema
>;

// --- 2.4 RegisterAssetVersion & DownloadGatewayStep3 ---

export const RegisterAssetVersionInputSchema = z.object({
  tenant_id: UuidSchema,
  workspace_id: UuidSchema,
  branch_id: UuidSchema.nullable(),
  legal_entity_id: UuidSchema.nullable(),
  business_line_id: UuidSchema.nullable(),
  asset_id: UuidSchema.nullable(),
  asset_domain: AssetDomainSchema,
  owner_resource_type: C14ResourceTypeSchema,
  owner_resource_id: UuidSchema,
  visibility_scope: z.enum(['PERSONAL', 'TEAM', 'WORKSPACE']),
  account_id: UuidSchema.nullable(),
  subject_hmac_sha256: Sha256HexSchema.nullable(),
  object_key: z.string().min(1).max(512),
  content_sha256: Sha256HexSchema,
  mime_type: z.string().min(1).max(120),
  size_bytes: PositiveBigIntNumberSchema,
  actor_id: UuidSchema,
  idempotency_key: UuidSchema,
  correlation_id: UuidSchema,
});
export type RegisterAssetVersionInput = z.infer<typeof RegisterAssetVersionInputSchema>;

export const RegisterAssetVersionOutputSchema = z.object({
  asset_id: UuidSchema,
  asset_version_id: UuidSchema,
  version_no: PositiveBigIntNumberSchema,
  scan_status: AssetScanStatusSchema,
  content_sha256: Sha256HexSchema,
  active_legal_hold_ids: z.array(UuidSchema),
  gateway_download_ref: z.string().min(1),
  idempotent_replay: z.boolean(),
  correlation_id: UuidSchema,
  schema_version: z.literal('1.0'),
});
export type RegisterAssetVersionOutput = z.infer<
  typeof RegisterAssetVersionOutputSchema
>;

export const DownloadGatewayStep3InputSchema = z
  .object({
    tenant_id: UuidSchema,
    workspace_id: UuidSchema,
    target_workspace_id: UuidSchema.nullable(),
    actor_id: UuidSchema,
    actor_type: PrincipalTypeSchema,
    expected_permission_version: PositiveBigIntNumberSchema,
    asset_id: UuidSchema,
    asset_version_id: UuidSchema,
    asset_domain: AssetDomainSchema.nullable(),
    owner_resource_type: C14ResourceTypeSchema,
    owner_resource_id: UuidSchema,
    export_request_id: UuidSchema.nullable(),
    http_method: z.enum(['GET', 'HEAD']),
    range_header: z.string().min(1).nullable(),
    step1_m14_decision: z.literal('ALLOW'),
    step2_m20_decision: z.literal('ALLOW'),
    requires_watermark: z.boolean(),
    correlation_id: UuidSchema,
  })
  .superRefine((data, ctx) => {
    if (data.asset_domain === 'EXPORT_BUNDLE' && data.export_request_id === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['export_request_id'],
        message: 'export_request_id is required when asset_domain = EXPORT_BUNDLE',
      });
    }
  });
export type DownloadGatewayStep3Input = z.infer<typeof DownloadGatewayStep3InputSchema>;

export const DownloadGatewayStep3OutputSchema = z.object({
  decision: z.enum(['ALLOW_STREAM', 'DENY']),
  error_code: z
    .enum([
      'EXPORT_LINK_EXPIRED',
      'EXPORT_REVOKED_BY_ERASURE',
      'ASSET_CHECKSUM_MISMATCH',
      'PRECEDING_GATE_NOT_ALLOW',
    ])
    .nullable(),
  response_headers: z.object({
    'Cache-Control': z.literal('no-store, no-cache, must-revalidate, private'),
    'Content-Security-Policy': z.literal('sandbox'),
    'X-Content-Type-Options': z.literal('nosniff'),
  }),
  watermark_applied: z.boolean(),
  watermark_stamp: z.string().nullable(),
  audit_log_id: UuidSchema,
  correlation_id: UuidSchema,
  schema_version: z.literal('1.0'),
});
export type DownloadGatewayStep3Output = z.infer<
  typeof DownloadGatewayStep3OutputSchema
>;

// --- 2.5 LookupPolicyVersion ---

export const LookupPolicyVersionInputSchema = z.object({
  tenant_id: UuidSchema,
  workspace_id: UuidSchema.nullable(),
  policy_code: z.string().min(1).max(120),
  domain_module: z.string().min(1).max(32),
  as_of_utc: IsoUtcTimestampSchema.nullable(),
  correlation_id: UuidSchema,
});
export type LookupPolicyVersionInput = z.infer<typeof LookupPolicyVersionInputSchema>;

export const LookupPolicyVersionOutputSchema = z.object({
  policy_definition_id: UuidSchema.nullable(),
  policy_version_id: UuidSchema.nullable(),
  version_no: PositiveBigIntNumberSchema.nullable(),
  status: z.enum(['ACTIVE', 'POLICY_MISSING_FAIL_CLOSED']),
  owner_role_id: UuidSchema.nullable(),
  effective_from: IsoUtcTimestampSchema.nullable(),
  config_payload: z.record(z.unknown()).nullable(),
  fail_closed_reason: z.string().nullable(),
  correlation_id: UuidSchema,
  schema_version: z.literal('1.0'),
});
export type LookupPolicyVersionOutput = z.infer<typeof LookupPolicyVersionOutputSchema>;
