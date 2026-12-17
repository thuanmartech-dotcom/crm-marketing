import { z } from 'zod';
import {
  ChannelSchema,
  DataClassSchema,
  EndpointHashByVersionSchema,
  IsoUtcTimestampSchema,
  MessageCategorySchema,
  NonNegativeIntSchema,
  PayloadProvenanceSchema,
  PositiveBigIntNumberSchema,
  PrincipalTypeSchema,
  ProviderSchema,
  QueueLaneNameSchema,
  Sha256HexSchema,
  UuidSchema,
} from '../common/index.js';
import { ConnectionStatusSchema } from '../c14/schemas.js';

/**
 * CONTRACT-M19-INTEGRATION-OUTBOX-v1.2 (1:1 with 02-specs/contracts/M19-DURABLE-INGEST-OUTBOX.md)
 */

export const C19EventTypeSchema = z.enum([
  'INBOUND_MESSAGE',
  'STATUS_RECEIPT',
  'EMAIL_BOUNCE_OR_COMPLAINT',
  'CALL_CDR',
  'LEAD_FORM',
  'ORDER_SYNC',
  'PAYMENT_CALLBACK',
  'TASK_SYNC',
  'ATTENDANCE_PUNCH',
  'PAYROLL_BATCH_STATUS',
]);
export type C19EventType = z.infer<typeof C19EventTypeSchema>;

export const C19SourceModeSchema = z.enum(['LIVE', 'BACKFILL', 'REPLAY']);
export type C19SourceMode = z.infer<typeof C19SourceModeSchema>;

export const C19RiskClassSchema = z.enum([
  'STANDARD_MESSAGE',
  'PAID_ZBS_TEMPLATE',
  'PAYMENT_EXECUTION',
  'PAYROLL_DISBURSEMENT',
  'TAX_FILING',
  'IRREVERSIBLE_EXTERNAL_WRITE',
]);
export type C19RiskClass = z.infer<typeof C19RiskClassSchema>;

// 6-Domain Pre-Socket Send Guard (DEC-20261205-WAVE5-GRILL-ME; DEC-20261206-STEP21-CLARIFY-GATE)
export const M03DomainSendGuardSchema = z.object({
  conversation_id: UuidSchema,
  expected_assignment_version: NonNegativeIntSchema,
  expected_episode_no: PositiveBigIntNumberSchema,
  target_subject_ids: z.array(UuidSchema),
});

export const M04DomainSendGuardSchema = z.object({
  journey_instance_id: UuidSchema,
  step_execution_id: UuidSchema,
});

export const M05DomainSendGuardSchema = z.object({
  referral_id: UuidSchema,
  attestation_id: UuidSchema.nullable().optional(),
});

export const M12DomainSendGuardSchema = z.object({
  survey_invitation_id: UuidSchema,
});

export const M18DomainSendGuardSchema = z
  .object({
    platform_export_intent_id: UuidSchema.nullable().optional(),
    report_schedule_id: UuidSchema.nullable().optional(),
  })
  .refine(
    (v) =>
      Boolean(v.platform_export_intent_id) || Boolean(v.report_schedule_id),
    'M18 domain_send_guard requires platform_export_intent_id or report_schedule_id',
  );

export const M22DomainSendGuardSchema = z.object({
  salary_payment_batch_id: UuidSchema,
  salary_payment_item_id: UuidSchema.nullable().optional(),
});

export const DomainSendGuardSchema = z.union([
  M03DomainSendGuardSchema,
  M04DomainSendGuardSchema,
  M05DomainSendGuardSchema,
  M12DomainSendGuardSchema,
  M18DomainSendGuardSchema,
  M22DomainSendGuardSchema,
]);
export type DomainSendGuard = z.infer<typeof DomainSendGuardSchema>;

// --- 2.1 IngestWebhookEvent ---

