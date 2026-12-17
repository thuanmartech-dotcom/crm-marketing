import { z } from 'zod';
import {
  ActingModeSchema,
  ChannelSchema,
  CurrencyCodeSchema,
  ExecutionModeSchema,
  IsoDateSchema,
  IsoUtcTimestampSchema,
  NonNegativeIntSchema,
  OperatingModeSchema,
  PositiveBigIntNumberSchema,
  PrincipalTypeSchema,
  ProviderSchema,
  UuidSchema,
  WorkspaceTypeSchema,
} from '../common/index.js';

/**
 * CONTRACT-M14-ACCESS-DECISION-v1.1 (1:1 with 02-specs/contracts/M14-PRINCIPAL-ACCESS-DECISION.md)
 */

export const C14ResourceTypeSchema = z.enum([
  'TENANT',
  'BRANCH',
  'LEGAL_ENTITY',
  'BUSINESS_LINE',
  'BRAND',
  'BUSINESS_UNIT',
  'DEPARTMENT',
  'WORKSPACE',
  'WORKSPACE_ACCOUNT_LINK',
  'CONTRACT_WORKSPACE_GRANT',
  'PRINCIPAL',
  'USER',
  'SERVICE_PRINCIPAL',
  'PORTAL_CLIENT',
  'TEAM',
  'MEMBERSHIP',
  'ROLE',
  'ROLE_BINDING',
  'ENTITY_TEAM_GRANT',
  'BREAK_GLASS_GRANT',
  'DELEGATION',
  'LEGAL_HOLD_SCOPE_REGISTRY',
  'SECURITY_REVOCATION_LEDGER',
  'OFFBOARDING_CASE',
  'OFFBOARDING_CHECKLIST_ITEM',
  'CAPACITY_COST_SNAPSHOT',
  'SCORECARD_REVIEW',
  'POLICY_DEFINITION',
  'POLICY_VERSION',
  'APPROVAL_MATRIX_RULE',
  'AUTH_SESSION_POLICY',
  'USER_SESSION',
  'BREAK_GLASS_REQUEST',
  'SECURITY_ANOMALY_ALERT',
  'FEATURE_FLAG_CONFIG',
  'SYSTEM_CALENDAR',
  'SHARED_DICTIONARY',
  'SHARED_TEMPLATE',
  'AUDIT_LOG',
  'INTERNAL_OUTBOX_EVENT',
  'INTERNAL_DEAD_LETTER_QUEUE',
  'BACKUP_DRILL_LOG',
  'EXPORT_REQUEST',
  'APPROVAL_REQUEST',
  'APPROVAL_DECISION',
  'COMMAND_PALETTE_INDEX',
  'SPLIT_VIEW_CONFIG',
  'BULK_COMMAND_BATCH',
  'BULK_COMMAND_ITEM',
  'QUICK_REPLY_PRESET',
  'NOTIFICATION_PREFERENCES_DIGEST',
  'INTERNAL_NOTIFICATION',
  'PERMISSION_CACHE_VERSION',
  'READ_MODEL_PROJECTION',
  'QUEUE_LANE_CONFIG',
  'ASYNC_EXPORT_JOB',
  'COLD_ARCHIVE_PARTITION',
  'CONTACT',
  'ACCOUNT',
  'CONTACT_POINT',
  'CONTACT_ACCOUNT_ROLE',
  'CHANNEL_IDENTITY',
  'IDENTITY_LINK',
  'DUPLICATE_CANDIDATE',
  'IDENTITY_MERGE_JOURNAL',
  'IDENTITY_MERGE_UNDO_SNAPSHOT',
  'CONTACT_IMPORT_BATCH',
  'CONTACT_RFM_SNAPSHOT',
  'RFM_POLICY_RUN',
  'LEAD',
  'DEAL',
  'ACTIVITY',
  'LEAD_QUEUE',
  'PIPELINE',
  'CONVERSATION',
  'MESSAGE',
  'ATTACHMENT',
  'INBOX',
  'BUSINESS_SUBJECT',
  'SLA_EPISODE',
  'CALL_SESSION',
  'ASSET',
  'ASSET_VERSION',
  'DELIVERABLE_ASSET_REF',
  'SERVICE_CATALOG_ITEM',
  'QUOTE',
  'QUOTE_REVISION',
  'SOW_DRAFT',
  'ORDER',
  'CONTRACT',
  'SOW_VERSION',
  'DELIVERY_HANDOFF',
  'START_AUTHORIZATION',
  'SUCCESS_PLAN',
  'ENTITLEMENT_SNAPSHOT',
  'CUSTOMER_PROMISE',
  'TERMINATION_SETTLEMENT',
  'CLIENT_OFFBOARDING_CHECKLIST',
  'BANK_ACCOUNT',
  'FINANCE_PERIOD',
  'PAYMENT_OBLIGATION',
  'PAYMENT_EVIDENCE',
  'PAYMENT_ALLOCATION',
  'OBLIGATION_ADJUSTMENT',
  'INVOICE_ALLOCATION_LINK',
  'REFUND_RESERVATION',
  'RECONCILIATION_CASE',
  'BANK_STATEMENT_IMPORT_BATCH',
  'EXTERNAL_INVOICE',
  'INVOICE_LINE',
  'PAYMENT',
  'COMMISSION',
  'COMMISSION_POLICY_SNAPSHOT',
  'COMMISSION_POOL',
  'COMMISSION_POOL_SHARE',
  'COMMISSION_ENTRY',
  'COMMISSION_STATUS_EVENT',
  'COMMISSION_ADJUSTMENT',
  'COMMISSION_PAYOUT_BATCH',
  'COMMISSION_PAYOUT_RESERVATION',
  'PAYOUT_SETTLEMENT_EVENT',
  'COMMISSION_DISPUTE',
  'TICKET',
  'TICKET_ENTITLEMENT_BINDING',
  'TICKET_SLA_CLOCK',
  'TICKET_SLA_LEDGER',
  'TICKET_UPDATE_PROMISE',
  'TICKET_INTERACTION_EVIDENCE',
  'TICKET_RESOLUTION_ROUTE',
  'TICKET_LIFECYCLE_EVENT',
  'TICKET_REMEDY_PROPOSAL',
  'MAJOR_INCIDENT',
  'PROJECT',
  'PROJECT_MILESTONE',
  'PROJECT_CHANGE_REQUEST',
  'DELIVERABLE',
  'REVISION_BATCH',
  'REVISION_ITEM',
  'ACCEPTANCE',
  'CLIENT_WAIT_INTERVAL',
  'TASK',
  'TASK_SUBMISSION',
  'TASK_REVIEW',
  'TASK_LINK',
  'TASK_ASSET',
  'TASK_BOARD_STAGE',
  'TASK_CHANGE_REQUEST',
  'TASK_COMMENT',
  'TASK_BLOCKER',
  'WORK_QUEUE',
  'TASK_TEMPLATE',
  'RECURRENCE_RULE',
  'TIME_ENTRY',
  'RESOURCE_ALLOCATION',
  'BRIEF_TEMPLATE',
  'STRATEGY_BRIEF',
  'STRATEGY_BRIEF_REVISION',
  'IMC_PLAN',
  'JOURNEY',
  'JOURNEY_VERSION',
  'JOURNEY_INSTANCE',
  'AUDIENCE_SEGMENT',
  'JOURNEY_STEP_EXECUTION',
  'SEND_FREQUENCY_RESERVATION',
  'SEGMENT_MEMBERSHIP',
  'JOURNEY_EXECUTION_LOG',
  'CAMPAIGN',
  'CAMPAIGN_ASPECT_APPROVAL',
  'LAUNCH_GATE_DECISION',
  'CAMPAIGN_SPEND_DAILY',
  'AD_GROUP',
  'EXPERIMENT',
  'EXPERIMENT_VARIANT',
  'LEARNING_ITEM',
  'BUDGET',
  'BUDGET_REVISION',
  'BUDGET_LINE',
  'COST_COMMITMENT',
  'COST_ACTUAL_ENTRY',
  'BUDGET_ADJUSTMENT',
  'MEDIA_FUNDING_AUTHORIZATION',
  'MEDIA_FUNDING_LEDGER_ENTRY',
  'HEALTH_EVALUATION',
  'BUDGET_LIFECYCLE_EVENT',
  'REPORT',
  'KPI_DEFINITION',
  'KPI_TARGET',
  'METRIC_FACT',
  'TOUCHPOINT',
  'OUTCOME_EVENT',
  'REPORT_SNAPSHOT',
  'PNL_REPORT',
  'ATTRIBUTION_CREDIT',
  'PLATFORM_EXPORT_INTENT',
  'DATA_QUALITY_ISSUE',
  'ADHOC_REPORT_QUERY',
  'REPORT_SCHEDULE',
  'REFERRAL_CODE',
  'REFERRAL',
  'REFERRAL_ATTRIBUTION_LOCK',
  'REFERRAL_REWARD_LEDGER',
  'REFERRAL_PAYOUT_BATCH',
  'REFERRAL_DISPUTE',
  'LOYALTY_ACCOUNT',
  'LOYALTY_POINT_RESERVATION',
  'LOYALTY_LEDGER',
  'ADVOCATE_REVIEW_ATTESTATION',
  'AI_PROMPT_MODEL_CONFIG',
  'AI_INFERENCE_JOB',
  'AI_CALL_TRANSCRIPT',
  'AI_DRAFT',
  'AI_DRAFT_APPROVAL',
  'AI_LEAD_SCORE',
  'AI_KNOWLEDGE_CHUNK',
  'AI_USAGE_QUOTA',
  'AI_EVALUATION_GUARD',
  'AI_BACKTEST_RUN',
  'APPOINTMENT',
  'RESOURCE',
  'RESOURCE_BOOKING',
  'APPOINTMENT_OUTCOME',
  'FIELD_CHECKIN_EVIDENCE',
  'FEEDBACK',
  'FEEDBACK_ENTRY',
  'SURVEY_PROGRAM',
  'SURVEY_INVITATION',
  'RECOVERY_CASE',
  'RECOVERY_PROMISE_REMEDY',
  'RECOVERY_CASE_EVENT',
  'CAPA_ACTION',
  'VOC_METRIC_SNAPSHOT',
  'CHANNEL_CONNECTION',
  'CONNECTOR_MAPPING',
  'CONNECTION_CAPABILITY',
  'OUTBOUND_INTENT',
  'INBOUND_EVENT',
  'QUARANTINED_EVENT',
  'SYNC_RUN',
  'ADAPTER_DLQ',
  'REPLAY_JOB',
  'PROCESSING_RECORD',
  'CONSENT_LOG',
  'CONSENT_STATE',
  'ENDPOINT_SUPPRESSION',
  'PRIVACY_REQUEST',
  'LEGAL_HOLD',
  'LEGAL_DEADLINE_POLICY',
  'RETENTION_POLICY',
  'DELETION_LEDGER',
  'PLACEHOLDER_VAULT',
  'DATA_INCIDENT',
  'VENDOR_DATA_FLOW',
  'DPA_CONTRACT',
  'PARTNER_DATA_PROFILE',
  'PARTNER_DATASET',
  'PARTNER_REPORT',
  'PARTNER_EXCEPTION_CASE',
  'EMPLOYEE',
  'EMPLOYMENT_CONTRACT',
  'ATTENDANCE',
  'LEAVE_REQUEST',
  'PAYROLL',
]);
export type C14ResourceType = z.infer<typeof C14ResourceTypeSchema>;

