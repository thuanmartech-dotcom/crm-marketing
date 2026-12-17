import { z } from 'zod';
import {
  CrmModuleCodeSchema,
  IsoUtcTimestampSchema,
  NonNegativeIntSchema,
  PositiveBigIntNumberSchema,
  PrincipalTypeSchema,
  QueueLaneCodeSchema,
  UuidSchema,
} from '../common/index.js';

/**
 * CONTRACT-M24-PRODUCTIVITY-SCALE-v1.0 (1:1 with 02-specs/contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md)
 */

// --- 2.1 ExecuteDryRunAndCommitBulkCommand (INV-25 Strict Whitelist) ---

export const C24BulkAllowedDomainModuleSchema = z.enum([
  'M02',
  'M03',
  'M04',
  'M11',
  'M12',
  'M13',
  'M16',
]);
export type C24BulkAllowedDomainModule = z.infer<
  typeof C24BulkAllowedDomainModuleSchema
>;

export const C24BulkCommandTypeSchema = z.enum([
  'ASSIGN_OWNER',
  'ADD_TAG',
  'REMOVE_TAG',
  'CHANGE_DUE_DATE',
  'CLOSE_NON_FINANCIAL',
  'SNOOZE_TASK',
  'MIGRATE_JOURNEY_VERSION',
]);
export type C24BulkCommandType = z.infer<typeof C24BulkCommandTypeSchema>;

export const C24BulkAllowedResourceTypeSchema = z.enum([
  'LEAD',
  'DEAL',
  'CONVERSATION',
  'JOURNEY',
  'JOURNEY_INSTANCE',
  'AUDIENCE_SEGMENT',
  'TICKET',
  'APPOINTMENT',
  'TASK',
  'FEEDBACK_ENTRY',
]);
export type C24BulkAllowedResourceType = z.infer<
  typeof C24BulkAllowedResourceTypeSchema
>;

const BULK_MATRIX: Record<
  C24BulkAllowedDomainModule,
  Partial<Record<C24BulkAllowedResourceType, ReadonlyArray<C24BulkCommandType>>>
> = {
  M02: {
    LEAD: [
      'ASSIGN_OWNER',
      'ADD_TAG',
      'REMOVE_TAG',
      'CHANGE_DUE_DATE',
      'CLOSE_NON_FINANCIAL',
    ],
    DEAL: ['ASSIGN_OWNER', 'ADD_TAG', 'REMOVE_TAG', 'CHANGE_DUE_DATE'],
  },
  M03: {
    CONVERSATION: [
      'ASSIGN_OWNER',
      'ADD_TAG',
      'REMOVE_TAG',
      'CLOSE_NON_FINANCIAL',
    ],
  },
  M04: {
    JOURNEY: ['ASSIGN_OWNER', 'ADD_TAG', 'REMOVE_TAG'],
    AUDIENCE_SEGMENT: ['ASSIGN_OWNER', 'ADD_TAG', 'REMOVE_TAG'],
    JOURNEY_INSTANCE: [
      'ADD_TAG',
      'REMOVE_TAG',
      'CLOSE_NON_FINANCIAL',
      'MIGRATE_JOURNEY_VERSION',
    ],
  },
  M11: {
    TICKET: ['ASSIGN_OWNER', 'ADD_TAG', 'REMOVE_TAG', 'CLOSE_NON_FINANCIAL'],
  },
  M12: {
    FEEDBACK_ENTRY: ['ADD_TAG', 'REMOVE_TAG'],
  },
  M13: {
    APPOINTMENT: [
      'ASSIGN_OWNER',
      'ADD_TAG',
      'REMOVE_TAG',
      'CLOSE_NON_FINANCIAL',
    ],
  },
  M16: {
    TASK: [
      'ASSIGN_OWNER',
      'ADD_TAG',
      'REMOVE_TAG',
      'CHANGE_DUE_DATE',
      'CLOSE_NON_FINANCIAL',
      'SNOOZE_TASK',
    ],
  },
};

