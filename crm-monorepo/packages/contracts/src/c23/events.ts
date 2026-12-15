import { z } from 'zod';
import {
  createDomainEventEnvelopeSchema,
  IsoUtcTimestampSchema,
  OperatingModeSchema,
  PositiveBigIntNumberSchema,
  Sha256HexSchema,
  UuidSchema,
} from '../common/index.js';
import { BreakGlassAllowedActionSchema } from '../c14/schemas.js';
import { C23ApprovalActionTypeSchema, C23ApprovalDomainModuleSchema } from './schemas.js';

function withM23ContractVersion<T extends z.ZodRawShape>(schema: z.ZodObject<T>) {
  return schema.extend({
    contract_version: z.literal('1.0'),
  });
}

export const M23BreakGlassApprovedEventSchema = withM23ContractVersion(
  createDomainEventEnvelopeSchema({
    eventType: z.literal('M23.BreakGlassApproved'),
    aggregateType: z.literal('BREAK_GLASS_REQUEST'),
    schemaVersion: z.literal('1.0'),
    payload: z.object({
      approval_request_id: UuidSchema,
      break_glass_request_id: UuidSchema,
      user_id: UuidSchema,
      principal_type: z.enum(['USER', 'SERVICE_PRINCIPAL']),
      workspace_id: UuidSchema.nullable(),
      target_workspace_id: UuidSchema.nullable(),
      target_workspace_ids: z.array(UuidSchema),
      branch_id: UuidSchema.nullable(),
      incident_ticket_id: z.string().min(1),
      scope_resource_types: z.array(z.string().min(1)),
      specific_resource_ids: z.array(UuidSchema).nullable(),
      allowed_actions: z.array(BreakGlassAllowedActionSchema),
      hr_payroll_explicitly_approved: z.boolean(),
      operating_mode: OperatingModeSchema,
      ttl_minutes: PositiveBigIntNumberSchema,
      ttl_expires_at: IsoUtcTimestampSchema,
      approved_by: UuidSchema,
      self_approved_in_pilot_mode: z.boolean(),
      reason: z.string().min(1),
    }),
  }),
);
export type M23BreakGlassApprovedEvent = z.infer<typeof M23BreakGlassApprovedEventSchema>;

export const M23BreakGlassRevokedEventSchema = withM23ContractVersion(
  createDomainEventEnvelopeSchema({
    eventType: z.literal('M23.BreakGlassRevoked'),
    aggregateType: z.literal('BREAK_GLASS_REQUEST'),
    schemaVersion: z.literal('1.0'),
    payload: z.object({
      break_glass_request_id: UuidSchema,
      user_id: UuidSchema,
      workspace_id: UuidSchema.nullable(),
      revoked_by: UuidSchema,
      revoke_reason: z.enum(['MANUAL', 'TTL_EXPIRED', 'OFFBOARD', 'SECURITY_INCIDENT']),
      revoked_at: IsoUtcTimestampSchema,
    }),
  }),
);
export type M23BreakGlassRevokedEvent = z.infer<typeof M23BreakGlassRevokedEventSchema>;

export const M23TenantOperatingModeChangedEventSchema = withM23ContractVersion(
  createDomainEventEnvelopeSchema({
    eventType: z.literal('M23.TenantOperatingModeChanged'),
    aggregateType: z.literal('TENANT_OPERATING_MODE'),
    schemaVersion: z.literal('1.0'),
    payload: z.object({
      tenant_id: UuidSchema,
      approval_request_id: UuidSchema.nullable(),
      previous_mode: OperatingModeSchema,
      new_mode: OperatingModeSchema,
      maker_id: UuidSchema,
      approver_id: UuidSchema,
      approver_count: PositiveBigIntNumberSchema,
      reason: z.string().min(1),
      effective_at: IsoUtcTimestampSchema,
    }),
  }),
);
export type M23TenantOperatingModeChangedEvent = z.infer<
  typeof M23TenantOperatingModeChangedEventSchema
>;

export const FeatureFlagStateSchema = z.enum(['OFF', 'SHADOW', 'PILOT', 'ON']);
export type FeatureFlagState = z.infer<typeof FeatureFlagStateSchema>;

export const M23FeatureFlagUpdatedEventSchema = withM23ContractVersion(
  createDomainEventEnvelopeSchema({
    eventType: z.literal('M23.FeatureFlagUpdated'),
    aggregateType: z.literal('FEATURE_FLAG_CONFIG'),
    schemaVersion: z.literal('1.0'),
    payload: z.object({
      flag_key: z.string().min(1).max(120),
      scope_type: z.enum(['TENANT', 'WORKSPACE']),
      scope_id: UuidSchema,
      state: FeatureFlagStateSchema,
      previous_state: FeatureFlagStateSchema,
      dependencies_verified: z.array(z.string().min(1)),
      updated_by: UuidSchema,
      reason: z.string().min(1),
      effective_at: IsoUtcTimestampSchema,
    }),
  }),
);
export type M23FeatureFlagUpdatedEvent = z.infer<typeof M23FeatureFlagUpdatedEventSchema>;

export const M23ApprovalDecisionRecordedEventSchema = withM23ContractVersion(
  createDomainEventEnvelopeSchema({
    eventType: z.literal('M23.ApprovalDecisionRecorded'),
    aggregateType: z.literal('APPROVAL_REQUEST'),
    schemaVersion: z.literal('1.0'),
    payload: z.object({
      approval_request_id: UuidSchema,
      approval_decision_id: UuidSchema,
      domain_module: C23ApprovalDomainModuleSchema,
      action_type: C23ApprovalActionTypeSchema,
      target_resource_type: z.string().min(1),
      target_resource_id: UuidSchema,
      request_status: z.enum([
        'PENDING_APPROVAL',
        'APPROVED',
        'REJECTED',
        'RETURNED_FOR_INFO',
        'CANCELLED',
        'EXPIRED',
      ]),
      decided_by: UuidSchema,
      decided_at: IsoUtcTimestampSchema,
    }),
  }),
);
export type M23ApprovalDecisionRecordedEvent = z.infer<
  typeof M23ApprovalDecisionRecordedEventSchema
>;

export const M23AssetScanStatusUpdatedEventSchema = withM23ContractVersion(
  createDomainEventEnvelopeSchema({
    eventType: z.literal('M23.AssetScanStatusUpdated'),
    aggregateType: z.literal('ASSET'),
    schemaVersion: z.literal('1.0'),
    payload: z.object({
      asset_id: UuidSchema,
      asset_version_id: UuidSchema,
      scan_status: z.enum(['CLEAN', 'INFECTED', 'FAILED']),
      content_sha256: Sha256HexSchema,
      scanned_at: IsoUtcTimestampSchema,
    }),
  }),
);
export type M23AssetScanStatusUpdatedEvent = z.infer<
  typeof M23AssetScanStatusUpdatedEventSchema
>;

export const C23PublishedEventSchema = z.discriminatedUnion('event_type', [
  M23BreakGlassApprovedEventSchema,
  M23BreakGlassRevokedEventSchema,
  M23TenantOperatingModeChangedEventSchema,
  M23FeatureFlagUpdatedEventSchema,
  M23ApprovalDecisionRecordedEventSchema,
  M23AssetScanStatusUpdatedEventSchema,
]);
export type C23PublishedEvent = z.infer<typeof C23PublishedEventSchema>;