export const C14ActionSchema = z.enum([
  'CREATE',
  'READ',
  'COMMENT',
  'UPDATE',
  'ARCHIVE',
  'DELETE_PRIVACY',
  'APPROVE',
  'CLAIM',
  'ACCEPT_OFFER',
  'DECLINE_OFFER',
  'SUBMIT_RESULT',
  'PUBLISH_REVIEW',
  'REOPEN',
  'WAIVE_DEPENDENCY',
  'EXPORT',
  'IMPORT',
  'SHARE_GRANT',
  'DELEGATE',
  'DOWNLOAD_FILE',
  'AI_RETRIEVE',
  'CONNECT',
  'VERIFY_CAPABILITY',
  'ACTIVATE',
  'DISPATCH',
  'PAUSE',
  'RESUME',
  'DISCONNECT',
  'TRANSFER',
  'RECONCILE',
  'SYNC',
  'REPLAY',
  'VIEW_QUARANTINE_PAYLOAD',
  'MANAGE_POLICY',
  'VIEW_AUDIT',
]);
export type C14Action = z.infer<typeof C14ActionSchema>;

// --- 2.1 BindDbTransactionContext (6-GUC) & ResolveConnectionScopeByWebhookEndpoint ---

export const BindDbTransactionContextInputSchema = z.object({
  tenant_id: UuidSchema,
  workspace_id: UuidSchema.nullable(),
  workspace_type: WorkspaceTypeSchema,
  principal_id: UuidSchema,
  permission_version: PositiveBigIntNumberSchema,
  acting_mode: ActingModeSchema,
  correlation_id: UuidSchema,
});
export type BindDbTransactionContextInput = z.infer<
  typeof BindDbTransactionContextInputSchema