export const IngestWebhookEventInputSchema = z.object({
  provider: ProviderSchema,
  provider_namespace: z.string().min(1).max(255),
  webhook_endpoint_token: z.string().length(64).nullable(),
  signature_headers: z.record(z.unknown()),
  raw_body_ref: z.string().min(1),
  event_key: z.string().min(1).max(255),
  event_type: C19EventTypeSchema,
  source_domain_ref: z.string().min(1).nullable().optional(),
  external_task_id: z.string().min(1).nullable().optional(),
  external_version: z.string().min(1).nullable().optional(),
  echo_operation_key: z.string().min(1).nullable().optional(),
  occurred_at: IsoUtcTimestampSchema.nullable(),
  received_at: IsoUtcTimestampSchema,
  source_mode: C19SourceModeSchema,
  correlation_id: UuidSchema,
});
export type IngestWebhookEventInput = z.infer<typeof IngestWebhookEventInputSchema>;

export const InboundIngestAckSchema = z.object({
  accepted: z.boolean(),
  http_status: z.union([z.literal(200), z.literal(202)]),
  ingest_status: z.enum(['PERSISTED_DURABLE', 'DUPLICATE_NOOP', 'QUARANTINED']),
  inbound_event_id: UuidSchema.nullable(),
  quarantined_event_id: UuidSchema.nullable(),
  connection_id: UuidSchema,
  correlation_id: UuidSchema,
});
export type InboundIngestAck = z.infer<typeof InboundIngestAckSchema>;

// --- 2.2 EnqueueOutboundIntent ---

export const EnqueueOutboundIntentInputSchema = z
  .object({
    tenant_id: UuidSchema,
    workspace_id: UuidSchema,
    connection_id: UuidSchema,
    actor_id: UuidSchema,
    actor_type: PrincipalTypeSchema,
    owner_user_id: UuidSchema.nullable(),
    expected_permission_version: PositiveBigIntNumberSchema,
    idempotency_key: UuidSchema,
    message_id: UuidSchema.nullable(),
    source_domain_ref: z.string().min(1).max(120),
    channel: ChannelSchema,
    purpose_code: z.string().min(1).max(80),
    message_category: MessageCategorySchema,
    vendor_code: z.string().min(1).max(80).nullable(),
    processing_record_id: UuidSchema.nullable(),
    source_resource_type: z.string().min(1).max(80).nullable(),
    source_resource_id: UuidSchema.nullable(),
    data_classes: z.array(DataClassSchema),
    payload_provenance: PayloadProvenanceSchema.nullable(),
    contact_id: UuidSchema.nullable(),
    sender_profile_id: UuidSchema.nullable(),
    endpoint_lookup_hash: Sha256HexSchema,
    hmac_key_version: z.string().min(1).max(30),
    endpoint_hashes_by_version: z.array(EndpointHashByVersionSchema).min(1),
    endpoint_masked_redacted: z.string().max(160).nullable(),
    risk_class: C19RiskClassSchema,
    allow_auto_retry: z.boolean(),
    queue_lane: QueueLaneNameSchema,
    scheduled_at: IsoUtcTimestampSchema.nullable(),
    expires_at: IsoUtcTimestampSchema,
    external_task_id: z.string().max(255).nullable(),
    external_version: z.string().max(120).nullable(),
    echo_operation_key: z.string().max(128).nullable(),
    domain_send_guard: DomainSendGuardSchema.nullable(),
    payload_ref: z.string().min(1),
    correlation_id: UuidSchema,
  })
  .superRefine((data, ctx) => {
    if (data.risk_class !== 'STANDARD_MESSAGE' && data.allow_auto_retry) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['allow_auto_retry'],
        message:
          'allow_auto_retry MUST be false when risk_class != STANDARD_MESSAGE (Master 2.5 L258, INV-26)',
      });
    }
    if (
      data.source_domain_ref === 'm18_closed_loop_conversion' &&
      data.message_category !== 'MARKETING_PROMO'
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['message_category'],
        message:
          'm18_closed_loop_conversion MUST set message_category = MARKETING_PROMO so M20 Consent Step 3 is never bypassed (DEC-20261205-WAVE5-GRILL-ME)',
      });
    }
  });
