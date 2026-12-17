import { z } from 'zod';
import {
  AssetDomainSchema,
  ChannelSchema,
  DataClassSchema,
  EndpointHashByVersionSchema,
  IsoUtcTimestampSchema,
  MessageCategorySchema,
  NonNegativeIntSchema,
  PayloadProvenanceSchema,
  PositiveBigIntNumberSchema,
  PrincipalTypeSchema,
  Sha256HexSchema,
  UuidSchema,
} from '../common/index.js';
import { C14ResourceTypeSchema } from '../c14/schemas.js';

/**
 * CONTRACT-M20-PRIVACY-GATE-v1.1 (1:1 with 02-specs/contracts/M20-SUPPRESSION-PRIVACY-GATE.md)
 */

// --- 2.1 EvaluateOutboundCompliance ---

export const OutboundBlockReasonCodeSchema = z.enum([
  'OUTBOUND_SUPPRESSED_UNSUBSCRIBE',
  'OUTBOUND_SUPPRESSED_CONSENT_REVOKED',
  'OUTBOUND_SUPPRESSED_HARD_BOUNCE',
  'OUTBOUND_SUPPRESSED_SOFT_BOUNCE_COOLDOWN',
  'OUTBOUND_SUPPRESSED_SPAM_COMPLAINT',
  'OUTBOUND_SUPPRESSED_REFUSED_CALLBACK',
  'OUTBOUND_SUPPRESSED_MANUAL_DNC',
  'OUTBOUND_SUPPRESSED_ERASED_OR_LEGAL_HOLD',
  'PRIVACY_PURPOSE_UNAPPROVED',
  'SENDER_PROFILE_UNVERIFIED',
  'MISSING_HMAC_KEY_VERSION',
]);
export type OutboundBlockReasonCode = z.infer<typeof OutboundBlockReasonCodeSchema>;

export const EvaluateOutboundComplianceInputSchema = z.object({
  tenant_id: UuidSchema,
  workspace_id: UuidSchema,
  actor_id: UuidSchema,
  actor_type: PrincipalTypeSchema,
  check_stage: z.enum(['ENQUEUE_PREVIEW', 'DISPATCH_AUTHORITATIVE']),
  channel: ChannelSchema,
  purpose_code: z.string().min(1).max(80),
  message_category: MessageCategorySchema,
  contact_id: UuidSchema.nullable(),
  endpoint_lookup_hash: Sha256HexSchema.nullable(),
  hmac_key_version: z.string().min(1).max(30).nullable(),
  endpoint_hashes_by_version: z.array(EndpointHashByVersionSchema),
  sender_profile_id: UuidSchema.nullable(),
  connection_id: UuidSchema,
  correlation_id: UuidSchema,
});
export type EvaluateOutboundComplianceInput = z.infer<
  typeof EvaluateOutboundComplianceInputSchema
>;

export const OutboundComplianceDecisionSchema = z.object({
  decision: z.enum(['ALLOW', 'BLOCK']),
  block_reason_code: OutboundBlockReasonCodeSchema.nullable(),
  suppression_id: UuidSchema.nullable(),
  matched_hmac_key_version: z.string().max(30).nullable(),
  consent_state_version: PositiveBigIntNumberSchema.nullable(),
  evaluated_at: IsoUtcTimestampSchema,
  audit_ref: UuidSchema,
});
export type OutboundComplianceDecision = z.infer<
  typeof OutboundComplianceDecisionSchema
>;

// --- 2.2 EvaluateVendorAndAiTransfer ---

export const C20TransferFeatureCodeSchema = z.enum([
  'AI_SUMMARY',
  'AI_DRAFT',
  'AI_SUGGEST',
  'AI_TRANSCRIBE',
  'AI_RAG_QUERY',
  'LEARNING_SANITIZATION_DLP',
  'M18_CLOSED_LOOP_ADS_EXPORT',
  'M19_EXTERNAL_WEBHOOK',
  'M21_PARTNER_SYNC',
  'REMOTE_VENDOR_API',
]);
export type C20TransferFeatureCode = z.infer<typeof C20TransferFeatureCodeSchema>;

export const VendorSourceSegmentSchema = z.object({
  source_resource_type: C14ResourceTypeSchema,
  source_resource_id: UuidSchema,
  payload_text_or_ref: z.string().min(1),
  payload_provenance: PayloadProvenanceSchema,
});
export type VendorSourceSegment = z.infer<typeof VendorSourceSegmentSchema>;