>;

export const BindDbTransactionContextOutputSchema = z.object({
  bound_gucs: z.object({
    'app.current_tenant_id': UuidSchema,
    'app.current_workspace_id': z.union([UuidSchema, z.literal('')]),
    'app.current_workspace_type': WorkspaceTypeSchema,
    'app.current_principal_id': UuidSchema,
    'app.current_permission_version': z.string().regex(/^[1-9]\d*$/),
    'app.current_acting_mode': ActingModeSchema,
  }),
  transaction_isolated: z.literal(true),
});
export type BindDbTransactionContextOutput = z.infer<
  typeof BindDbTransactionContextOutputSchema
>;

export const ConnectionStatusSchema = z.enum([
  'PENDING_AUTHORIZATION',
  'ACTIVE',
  'DEGRADED',
  'REAUTHORIZATION_REQUIRED',
  'PAUSED',
  'DISCONNECTED',
]);
export type ConnectionStatus = z.infer<typeof ConnectionStatusSchema>;

export const ResolveConnectionScopeByWebhookEndpointInputSchema = z.object({
  provider: ProviderSchema,
  provider_namespace: z.string().min(1).max(255),
  webhook_endpoint_token: z.string().length(64).nullable(),
  correlation_id: UuidSchema,
});
export type ResolveConnectionScopeByWebhookEndpointInput = z.infer<
  typeof ResolveConnectionScopeByWebhookEndpointInputSchema