export const ExecuteDryRunAndCommitBulkCommandInputSchema = z
  .object({
    tenant_id: UuidSchema,
    workspace_id: UuidSchema,
    actor_id: UuidSchema,
    expected_permission_version: PositiveBigIntNumberSchema,
    mode: z.enum(['DRY_RUN', 'COMMIT']),
    dry_run_batch_id: UuidSchema.nullable(),
    domain_module: C24BulkAllowedDomainModuleSchema,
    command_type: C24BulkCommandTypeSchema,
    items: z
      .array(
        z.object({
          resource_type: C24BulkAllowedResourceTypeSchema,
          resource_id: UuidSchema,
          expected_row_version: PositiveBigIntNumberSchema,
        }),
      )
      .min(1),
    command_params: z.object({
      target_owner_id: UuidSchema.nullable(),
      tag_codes: z.array(z.string().min(1)),
      new_due_at: IsoUtcTimestampSchema.nullable(),
      target_status: z.enum(['NURTURE', 'DORMANT', 'DISQUALIFIED']).nullable(),
      reason_code: z.string().min(1).max(80).nullable(),
      reason: z.string().min(1).max(1000),
    }),
    idempotency_key: UuidSchema,
    correlation_id: UuidSchema,
  })
  .superRefine((data, ctx) => {
    if (data.mode === 'COMMIT' && data.dry_run_batch_id === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['dry_run_batch_id'],
        message: 'dry_run_batch_id is required when mode = COMMIT (422 DRY_RUN_REQUIRED)',
      });
    }
    const domainRules = BULK_MATRIX[data.domain_module];
    data.items.forEach((item, idx) => {
      const allowedCommands = domainRules[item.resource_type];
      if (!allowedCommands || !allowedCommands.includes(data.command_type)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['items', idx, 'resource_type'],
          message: `INV-25 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN: ${data.domain_module}.${item.resource_type} does not allow bulk ${data.command_type}`,
        });
      }
    });
  });
export type ExecuteDryRunAndCommitBulkCommandInput = z.infer<
  typeof ExecuteDryRunAndCommitBulkCommandInputSchema
>;

export const ExecuteDryRunAndCommitBulkCommandOutputSchema = z.object({
  batch_id: UuidSchema,
  mode: z.enum(['DRY_RUN', 'COMMIT']),
  status: z.enum([
    'DRY_RUN_READY',
    'COMPLETED',
    'PARTIAL_COMPLETED',
    'REJECTED_FORBIDDEN_DOMAIN',
    'FAILED',
  ]),
  total_items: NonNegativeIntSchema,
  eligible_or_succeeded_count: NonNegativeIntSchema,
  blocked_or_conflict_count: NonNegativeIntSchema,
  item_results: z.array(
    z.object({
      resource_id: UuidSchema,
      item_status: z.enum([
        'PREVIEW_ELIGIBLE',
        'PREVIEW_BLOCKED',
        'SUCCEEDED',
        'CONFLICT_409',
        'FORBIDDEN_403',
        'FAILED',
      ]),
      error_code: z.string().nullable(),
    }),
  ),
  audit_log_id: UuidSchema.nullable(),
  idempotent_replay: z.boolean(),
  processed_at: IsoUtcTimestampSchema,
  correlation_id: UuidSchema,
  schema_version: z.literal('1.0'),
});
export type ExecuteDryRunAndCommitBulkCommandOutput = z.infer<
  typeof ExecuteDryRunAndCommitBulkCommandOutputSchema
>;

// --- 2.2 EnqueueInternalNotificationDispatch ---