export type EnqueueOutboundIntentInput = z.infer<
  typeof EnqueueOutboundIntentInputSchema
>;

export const EnqueueOutboundIntentOutputSchema = z.object({
  outbound_intent_id: UuidSchema,
  status: z.literal('QUEUED'),
  enqueue_compliance_decision: z.literal('ALLOW'),
  idempotent_replay: z.boolean(),
  queued_at: IsoUtcTimestampSchema,
});
export type EnqueueOutboundIntentOutput = z.infer<
  typeof EnqueueOutboundIntentOutputSchema
>;

// --- 2.3 DispatchOutboundIntent ---

export const DispatchOutboundIntentInputSchema = z.object({
  outbound_intent_id: UuidSchema,
  tenant_id: UuidSchema,
  workspace_id: UuidSchema,
  connection_id: UuidSchema,
  actor_id: UuidSchema,
  actor_type: PrincipalTypeSchema,
  expected_permission_version: PositiveBigIntNumberSchema,
  idempotency_key: UuidSchema,
  message_id: UuidSchema.nullable(),
  source_domain_ref: z.string().min(1).max(120),
  channel: ChannelSchema,
  purpose_code: z.string().min(1).max(80),
  message_category: MessageCategorySchema,
  vendor_code: z.string().min(1).max(80).nullable(),
  processing_record_id: UuidSchema.nullable(),
  source_resource_type: z.string().min(1).max(80).nullable(),
  source_resource_id: UuidSchema.nullable(),
  data_classes: z.array(DataClassSchema),
  payload_provenance: PayloadProvenanceSchema.nullable(),
  contact_id: UuidSchema.nullable(),
  sender_profile_id: UuidSchema.nullable(),
  endpoint_lookup_hash: Sha256HexSchema,
  hmac_key_version: z.string().min(1).max(30),
  endpoint_hashes_by_version: z.array(EndpointHashByVersionSchema).min(1),
  risk_class: C19RiskClassSchema,
  allow_auto_retry: z.boolean(),
  verified_provider_policy_manifest_version: z.string().max(80).nullable(),
  lease_owner_id: UuidSchema.nullable(),
  lease_token: UuidSchema.nullable(),
  lease_expires_at: IsoUtcTimestampSchema.nullable(),
  http_attempted_at: IsoUtcTimestampSchema.nullable(),
  pre_socket_reclaim_count: NonNegativeIntSchema.max(3),
  external_task_id: z.string().max(255).nullable(),
  external_version: z.string().max(120).nullable(),
  echo_operation_key: z.string().max(128).nullable(),
  domain_send_guard: DomainSendGuardSchema.nullable(),
  payload_ref: z.string().min(1),
  expires_at: IsoUtcTimestampSchema,
  attempt_no: PositiveBigIntNumberSchema,
  correlation_id: UuidSchema,
});
export type DispatchOutboundIntentInput = z.infer<
  typeof DispatchOutboundIntentInputSchema
>;

export const OutboundDispatchResultSchema = z
  .object({
    outbound_intent_id: UuidSchema,
    status: z.enum([
      'ACCEPTED',
      'CONFLICT',
      'RETRY_WAITING',
      'BLOCKED_BY_POLICY',
      'EXPIRED_CANCELLED',
      'UNKNOWN_OUTCOME',
      'FAILED_TERMINAL',
    ]),
    lease_token: UuidSchema.nullable(),
    source_domain_ref: z.string().min(1),
    external_task_id: z.string().nullable(),
    external_version: z.string().nullable(),
    echo_operation_key: z.string().nullable(),
    provider_message_id: z.string().nullable(),
    block_or_error_code: z.string().nullable(),
    next_attempt_at: IsoUtcTimestampSchema.nullable(),
    reconcile_due_at: IsoUtcTimestampSchema.nullable(),
    dispatched_at: IsoUtcTimestampSchema,
  })
  .superRefine((data, ctx) => {
    if (data.status === 'UNKNOWN_OUTCOME' && data.reconcile_due_at === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['reconcile_due_at'],
        message: 'reconcile_due_at is required when status = UNKNOWN_OUTCOME (INV-26)',
      });
    }
  });