>;

export const ResolveConnectionScopeByWebhookEndpointOutputSchema = z.object({
  connection_id: UuidSchema,
  tenant_id: UuidSchema,
  workspace_id: UuidSchema,
  workspace_type: z.enum(['AGENCY', 'CLIENT']),
  connection_status: ConnectionStatusSchema,
  acting_principal_id: UuidSchema,
  permission_version: PositiveBigIntNumberSchema,
  resolved_via: z.literal('SECURITY_DEFINER_BOOTSTRAP_PORT'),
  correlation_id: UuidSchema,
});
export type ResolveConnectionScopeByWebhookEndpointOutput = z.infer<
  typeof ResolveConnectionScopeByWebhookEndpointOutputSchema
>;

// --- 2.2 EvaluateAccessDecision ---

export const AccessContextFlagsSchema = z.object({
  target_workspace_id: UuidSchema.nullable(),
  target_branch_id: UuidSchema.nullable(),
  target_legal_entity_id: UuidSchema.nullable(),
  target_owner_id: UuidSchema.nullable(),
  target_account_id: UuidSchema.nullable(),
  target_team_id: UuidSchema.nullable(),
  target_project_id: UuidSchema.nullable(),
  target_visibility_scope: z.enum(['PERSONAL', 'TEAM', 'WORKSPACE']).nullable(),
  target_active_legal_hold_ids: z.array(UuidSchema),
  target_legal_hold_status: z.enum(['NONE', 'RESTRICTED_LEGAL_HOLD']).nullable(),
  target_deliverable_status: z.string().nullable(),
  target_published_to_client_workspace_id: UuidSchema.nullable(),
  target_requester_verification_state: z
    .enum(['VERIFIED', 'UNVERIFIED_PROVISIONAL', 'OUT_OF_QUOTA_COMPLAINT_ACCEPTED'])
    .nullable(),
  maker_id: UuidSchema.nullable(),
  delegated_from_id: UuidSchema.nullable(),
  delivery_channel: ChannelSchema.nullable(),
  is_download_range_request: z.boolean().default(false),
  break_glass_grant_id: UuidSchema.nullable(),
  delegation_id: UuidSchema.nullable(),
});
export type AccessContextFlags = z.infer<typeof AccessContextFlagsSchema>;

export const EvaluateAccessDecisionInputSchema = z
  .object({
    principal_id: UuidSchema,
    principal_type: PrincipalTypeSchema,
    tenant_id: UuidSchema,
    workspace_id: UuidSchema,
    workspace_type: WorkspaceTypeSchema,
    execution_mode: ExecutionModeSchema,
    expected_permission_version: PositiveBigIntNumberSchema.nullable(),
    resource_type: C14ResourceTypeSchema,
    resource_id: UuidSchema.nullable(),
    action: C14ActionSchema,
    requested_fields: z.array(z.string().min(1)),
    context_flags: AccessContextFlagsSchema,
    correlation_id: UuidSchema,
  })
  .superRefine((data, ctx) => {
    if (
      data.execution_mode === 'GUARDED_EXECUTION' &&
      data.expected_permission_version === null
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['expected_permission_version'],
        message:
          'expected_permission_version is required when execution_mode = GUARDED_EXECUTION (ADR-003)',
      });
    }
  });