export const EvaluateVendorAndAiTransferInputSchema = z
  .object({
    tenant_id: UuidSchema,
    workspace_id: UuidSchema,
    actor_id: UuidSchema,
    actor_type: PrincipalTypeSchema,
    feature_code: C20TransferFeatureCodeSchema,
    source_provider: z.string().min(1).max(80).nullable(),
    vendor_code: z.string().min(1).max(80),
    processing_record_id: UuidSchema,
    source_resource_type: C14ResourceTypeSchema.nullable(),
    source_resource_id: UuidSchema.nullable(),
    data_classes: z.array(DataClassSchema).min(1),
    payload_text_or_ref: z.string().min(1).nullable(),
    payload_provenance: PayloadProvenanceSchema.nullable(),
    source_segments: z.array(VendorSourceSegmentSchema).optional(),
    allow_placeholder_pseudonymization: z.boolean().default(true),
    correlation_id: UuidSchema,
  })
  .superRefine((data, ctx) => {
    const hasSegments =
      Array.isArray(data.source_segments) && data.source_segments.length > 0;
    const hasSinglePayload =
      data.payload_text_or_ref !== null && data.payload_provenance !== null;
    if (!hasSegments && !hasSinglePayload) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['payload_text_or_ref'],
        message:
          'Either (payload_text_or_ref + payload_provenance) or non-empty source_segments[] is required',
      });
    }
    if (
      data.feature_code === 'LEARNING_SANITIZATION_DLP' &&
      data.allow_placeholder_pseudonymization
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['allow_placeholder_pseudonymization'],
        message:
          'LEARNING_SANITIZATION_DLP requires allow_placeholder_pseudonymization = false',
      });
    }
  });
export type EvaluateVendorAndAiTransferInput = z.infer<
  typeof EvaluateVendorAndAiTransferInputSchema
>;

export const VendorTransferDecisionSchema = z.object({
  decision: z.enum(['ALLOW', 'ALLOW_WITH_REDACTION', 'BLOCK']),
  reason_code: z
    .enum([
      'PRIVACY_PURPOSE_UNAPPROVED',
      'VENDOR_TRANSFER_POLICY_BLOCKED',
      'PROHIBITED_DATA_CLASS_INCLUDED',
      'AI_PROMPT_TOOL_POLICY_BLOCKED',
    ])
    .nullable(),
  vendor_flow_id: UuidSchema.nullable(),
  vendor_flow_version_no: PositiveBigIntNumberSchema.nullable(),
  dlp_scanned: z.boolean(),
  training_opt_out: z.boolean(),
  zero_data_retention: z.boolean(),
  vendor_log_retention_days: NonNegativeIntSchema,
  redacted_payload_text_or_ref: z.string().nullable(),
  placeholder_session_correlation_id: UuidSchema.nullable(),
  untrusted_data_fenced: z.boolean(),
  placeholder_ttl_expires_at: IsoUtcTimestampSchema.nullable(),
  fallback_manual_mode: z.string().nullable(),
  evaluated_at: IsoUtcTimestampSchema,
});
export type VendorTransferDecision = z.infer<typeof VendorTransferDecisionSchema>;

// --- 2.2B DetokenizePlaceholderVault (C20-P02B) ---

export const DetokenizePlaceholderVaultInputSchema = z.object({
  tenant_id: UuidSchema,
  workspace_id: UuidSchema,
  caller_id: UuidSchema,
  caller_permission_version: PositiveBigIntNumberSchema,
  session_correlation_id: UuidSchema,
  placeholder_tokens: z.array(z.string().min(1)).min(1),
  correlation_id: UuidSchema,
});
export type DetokenizePlaceholderVaultInput = z.infer<
  typeof DetokenizePlaceholderVaultInputSchema
>;

export const DetokenizePlaceholderVaultOutputSchema = z.object({
  decision: z.enum(['ALLOW', 'DENY_FORBIDDEN', 'EXPIRED_GONE']),
  resolved_values: z.array(
    z.object({
      placeholder_token: z.string().min(1),
      original_value_or_masked: z.string().min(1),
      source_resource_type: C14ResourceTypeSchema,
      source_resource_id: UuidSchema,
    }),
  ),
  error_code: z
    .enum(['AUTH_VAULT_ACTOR_MISMATCH', 'AUTH_RBAC_FORBIDDEN', 'VAULT_TOKEN_EXPIRED'])
    .nullable(),
  evaluated_at: IsoUtcTimestampSchema,
  schema_version: z.literal('1.1'),
});
export type DetokenizePlaceholderVaultOutput = z.infer<
  typeof DetokenizePlaceholderVaultOutputSchema