export type OutboundDispatchResult = z.infer<typeof OutboundDispatchResultSchema>;

// --- 2.4 ExecuteSafeRemoteFetch ---

export const ExecuteSafeRemoteFetchInputSchema = z.object({
  tenant_id: UuidSchema,
  workspace_id: UuidSchema,
  connection_id: UuidSchema,
  inbound_event_id: UuidSchema.nullable(),
  fetch_request_id: UuidSchema,
  source_url: z
    .string()
    .url()
    .refine((u) => u.startsWith('https://'), 'source_url must use HTTPS (ADR-006)'),
  expected_mime_types: z.array(z.string().min(1)),
  provider_reported_limit_bytes: PositiveBigIntNumberSchema.nullable(),
  follow_redirects: z.boolean().default(false),
  total_timeout_ms: PositiveBigIntNumberSchema.nullable(),
  queue_lane: z.literal('HEAVY_BATCH_BACKFILL'),
  correlation_id: UuidSchema,
});
export type ExecuteSafeRemoteFetchInput = z.infer<
  typeof ExecuteSafeRemoteFetchInputSchema
>;

export const RemoteFetchResultSchema = z.object({
  fetch_log_id: UuidSchema,
  fetch_request_id: UuidSchema,
  supersedes_id: UuidSchema.nullable(),
  decision: z.enum([
    'ALLOWED',
    'BLOCKED_SSRF',
    'BLOCKED_ALLOWLIST',
    'BLOCKED_SIZE_OR_MIME',
    'QUARANTINED_INFECTED',
  ]),
  effective_max_bytes: PositiveBigIntNumberSchema,
  actual_size_bytes: NonNegativeIntSchema.nullable(),
  resolved_mime_type: z.string().nullable(),
  content_sha256: Sha256HexSchema.nullable(),
  scan_status: z.enum(['PENDING', 'CLEAN', 'INFECTED', 'FAILED']),
  asset_id: UuidSchema.nullable(),
  asset_version_id: UuidSchema.nullable(),
  quarantined_event_id: UuidSchema.nullable(),
  fetched_at: IsoUtcTimestampSchema,
});
export type RemoteFetchResult = z.infer<typeof RemoteFetchResultSchema>;

// --- 2.5 ReplayConnectionEvents ---

export const ReplayConnectionEventsInputSchema = z.object({
  tenant_id: UuidSchema,
  workspace_id: UuidSchema,
  connection_id: UuidSchema,
  actor_id: UuidSchema,
  expected_permission_version: PositiveBigIntNumberSchema,
  idempotency_key: UuidSchema,
  mode: z.enum(['DRY_RUN', 'EXECUTE']),
  range_from: IsoUtcTimestampSchema,
  range_to: IsoUtcTimestampSchema,
  reason: z.string().min(1).max(1000),
  approved_by_user_id: UuidSchema.nullable(),
  queue_lane: z.literal('HEAVY_BATCH_BACKFILL'),
  correlation_id: UuidSchema,
});
export type ReplayConnectionEventsInput = z.infer<
  typeof ReplayConnectionEventsInputSchema
>;