export type EvaluateAccessDecisionInput = z.infer<
  typeof EvaluateAccessDecisionInputSchema
>;

export const AccessInternalReasonCodeSchema = z.enum([
  'ALLOW_DIRECT_ROLE',
  'ALLOW_ENTITY_GRANT',
  'ALLOW_TEAM_OR_PROJECT_MEMBER',
  'ALLOW_DELEGATED',
  'ALLOW_BREAK_GLASS',
  'AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED',
  'AUTH_PERMISSION_VERSION_STALE',
  'AUTH_PERMISSION_VERSION_STALE_DOWNLOAD',
  'AUTH_CROSS_WORKSPACE_BLOCKED',
  'AUTH_LEGAL_ENTITY_MISMATCH',
  'AUTH_PERSONAL_SCOPE_DENIED',
  'AUTH_LEGAL_HOLD_RESTRICTED',
  'AUTH_DENY_POLICY_ACTIVE',
  'AUTH_SELF_APPROVAL_BLOCKED',
  'AUTH_RBAC_FORBIDDEN',
]);
export type AccessInternalReasonCode = z.infer<typeof AccessInternalReasonCodeSchema>;

export const AccessDecisionOutputSchema = z.object({
  decision: z.enum(['ALLOW', 'DENY']),
  http_status_recommendation: z.union([
    z.literal(200),
    z.literal(401),
    z.literal(403),
    z.literal(404),
    z.literal(409),
  ]),
  internal_reason_code: AccessInternalReasonCodeSchema,
  effective_permission_version: PositiveBigIntNumberSchema,
  acting_mode: ActingModeSchema,
  field_policy: z.object({
    allowed_fields: z.array(z.string()),
    masked_fields: z.array(z.string()),
    forbidden_fields: z.array(z.string()),
  }),
  audit_context: z.object({
    delegated_from_id: UuidSchema.nullable(),
    break_glass_grant_id: UuidSchema.nullable(),
    matched_policy_source: z.string().min(1),
  }),
});
export type AccessDecisionOutput = z.infer<typeof AccessDecisionOutputSchema>;

// --- 2.3 CompileScopeFilter ---

export const ScopeModeSchema = z.enum([
  'NONE',
  'OWN_AND_GRANTS_ONLY',
  'BRANCH_SCOPED_BY_ROLE',
  'ALL_WORKSPACE_BY_ROLE',
]);
export type ScopeMode = z.infer<typeof ScopeModeSchema>;

export const CompileScopeFilterInputSchema = z
  .object({
    principal_id: UuidSchema,
    principal_type: PrincipalTypeSchema,
    tenant_id: UuidSchema,
    workspace_id: UuidSchema,
    workspace_type: WorkspaceTypeSchema,
    execution_mode: ExecutionModeSchema,
    expected_permission_version: PositiveBigIntNumberSchema.nullable(),
    branch_id: UuidSchema.nullable(),
    legal_entity_id: UuidSchema.nullable(),
    resource_type: C14ResourceTypeSchema,
    action: z.enum(['READ', 'EXPORT', 'AI_RETRIEVE']),
    requested_relation_or_action: z.string().min(1),
    delivery_channel: ChannelSchema.nullable(),
    include_legal_hold_records: z.boolean().default(true),
    correlation_id: UuidSchema,
  })
  .superRefine((data, ctx) => {
    if (
      (data.execution_mode === 'GUARDED_EXECUTION' || data.action === 'EXPORT') &&
      data.expected_permission_version === null
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['expected_permission_version'],
        message:
          'expected_permission_version is required for GUARDED_EXECUTION or EXPORT (ADR-003)',
      });
    }
  });
export type CompileScopeFilterInput = z.infer<typeof CompileScopeFilterInputSchema>;

export const EntityScopeMetadataSchema = z.object({
  resource_type: C14ResourceTypeSchema,
  workspace_col: z.string().min(1),
  branch_col: z.string().min(1).nullable(),
  team_col: z.string().min(1).nullable(),
  legal_entity_col: z.string().min(1).nullable(),
  sensitivity_col: z.string().min(1).nullable(),
  visibility_col: z.string().min(1).nullable(),
  owner_cols: z.array(z.string().min(1)),
  reviewer_col: z.string().min(1).nullable(),
  collaborator_exists_sql: z.string().min(1).nullable(),
  account_col: z.string().min(1).nullable(),
  legal_hold_col: z.string().min(1),
  allow_unbranched_records: z.boolean().default(false),
  allow_tenant_wide_scope: z.boolean(),
  is_catalog_entity: z.boolean(),
});
export type EntityScopeMetadata = z.infer<typeof EntityScopeMetadataSchema>;

