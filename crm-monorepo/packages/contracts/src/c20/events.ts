import { z } from 'zod';
import {
  ChannelSchema,
  createDomainEventEnvelopeSchema,
  EndpointHashByVersionSchema,
  IsoUtcTimestampSchema,
  Sha256HexSchema,
  UuidSchema,
} from '../common/index.js';
import { C14ResourceTypeSchema } from '../c14/schemas.js';

export const ErasedSubjectRefSchema = z.object({
  subject_type: z.string().min(1),
  subject_id: UuidSchema,
  workspace_id: UuidSchema.nullable(),
});
export type ErasedSubjectRef = z.infer<typeof ErasedSubjectRefSchema>;

export const M20EndpointSuppressedEventSchema = createDomainEventEnvelopeSchema({
  eventType: z.literal('M20.EndpointSuppressed'),
  aggregateType: z.literal('ENDPOINT_SUPPRESSION'),
  schemaVersion: z.literal('1.1'),
  payload: z.object({
    suppression_id: UuidSchema,
    parent_suppression_group_id: UuidSchema.nullable(),
    scope_tenant_wide: z.boolean(),
    channel: ChannelSchema,
    endpoint_lookup_hash: Sha256HexSchema,
    hmac_key_version: z.string().min(1).max(30),
    purpose_scope: z.array(z.string().min(1)),
    reason_code: z.enum([
      'UNSUBSCRIBE',
      'CONSENT_REVOKED',
      'HARD_BOUNCE',
      'SOFT_BOUNCE_COOLDOWN',
      'SPAM_COMPLAINT',
      'REFUSED_CALLBACK',
      'MANUAL_DNC',
    ]),
    effective_at: IsoUtcTimestampSchema,
  }),
});
export type M20EndpointSuppressedEvent = z.infer<
  typeof M20EndpointSuppressedEventSchema
>;

export const M20SubjectErasureExecutedEventSchema = createDomainEventEnvelopeSchema({
  eventType: z.literal('M20.SubjectErasureExecuted'),
  aggregateType: z.literal('PRIVACY_REQUEST'),
  schemaVersion: z.literal('1.1'),
  payload: z.object({
    privacy_request_id: UuidSchema,
    deletion_ledger_id: UuidSchema,
    subject_hmac_sha256: Sha256HexSchema,
    erased_subject_refs: z.array(ErasedSubjectRefSchema),
    endpoint_hmac_hashes_by_version: z.array(EndpointHashByVersionSchema),
    hmac_key_version: z.string().min(1).max(30),
    erased_scopes: z.array(z.string().min(1)),
    retained_legal_hold_scopes: z.array(z.string().min(1)),
    scope_tenant_wide: z.boolean(),
  }),
});
export type M20SubjectErasureExecutedEvent = z.infer<
  typeof M20SubjectErasureExecutedEventSchema
>;

export const M20LegalHoldChangedEventSchema = createDomainEventEnvelopeSchema({
  eventType: z.literal('M20.LegalHoldChanged'),
  aggregateType: z.literal('LEGAL_HOLD'),
  schemaVersion: z.literal('1.1'),
  payload: z.object({
    legal_hold_id: UuidSchema,
    hold_code: z.string().min(1).max(80),
    target_scope_type: C14ResourceTypeSchema,
    target_id: UuidSchema,
    status: z.enum(['ACTIVE', 'RELEASED']),
    review_due_at: IsoUtcTimestampSchema,
  }),
});
export type M20LegalHoldChangedEvent = z.infer<typeof M20LegalHoldChangedEventSchema>;

export const M20DataIncidentEscalatedEventSchema = createDomainEventEnvelopeSchema({
  eventType: z.literal('M20.DataIncidentEscalated'),
  aggregateType: z.literal('DATA_INCIDENT'),
  schemaVersion: z.literal('1.1'),
  payload: z.object({
    incident_id: UuidSchema,
    severity: z.enum(['S1', 'S2', 'S3']),
    awareness_at: IsoUtcTimestampSchema,
    notification_due_at: IsoUtcTimestampSchema,
    affected_connection_ids: z.array(UuidSchema),
    affected_vendor_flow_ids: z.array(UuidSchema),
    affected_actor_ids: z.array(UuidSchema),
  }),
});
export type M20DataIncidentEscalatedEvent = z.infer<
  typeof M20DataIncidentEscalatedEventSchema
>;

export const C20PublishedEventSchema = z.discriminatedUnion('event_type', [
  M20EndpointSuppressedEventSchema,
  M20SubjectErasureExecutedEventSchema,
  M20LegalHoldChangedEventSchema,
  M20DataIncidentEscalatedEventSchema,
]);
export type C20PublishedEvent = z.infer<typeof C20PublishedEventSchema>;
