import { z } from 'zod';
import {
  createDomainEventEnvelopeSchema,
  IsoUtcTimestampSchema,
  NonNegativeIntSchema,
  PositiveBigIntNumberSchema,
  PrincipalTypeSchema,
  UuidSchema,
} from '../common/index.js';
import {
  OffboardingCaseTypeSchema,
  OffboardingItemCategorySchema,
} from './schemas.js';

export const C14PermissionBumpReasonSchema = z.enum([
  'ROLE_CHANGED',
  'GRANT_CREATED',
  'GRANT_EXPIRED',
  'GRANT_REVOKED',
  'DELEGATION_CHANGED',
  'DELEGATION_EXPIRED',
  'BREAK_GLASS_GRANTED',
  'BREAK_GLASS_REVOKED',
  'BREAK_GLASS_EXPIRED',
  'TENANT_MODE_CHANGED',
  'LEGAL_HOLD',
  'OFFBOARD',
  'SUSPEND',
  'SECURITY_INCIDENT',
  'DR_ACL_EPOCH_JUMP',
]);
export type C14PermissionBumpReason = z.infer<typeof C14PermissionBumpReasonSchema>;

export const M14PermissionVersionBumpedEventSchema = createDomainEventEnvelopeSchema({
  eventType: z.literal('M14.PermissionVersionBumped'),
  aggregateType: z.literal('PRINCIPAL'),
  schemaVersion: z.literal('1.1'),
  payload: z.object({
    principal_type: PrincipalTypeSchema,
    principal_id: UuidSchema,
    acl_epoch: PositiveBigIntNumberSchema,
    new_permission_version: PositiveBigIntNumberSchema,
    reason: C14PermissionBumpReasonSchema,
    revoked_grant_ids: z.array(UuidSchema),
  }),
});
export type M14PermissionVersionBumpedEvent = z.infer<
  typeof M14PermissionVersionBumpedEventSchema
>;

export const M14UserOffboardingLockedEventSchema = createDomainEventEnvelopeSchema({
  eventType: z.literal('M14.UserOffboardingLocked'),
  aggregateType: z.literal('OFFBOARDING_CASE'),
  schemaVersion: z.literal('1.1'),
  payload: z.object({
    user_id: UuidSchema,
    offboarding_case_id: UuidSchema,
    case_type: OffboardingCaseTypeSchema,
    from_workspace_id: UuidSchema.nullable(),
    to_workspace_id: UuidSchema.nullable(),
    from_branch_id: UuidSchema.nullable(),
    to_branch_id: UuidSchema.nullable(),
    default_custodian_id: UuidSchema,
    system_orchestrator_actor_id: UuidSchema,
    effective_at: IsoUtcTimestampSchema,
    open_items_count: NonNegativeIntSchema,
  }),
});
export type M14UserOffboardingLockedEvent = z.infer<
  typeof M14UserOffboardingLockedEventSchema
>;

export const M14WorkHandoverAssignedEventSchema = createDomainEventEnvelopeSchema({
  eventType: z.literal('M14.WorkHandoverAssigned'),
  aggregateType: z.literal('OFFBOARDING_CASE'),
  schemaVersion: z.literal('1.1'),
  payload: z.object({
    offboarding_case_id: UuidSchema,
    workspace_id: UuidSchema,
    item_category: OffboardingItemCategorySchema,
    item_id: UuidSchema,
    from_user_id: UuidSchema,
    to_recipient_id: UuidSchema,
    handover_status: z.enum(['PENDING_ACCEPT', 'CONFIRMED', 'CANCELLED_BY_MANAGER']),
  }),
});
export type M14WorkHandoverAssignedEvent = z.infer<
  typeof M14WorkHandoverAssignedEventSchema
>;

export const M14WorkspaceActivatedEventSchema = createDomainEventEnvelopeSchema({
  eventType: z.literal('M14.WorkspaceActivated'),
  aggregateType: z.literal('WORKSPACE'),
  schemaVersion: z.literal('1.1'),
  payload: z.object({
    workspace_id: UuidSchema,
    workspace_type: z.enum(['AGENCY', 'CLIENT']),
    client_account_id: UuidSchema.nullable(),
    processing_scope: z.string().min(1),
    default_legal_entity_id: UuidSchema.nullable(),
  }),
});
export type M14WorkspaceActivatedEvent = z.infer<typeof M14WorkspaceActivatedEventSchema>;

export const C14PublishedEventSchema = z.discriminatedUnion('event_type', [
  M14PermissionVersionBumpedEventSchema,
  M14UserOffboardingLockedEventSchema,
  M14WorkHandoverAssignedEventSchema,
  M14WorkspaceActivatedEventSchema,
]);
export type C14PublishedEvent = z.infer<typeof C14PublishedEventSchema>;