export const ActiveDelegationBindParamSchema = z.object({
  delegator_id: UuidSchema,
  branch_id: UuidSchema.nullable(),
  specific_resource_ids: z.array(UuidSchema),
  allowed_actions: z.array(z.string().min(1)),
});

export const ActiveBreakGlassScopeBindParamSchema = z.object({
  break_glass_grant_id: UuidSchema,
  workspace_ids: z.array(UuidSchema),
  branch_id: UuidSchema.nullable(),
  scope_resource_types: z.array(z.string().min(1)),
  specific_resource_ids: z.array(UuidSchema),
  allowed_actions: z.array(z.string().min(1)),
  hr_payroll_explicitly_approved: z.boolean().default(false),
});

export const CompiledScopeFilterOutputSchema = z.object({
  effective_permission_version: PositiveBigIntNumberSchema,
  acl_epoch: PositiveBigIntNumberSchema,
  has_any_access: z.boolean(),
  scope_mode: ScopeModeSchema,
  entity_scope_metadata: EntityScopeMetadataSchema,
  enforced_visibility_guard: z.boolean(),
  enforced_legal_hold_guard: z.boolean(),
  predicate_ast: z.string().min(1),
  bind_params: z.object({
    tenant_id: UuidSchema,
    workspace_id: UuidSchema,
    workspace_type: WorkspaceTypeSchema,
    principal_id: UuidSchema,
    resource_type: C14ResourceTypeSchema,
    requested_relation_or_action: z.string().min(1),
    scope_mode: ScopeModeSchema,
    allow_unbranched_records: z.boolean().default(false),
    allow_tenant_wide_scope: z.boolean(),
    is_catalog_entity: z.boolean(),
    verified_bridge_keys: z.array(z.string().regex(/^[A-Z0-9_]+:[0-9a-fA-F-]{36}$/)),
    verified_bridge_allowed_relations: z.array(z.string().min(1)),
    enforced_legal_entity_ids: z.array(UuidSchema).min(1).nullable(),
    allowed_branch_ids: z.array(UuidSchema),
    active_delegations: z.array(ActiveDelegationBindParamSchema),
    active_break_glass_scopes: z.array(ActiveBreakGlassScopeBindParamSchema),
    granted_account_ids: z.array(UuidSchema),
    explicit_allow_entity_ids: z.array(UuidSchema),
    explicit_personal_share_grant_ids: z.array(UuidSchema),
    has_matching_role_deny_in_scope: z.boolean(),
    explicit_deny_entity_grant_ids: z.array(UuidSchema),
    explicit_deny_account_ids: z.array(UuidSchema),
    include_legal_hold_records: z.boolean().default(true),
    principal_has_legal_hold_read_role: z.boolean(),
  }),
  correlation_id: UuidSchema,
});
export type CompiledScopeFilterOutput = z.infer<typeof CompiledScopeFilterOutputSchema>;

// --- 2.4 ApplyBreakGlassGrant & RevokeBreakGlassGrant ---

export const BreakGlassAllowedActionSchema = z.enum([
  'READ',
  'EXPORT',
  'UPDATE',
  'RECONCILE',
]);

export const ApplyBreakGlassGrantInputSchema = z
  .object({
    tenant_id: UuidSchema,
    workspace_id: UuidSchema.nullable(),
    target_workspace_ids: z.array(UuidSchema).optional(),
    approval_request_id: UuidSchema,
    break_glass_request_id: UuidSchema,
    user_id: UuidSchema,
    principal_type: z.enum(['USER', 'SERVICE_PRINCIPAL']),
    branch_id: UuidSchema.nullable(),
    incident_ticket_id: z.string().min(1).max(120),
    scope_resource_types: z.array(z.string().min(1)).min(1),
    specific_resource_ids: z.array(UuidSchema).nullable(),
    allowed_actions: z.array(BreakGlassAllowedActionSchema).min(1),
    hr_payroll_explicitly_approved: z.boolean().default(false),
    operating_mode: OperatingModeSchema,
    self_approved_in_pilot_mode: z.boolean(),
    approved_by: UuidSchema,
    ttl_expires_at: IsoUtcTimestampSchema,
    reason: z.string().min(1).max(1000),
    idempotency_key: z.string().min(1).max(128),
    correlation_id: UuidSchema,
  })
  .superRefine((data, ctx) => {
    if (data.operating_mode === 'TEAM' && data.approved_by === data.user_id) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['approved_by'],
        message: 'TEAM mode forbids self-approval (approved_by must differ from user_id — INV-22)',
      });
    }
    if (data.operating_mode === 'TEAM' && data.self_approved_in_pilot_mode) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['self_approved_in_pilot_mode'],
        message: 'self_approved_in_pilot_mode must be false in TEAM mode',
      });
    }
  });