export const EnqueueInternalNotificationDispatchInputSchema = z.object({
  tenant_id: UuidSchema,
  workspace_id: UuidSchema.nullable(),
  recipient_id: UuidSchema,
  source_module: CrmModuleCodeSchema,
  source_event_id: UuidSchema,
  source_resource_type: z.string().min(1).max(80),
  source_resource_id: UuidSchema,
  priority_tier: z.enum(['URGENT', 'ACTIONABLE', 'DIGEST']),
  title_redacted: z.string().min(1).max(180),
  deep_link_ref: z.string().min(1).max(512),
  dedup_key: z.string().min(1).max(200),
  respect_quiet_hours: z.boolean().default(true),
  expires_at: IsoUtcTimestampSchema,
  lease_ttl_seconds: z.number().int().min(15).max(300).default(60),
  correlation_id: UuidSchema,
});
export type EnqueueInternalNotificationDispatchInput = z.infer<
  typeof EnqueueInternalNotificationDispatchInputSchema
>;

export const EnqueueInternalNotificationDispatchOutputSchema = z.object({
  notification_id: UuidSchema,
  recipient_id: UuidSchema,
  status: z.enum([
    'PENDING',
    'DEFERRED_QUIET_HOURS',
    'BLOCKED_RECIPIENT_INACTIVE',
    'DUPLICATE_DEDUP_NOOP',
  ]),
  scheduled_deliver_at: IsoUtcTimestampSchema.nullable(),
  requires_acl_recheck_on_open: z.literal(true),
  idempotent_replay: z.boolean(),
  correlation_id: UuidSchema,
  schema_version: z.literal('1.0'),
});
export type EnqueueInternalNotificationDispatchOutput = z.infer<
  typeof EnqueueInternalNotificationDispatchOutputSchema
>;

// --- 2.3 QueryOrInvalidatePermissionCache ---

export const QueryOrInvalidatePermissionCacheInputSchema = z
  .object({
    tenant_id: UuidSchema,
    operation: z.enum([
      'QUERY_VERSION',
      'INVALIDATE_AND_BUMP_MIRROR',
      'WIPE_ALL_DR_RESET',
    ]),
    principal_type: PrincipalTypeSchema.nullable(),
    principal_id: UuidSchema.nullable(),
    client_permission_version: PositiveBigIntNumberSchema.nullable(),
    authoritative_db_version: PositiveBigIntNumberSchema.nullable(),
    observed_permission_version: PositiveBigIntNumberSchema.nullable(),
    acl_epoch: PositiveBigIntNumberSchema.nullable(),
    reason: z.string().max(255).nullable(),
    correlation_id: UuidSchema,
  })
  .superRefine((data, ctx) => {
    if (data.operation !== 'WIPE_ALL_DR_RESET') {
      if (data.principal_type === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['principal_type'],
          message: 'principal_type is required unless operation = WIPE_ALL_DR_RESET',
        });
      }
      if (data.principal_id === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['principal_id'],
          message: 'principal_id is required unless operation = WIPE_ALL_DR_RESET',
        });
      }
    }
  });
export type QueryOrInvalidatePermissionCacheInput = z.infer<
  typeof QueryOrInvalidatePermissionCacheInputSchema
>;

export const QueryOrInvalidatePermissionCacheOutputSchema = z
  .object({
    cache_status: z.enum([
      'HIT',
      'MISS_FALLBACK_PRIMARY_DB',
      'STALE_INVALIDATED',
      'MONOTONIC_UPDATED',
      'IGNORED_OUT_OF_ORDER',
      'REDIS_UNAVAILABLE_DB_FALLBACK',
      'DR_CACHE_WIPED',
      'BLOCK_DR_ROLLBACK_401',
    ]),
    principal_type: PrincipalTypeSchema.nullable(),
    principal_id: UuidSchema.nullable(),
    effective_cache_version: PositiveBigIntNumberSchema.nullable(),
    effective_acl_epoch: PositiveBigIntNumberSchema.nullable(),
    requires_primary_db_reload: z.boolean(),
    requires_session_revoke_401: z.boolean(),
    wiped_entries_count: NonNegativeIntSchema.nullable(),
    evaluated_at: IsoUtcTimestampSchema,
    correlation_id: UuidSchema,
    schema_version: z.literal('1.0'),
  })
  .superRefine((data, ctx) => {
    if (
      data.cache_status === 'BLOCK_DR_ROLLBACK_401' &&
      (data.requires_primary_db_reload || !data.requires_session_revoke_401)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['cache_status'],
        message:
          'BLOCK_DR_ROLLBACK_401 must fail-closed with requires_primary_db_reload=false and requires_session_revoke_401=true (ADR-003)',
      });
    }
  });