>;

// --- 2.3 VerifyPostRestoreComplianceGate ---

export const VerifyPostRestoreComplianceGateInputSchema = z.object({
  restore_run_id: UuidSchema,
  tenant_id: UuidSchema.nullable(),
  workspace_id: UuidSchema.nullable(),
  backup_point_in_time: IsoUtcTimestampSchema,
  dry_run: z.boolean().default(false),
  hmac_key_versions_available: z.array(z.string().min(1).max(30)),
  security_reconciliation_completed: z.boolean(),
  initiated_by: UuidSchema,
  correlation_id: UuidSchema,
});
export type VerifyPostRestoreComplianceGateInput = z.infer<
  typeof VerifyPostRestoreComplianceGateInputSchema
>;

export const PostRestoreComplianceGateResultSchema = z
  .object({
    restore_run_id: UuidSchema,
    gate_status: z.enum(['PASSED', 'BLOCKED']),
    reapplied_erasure_count: NonNegativeIntSchema,
    reapplied_suppression_count: NonNegativeIntSchema,
    reapplied_consent_revokes_count: NonNegativeIntSchema,
    reapplied_legal_holds_count: NonNegativeIntSchema,
    reapplied_vendor_freezes_count: NonNegativeIntSchema,
    cancelled_outbound_intents_count: NonNegativeIntSchema,
    cancelled_internal_outbox_count: NonNegativeIntSchema,
    cancelled_internal_notifications_count: NonNegativeIntSchema,
    pending_reapply_count: NonNegativeIntSchema,
    hmac_keys_verified: z.boolean(),
    blocked_reason: z
      .enum([
        'MISSING_HMAC_KEY_VERSION',
        'PENDING_REAPPLY_NONZERO',
        'INDEPENDENT_LEDGER_UNREACHABLE',
        'SECURITY_RECONCILIATION_PENDING',
      ])
      .nullable(),
    verified_at: IsoUtcTimestampSchema,
  })
  .superRefine((data, ctx) => {
    if (
      data.gate_status === 'PASSED' &&
      (data.pending_reapply_count !== 0 || !data.hmac_keys_verified)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['gate_status'],
        message:
          'PASSED requires pending_reapply_count == 0 and hmac_keys_verified == true (ADR-007)',
      });
    }
  });
export type PostRestoreComplianceGateResult = z.infer<
  typeof PostRestoreComplianceGateResultSchema
>;

// --- 2.4 EvaluateAssetDownloadPrivacyGate (SEC03 Step 2) ---

export const EvaluateAssetDownloadPrivacyGateInputSchema = z.object({
  tenant_id: UuidSchema,
  workspace_id: UuidSchema,
  target_workspace_id: UuidSchema.nullable(),
  actor_id: UuidSchema,
  actor_type: PrincipalTypeSchema,
  asset_id: UuidSchema,
  asset_version_id: UuidSchema,
  asset_domain: AssetDomainSchema,
  owner_resource_type: C14ResourceTypeSchema,
  owner_resource_id: UuidSchema,
  correlation_id: UuidSchema,
});
export type EvaluateAssetDownloadPrivacyGateInput = z.infer<
  typeof EvaluateAssetDownloadPrivacyGateInputSchema
>;

export const AssetPrivacyGateDecisionSchema = z.object({
  decision: z.enum(['ALLOW', 'BLOCK']),
  block_reason_code: z
    .enum([
      'ASSET_QUARANTINED_OR_INFECTED',
      'ASSET_PRIVACY_HOLD_OR_ERASED',
      'ASSET_RETENTION_EXPIRED',
      'HRM_CONFIDENTIALITY_BLOCKED',
    ])
    .nullable(),
  legal_hold_status: z.enum(['NONE', 'RESTRICTED_LEGAL_HOLD']),
  active_legal_hold_ids: z.array(UuidSchema),
  requires_watermark: z.boolean(),
  evaluated_at: IsoUtcTimestampSchema,
});
export type AssetPrivacyGateDecision = z.infer<typeof AssetPrivacyGateDecisionSchema>;