export type ApplyBreakGlassGrantInput = z.infer<typeof ApplyBreakGlassGrantInputSchema>;

export const RevokeBreakGlassGrantInputSchema = z.object({
  tenant_id: UuidSchema,
  workspace_id: UuidSchema.nullable(),
  break_glass_request_id: UuidSchema,
  revoked_by: UuidSchema,
  revoke_reason: z.enum(['MANUAL', 'TTL_EXPIRED', 'OFFBOARD', 'SECURITY_INCIDENT']),
  expected_version: PositiveBigIntNumberSchema,
  idempotency_key: z.string().min(1).max(128),
  correlation_id: UuidSchema,
});
export type RevokeBreakGlassGrantInput = z.infer<typeof RevokeBreakGlassGrantInputSchema>;

export const BreakGlassGrantRuntimeOutputSchema = z.object({
  break_glass_grant_id: UuidSchema,
  status: z.enum(['ACTIVE', 'REVOKED', 'EXPIRED']),
  new_permission_version: PositiveBigIntNumberSchema,
  acl_epoch: PositiveBigIntNumberSchema,
  revocation_ledger_id: UuidSchema.nullable(),
  correlation_id: UuidSchema,
});
export type BreakGlassGrantRuntimeOutput = z.infer<
  typeof BreakGlassGrantRuntimeOutputSchema
>;

// --- 2.5 SetTenantOperatingMode ---

export const SetTenantOperatingModeInputSchema = z
  .object({
    tenant_id: UuidSchema,
    approval_request_id: UuidSchema.nullable(),
    target_operating_mode: OperatingModeSchema,
    maker_id: UuidSchema,
    approver_ids: z.array(UuidSchema),
    delegated_from_ids: z.array(UuidSchema.nullable()),
    reason: z.string().min(1).max(1000),
    expected_version: PositiveBigIntNumberSchema,
    idempotency_key: z.string().min(1).max(128),
    correlation_id: UuidSchema,
  })
  .superRefine((data, ctx) => {
    if (data.target_operating_mode === 'SOLO_PILOT') {
      if (data.approval_request_id === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['approval_request_id'],
          message: 'Downgrade to SOLO_PILOT requires approval_request_id (ADR-003)',
        });
      }
      const uniqueIndependentApprovers = new Set(
        data.approver_ids.filter((id) => id !== data.maker_id),
      );
      if (uniqueIndependentApprovers.size < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['approver_ids'],
          message:
            'Downgrade to SOLO_PILOT requires at least 2 independent approvers distinct from maker_id (ADR-003)',
        });
      }
    }
  });
export type SetTenantOperatingModeInput = z.infer<
  typeof SetTenantOperatingModeInputSchema
>;

export const SetTenantOperatingModeOutputSchema = z.object({
  tenant_id: UuidSchema,
  previous_operating_mode: OperatingModeSchema,
  current_operating_mode: OperatingModeSchema,
  self_approved_grants_flagged_count: NonNegativeIntSchema,
  row_version: PositiveBigIntNumberSchema,
  correlation_id: UuidSchema,
});
export type SetTenantOperatingModeOutput = z.infer<
  typeof SetTenantOperatingModeOutputSchema
>;

// --- 2.6 InitiateOffboardingOrTransfer & CancelScheduledOffboarding ---

export const OffboardingCaseTypeSchema = z.enum([
  'OFFBOARD',
  'BRANCH_TRANSFER',
  'ROLE_CHANGE',
]);
export type OffboardingCaseType = z.infer<typeof OffboardingCaseTypeSchema>;

export const OffboardingItemCategorySchema = z.enum([
  'LEAD',
  'DEAL',
  'CONVERSATION',
  'TICKET',
  'PROMISE',
  'APPOINTMENT',
  'TASK',
  'TASK_OFFER',
  'TASK_REVIEW',
  'RECURRING_TEMPLATE',
  'QUEUE_MANAGER',
  'SCHEDULED_INTENT',
  'PENDING_APPROVAL',
]);
export type OffboardingItemCategory = z.infer<typeof OffboardingItemCategorySchema>;