export const ReplayConnectionEventsOutputSchema = z.object({
  replay_job_id: UuidSchema,
  mode: z.enum(['DRY_RUN', 'EXECUTE']),
  status: z.enum(['DRY_RUN_READY', 'RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED']),
  estimated_count: NonNegativeIntSchema,
  executed_count: NonNegativeIntSchema,
  blocked_by_policy_count: NonNegativeIntSchema,
  correlation_id: UuidSchema,
});
export type ReplayConnectionEventsOutput = z.infer<
  typeof ReplayConnectionEventsOutputSchema
>;

// --- 2.6 ListOpenIntentsForPrincipal ---

export const C19OpenIntentCategorySchema = z.enum([
  'SCHEDULED_INTENT',
  'CHANNEL_CONNECTION_OWNER',
  'ADAPTER_DLQ_OWNER',
]);
export type C19OpenIntentCategory = z.infer<typeof C19OpenIntentCategorySchema>;

export const ListOpenIntentsForPrincipalInputSchema = z.object({
  tenant_id: UuidSchema,
  workspace_id: UuidSchema.nullable(),
  offboarding_case_id: UuidSchema,
  principal_id: UuidSchema,
  case_type: z.enum(['OFFBOARD', 'BRANCH_TRANSFER', 'ROLE_CHANGE']),
  from_branch_id: UuidSchema.nullable(),
  include_categories: z.array(C19OpenIntentCategorySchema).min(1),
  cursor: z.string().nullable(),
  limit: z.number().int().min(1).max(500).default(100),
  correlation_id: UuidSchema,
});
export type ListOpenIntentsForPrincipalInput = z.infer<
  typeof ListOpenIntentsForPrincipalInputSchema
>;

export const ListOpenIntentsForPrincipalOutputSchema = z.object({
  offboarding_case_id: UuidSchema,
  principal_id: UuidSchema,
  total_open_items: NonNegativeIntSchema,
  items: z.array(
    z.object({
      item_category: C19OpenIntentCategorySchema,
      item_id: UuidSchema,
      workspace_id: UuidSchema,
      branch_id: UuidSchema.nullable(),
      connection_id: UuidSchema.nullable(),
      current_status: z.string().min(1),
      original_actor_id: UuidSchema.nullable(),
      current_owner_user_id: UuidSchema.nullable(),
      scheduled_or_due_at: IsoUtcTimestampSchema.nullable(),
      recommended_custodian_id: UuidSchema,
    }),
  ),
  next_cursor: z.string().nullable(),
});
export type ListOpenIntentsForPrincipalOutput = z.infer<
  typeof ListOpenIntentsForPrincipalOutputSchema
>;

// --- 2.7 CancelStaleDomainOutboundIntents ---

export const C19CancelCallerModuleSchema = z.enum([
  'M03',
  'M12',
  'M04',
  'M05',
  'M18',
  'M22',
]);
export type C19CancelCallerModule = z.infer<typeof C19CancelCallerModuleSchema>;

export const C19InvalidationReasonSchema = z.enum([
  'ASSIGNMENT_CHANGED',
  'EPISODE_CLOSED_OR_REOPENED',
  'TARGET_SUBJECT_UNLINKED',
  'OFFBOARDING_TRANSFER',
  'CANCELLED_TICKET_REOPENED',
  'CANCELLED_CONTRACT_TERMINATED',
  'ENDPOINT_SUPPRESSED',
  'MAJOR_INCIDENT_QUARANTINE',
  'JOURNEY_EXIT_OR_CONSENT_REVOKED',
  'ADVOCATE_CONSENT_WITHDRAWN',
  'INVOICE_DISPUTE_DUNNING_PAUSED',
  'DEAL_OR_QUOTE_CONVERTED',
  'CONTACT_MERGED_DUPLICATE',
  'PRIVACY_ERASURE_OR_SUPPRESSED',
  'DATA_INCIDENT_FREEZE',
  'SCHEDULE_PAUSED_OR_DELETED',
  'PAYROLL_BATCH_CANCELLED_PRE_SOCKET',
]);
export type C19InvalidationReason = z.infer<typeof C19InvalidationReasonSchema>;