export type QueryOrInvalidatePermissionCacheOutput = z.infer<
  typeof QueryOrInvalidatePermissionCacheOutputSchema
>;

// --- 2.4 EnqueueQueueLaneTask ---

export const C24QueueTaskTypeSchema = z.enum([
  'WEBHOOK_LIVE_INGEST',
  'INBOX_LIVE_REPLY',
  'INTERNAL_OUTBOX_DISPATCH',
  'NOTIFICATION_DISPATCH',
  'READ_MODEL_PROJECT',
  'BULK_COMMAND_CHUNK',
  'BACKFILL_SYNC',
  'REMOTE_MEDIA_FETCH',
  'ASYNC_EXPORT',
  'BI_AGGREGATION',
  'SCHEDULED_REPORT_BUILD',
  'CLOSED_LOOP_EXPORT_DISPATCH',
  'COLD_ARCHIVE_PARTITION',
  'AI_CALL_TRANSCRIBE',
  'AI_SUMMARY_OR_DRAFT',
  'AI_RAG_REINDEX',
  'AI_LEAD_SCORE_EVAL',
  'M04_SEGMENT_REFRESH',
  'M04_QUIET_HOURS_DISPATCH',
  'M05_LOYALTY_EXPIRY_SWEEP',
  'M21_PARTNER_IMPORT_VALIDATE',
  'M21_PARTNER_API_BACKFILL',
  'M22_HR_IMPORT_VALIDATE',
  'M22_PAYROLL_CALC_BATCH',
]);
export type C24QueueTaskType = z.infer<typeof C24QueueTaskTypeSchema>;

export const EnqueueQueueLaneTaskInputSchema = z
  .object({
    tenant_id: UuidSchema,
    workspace_id: UuidSchema.nullable(),
    lane_code: QueueLaneCodeSchema,
    task_type: C24QueueTaskTypeSchema,
    actor_id: UuidSchema.nullable(),
    expected_permission_version: PositiveBigIntNumberSchema.nullable(),
    payload_ref: z.string().min(1),
    priority_weight: z.number().int().min(1).max(1000).default(100),
    idempotency_key: z.string().min(1).max(160),
    correlation_id: UuidSchema,
  })
  .superRefine((data, ctx) => {
    if (
      (data.task_type === 'ASYNC_EXPORT' ||
        data.task_type === 'BULK_COMMAND_CHUNK') &&
      data.expected_permission_version === null
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['expected_permission_version'],
        message:
          'expected_permission_version is required for GUARDED_EXECUTION tasks ASYNC_EXPORT and BULK_COMMAND_CHUNK',
      });
    }
  });
export type EnqueueQueueLaneTaskInput = z.infer<typeof EnqueueQueueLaneTaskInputSchema>;

export const EnqueueQueueLaneTaskOutputSchema = z.object({
  queued_job_id: UuidSchema,
  assigned_lane: QueueLaneCodeSchema,
  backpressure_applied: z.enum([
    'ACCEPTED',
    'THROTTLED_DEFERRED',
    'REJECTED_CIRCUIT_OPEN',
  ]),
  lane1_oldest_pending_age_ms: NonNegativeIntSchema,
  estimated_delay_ms: NonNegativeIntSchema,
  idempotent_replay: z.boolean(),
  queued_at: IsoUtcTimestampSchema,
  correlation_id: UuidSchema,
  schema_version: z.literal('1.0'),
});
export type EnqueueQueueLaneTaskOutput = z.infer<
  typeof EnqueueQueueLaneTaskOutputSchema
>;