export const InitiateOffboardingOrTransferInputSchema = z.object({
  tenant_id: UuidSchema,
  user_id: UuidSchema,
  case_type: OffboardingCaseTypeSchema,
  from_workspace_id: UuidSchema.nullable(),
  to_workspace_id: UuidSchema.nullable(),
  from_branch_id: UuidSchema.nullable(),
  to_branch_id: UuidSchema.nullable(),
  to_role_ids: z.array(UuidSchema),
  default_custodian_id: UuidSchema,
  effective_at: IsoUtcTimestampSchema,
  reason: z.string().min(1).max(1000),
  expected_user_version: PositiveBigIntNumberSchema,
  idempotency_key: z.string().min(1).max(128),
  correlation_id: UuidSchema,
});
export type InitiateOffboardingOrTransferInput = z.infer<
  typeof InitiateOffboardingOrTransferInputSchema
>;

export const InitiateOffboardingOrTransferOutputSchema = z.object({
  offboarding_case_id: UuidSchema,
  case_status: z.enum(['SCHEDULED', 'LOCKED_IN_HANDOVER', 'COMPLETED', 'CANCELLED']),
  user_status: z.enum(['ACTIVE', 'OFFBOARDING_LOCKED', 'OFFBOARDED']),
  scanned_workspace_ids: z.array(UuidSchema),
  open_items_by_category: z.object({
    LEAD: NonNegativeIntSchema,
    DEAL: NonNegativeIntSchema,
    CONVERSATION: NonNegativeIntSchema,
    TICKET: NonNegativeIntSchema,
    PROMISE: NonNegativeIntSchema,
    APPOINTMENT: NonNegativeIntSchema,
    TASK: NonNegativeIntSchema,
    TASK_OFFER: NonNegativeIntSchema,
    TASK_REVIEW: NonNegativeIntSchema,
    RECURRING_TEMPLATE: NonNegativeIntSchema,
    QUEUE_MANAGER: NonNegativeIntSchema,
    SCHEDULED_INTENT: NonNegativeIntSchema,
    PENDING_APPROVAL: NonNegativeIntSchema,
  }),
  new_permission_version: PositiveBigIntNumberSchema,
  revocation_ledger_id: UuidSchema.nullable(),
  correlation_id: UuidSchema,
});
export type InitiateOffboardingOrTransferOutput = z.infer<
  typeof InitiateOffboardingOrTransferOutputSchema
>;

export const CancelScheduledOffboardingInputSchema = z.object({
  tenant_id: UuidSchema,
  offboarding_case_id: UuidSchema,
  cancelled_by: UuidSchema,
  reason: z.string().min(1).max(1000),
  expected_case_version: PositiveBigIntNumberSchema,
  idempotency_key: z.string().min(1).max(128),
  correlation_id: UuidSchema,
});
export type CancelScheduledOffboardingInput = z.infer<
  typeof CancelScheduledOffboardingInputSchema
>;

// --- 2.7 GetCapacityCostSnapshots ---

export const GetCapacityCostSnapshotsInputSchema = z.object({
  tenant_id: UuidSchema,
  workspace_id: UuidSchema,
  user_ids: z.array(UuidSchema),
  role_ids: z.array(UuidSchema),
  as_of_date: IsoDateSchema,
  include_cost_rate: z.boolean(),
  correlation_id: UuidSchema,
});
export type GetCapacityCostSnapshotsInput = z.infer<
  typeof GetCapacityCostSnapshotsInputSchema
>;

export const CapacityCostSnapshotItemSchema = z.object({
  snapshot_id: UuidSchema,
  user_id: UuidSchema.nullable(),
  role_id: UuidSchema.nullable(),
  gross_available_hours_after_hr_leave: z.number().nonnegative().nullable(),
  availability_status: z.enum(['CONFIGURED', 'UNKNOWN']),
  standard_cost_rate: z.number().nonnegative().nullable(),
  rate_unit: z.enum(['HOURLY', 'DAILY']),
  currency: CurrencyCodeSchema,
  rate_status: z.enum(['CONFIGURED', 'UNKNOWN']),
  effective_from: IsoDateSchema,
  effective_to: IsoDateSchema.nullable(),
});

export const CapacityCostSnapshotOutputSchema = z.object({
  snapshots: z.array(CapacityCostSnapshotItemSchema),
  correlation_id: UuidSchema,
});
export type CapacityCostSnapshotOutput = z.infer<
  typeof CapacityCostSnapshotOutputSchema
>;