export const CancelStaleDomainOutboundIntentsInputSchema = z
  .object({
    tenant_id: UuidSchema,
    workspace_id: UuidSchema,
    caller_module: C19CancelCallerModuleSchema,
    conversation_id: UuidSchema.nullable().optional(),
    survey_invitation_id: UuidSchema.nullable().optional(),
    journey_instance_id: UuidSchema.nullable().optional(),
    step_execution_id: UuidSchema.nullable().optional(),
    referral_id: UuidSchema.nullable().optional(),
    attestation_id: UuidSchema.nullable().optional(),
    platform_export_intent_id: UuidSchema.nullable().optional(),
    report_schedule_id: UuidSchema.nullable().optional(),
    salary_payment_batch_id: UuidSchema.nullable().optional(),
    invalidation_reason: C19InvalidationReasonSchema,
    current_assignment_version: NonNegativeIntSchema.nullable().optional(),
    current_episode_no: PositiveBigIntNumberSchema.nullable().optional(),
    unlinked_subject_ids: z.array(UuidSchema),
    actor_id: UuidSchema,
    correlation_id: UuidSchema,
  })
  .superRefine((data, ctx) => {
    if (data.caller_module === 'M03') {
      if (!data.conversation_id) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['conversation_id'],
          message: 'conversation_id is required when caller_module = M03',
        });
      }
      if (data.current_assignment_version == null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['current_assignment_version'],
          message: 'current_assignment_version is required when caller_module = M03',
        });
      }
      if (data.current_episode_no == null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['current_episode_no'],
          message: 'current_episode_no is required when caller_module = M03',
        });
      }
    }
    if (data.caller_module === 'M12' && !data.survey_invitation_id) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['survey_invitation_id'],
        message: 'survey_invitation_id is required when caller_module = M12',
      });
    }
    if (data.caller_module === 'M04' && !data.journey_instance_id) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['journey_instance_id'],
        message: 'journey_instance_id is required when caller_module = M04',
      });
    }
    if (data.caller_module === 'M05' && !data.referral_id && !data.attestation_id) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['referral_id'],
        message: 'referral_id or attestation_id is required when caller_module = M05',
      });
    }
    if (
      data.caller_module === 'M18' &&
      !data.platform_export_intent_id &&
      !data.report_schedule_id
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['platform_export_intent_id'],
        message:
          'platform_export_intent_id or report_schedule_id is required when caller_module = M18',
      });
    }
    if (data.caller_module === 'M22' && !data.salary_payment_batch_id) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['salary_payment_batch_id'],
        message: 'salary_payment_batch_id is required when caller_module = M22',
      });
    }
  });
export type CancelStaleDomainOutboundIntentsInput = z.infer<
  typeof CancelStaleDomainOutboundIntentsInputSchema
>;

export const CancelStaleDomainOutboundIntentsOutputSchema = z.object({
  conversation_id: UuidSchema.nullable().optional(),
  survey_invitation_id: UuidSchema.nullable().optional(),
  journey_instance_id: UuidSchema.nullable().optional(),
  referral_id: UuidSchema.nullable().optional(),
  attestation_id: UuidSchema.nullable().optional(),
  platform_export_intent_id: UuidSchema.nullable().optional(),
  report_schedule_id: UuidSchema.nullable().optional(),
  salary_payment_batch_id: UuidSchema.nullable().optional(),
  cancelled_intent_ids: z.array(UuidSchema),
  in_flight_uninterruptible_intent_ids: z.array(UuidSchema),
  block_reason_code: z.literal('CANCELLED_STALE_ASSIGNMENT_OR_EPISODE'),
});
export type CancelStaleDomainOutboundIntentsOutput = z.infer<
  typeof CancelStaleDomainOutboundIntentsOutputSchema
>;

export { ConnectionStatusSchema };
