import { z } from 'zod';
import {
  ChannelSchema,
  createDomainEventEnvelopeSchema,
  IsoUtcTimestampSchema,
  ProviderSchema,
  Sha256HexSchema,
  UuidSchema,
} from '../common/index.js';
import { ConnectionStatusSchema } from '../c14/schemas.js';
import { C19EventTypeSchema, C19SourceModeSchema } from './schemas.js';

export const M19InboundEventPersistedEventSchema = createDomainEventEnvelopeSchema({
  eventType: z.literal('M19.InboundEventPersisted'),
  aggregateType: z.literal('INBOUND_EVENT'),
  schemaVersion: z.literal('1.2'),
  workspaceNullable: false,
  payload: z.object({
    inbound_event_id: UuidSchema,
    connection_id: UuidSchema,
    provider: ProviderSchema,
    event_type: C19EventTypeSchema,
    source_mode: C19SourceModeSchema,
    source_domain_ref: z.string().nullable(),
    external_task_id: z.string().nullable(),
    external_version: z.string().nullable(),
    echo_operation_key: z.string().nullable(),
    payload_ref: z.string().min(1),
    occurred_at: IsoUtcTimestampSchema,
  }),
});
export type M19InboundEventPersistedEvent = z.infer<
  typeof M19InboundEventPersistedEventSchema
>;

export const M19OutboundDispatchResultedEventSchema = createDomainEventEnvelopeSchema({
  eventType: z.literal('M19.OutboundDispatchResulted'),
  aggregateType: z.literal('OUTBOUND_INTENT'),
  schemaVersion: z.literal('1.2'),
  workspaceNullable: false,
  payload: z.object({
    outbound_intent_id: UuidSchema,
    message_id: UuidSchema.nullable(),
    source_domain_ref: z.string().min(1),
    external_task_id: z.string().nullable(),
    external_version: z.string().nullable(),
    echo_operation_key: z.string().nullable(),
    channel: ChannelSchema,
    status: z.enum([
      'ACCEPTED',
      'CONFLICT',
      'BLOCKED_BY_POLICY',
      'EXPIRED_CANCELLED',
      'UNKNOWN_OUTCOME',
      'FAILED_TERMINAL',
    ]),
    provider_message_id: z.string().nullable(),
    reason_code: z.string().nullable(),
  }),
});
export type M19OutboundDispatchResultedEvent = z.infer<
  typeof M19OutboundDispatchResultedEventSchema
>;

export const M19MessageReceiptUpdatedEventSchema = createDomainEventEnvelopeSchema({
  eventType: z.literal('M19.MessageReceiptUpdated'),
  aggregateType: z.literal('MESSAGE_STATUS_EVENT'),
  schemaVersion: z.literal('1.2'),
  workspaceNullable: false,
  payload: z.object({
    message_status_event_id: UuidSchema,
    provider_event_id: z.string().min(1),
    outbound_intent_id: UuidSchema.nullable(),
    message_id: UuidSchema.nullable(),
    connection_id: UuidSchema,
    channel: ChannelSchema,
    purpose_code: z.string().min(1).max(80),
    endpoint_lookup_hash: Sha256HexSchema,
    hmac_key_version: z.string().min(1).max(30),
    endpoint_masked: z.string().nullable(),
    receipt_status: z.enum([
      'ACCEPTED',
      'SENT',
      'DELIVERED',
      'DEFERRED',
      'READ',
      'BOUNCED_HARD',
      'BOUNCED_SOFT',
      'COMPLAINED',
      'FAILED',
    ]),
    occurred_at: IsoUtcTimestampSchema,
  }),
});
export type M19MessageReceiptUpdatedEvent = z.infer<
  typeof M19MessageReceiptUpdatedEventSchema
>;

export const M19ConnectionHealthChangedEventSchema = createDomainEventEnvelopeSchema({
  eventType: z.literal('M19.ConnectionHealthChanged'),
  aggregateType: z.literal('CHANNEL_CONNECTION'),
  schemaVersion: z.literal('1.2'),
  workspaceNullable: false,
  payload: z.object({
    connection_id: UuidSchema,
    provider: ProviderSchema,
    old_status: ConnectionStatusSchema,
    new_status: z.enum([
      'ACTIVE',
      'DEGRADED',
      'REAUTHORIZATION_REQUIRED',
      'PAUSED',
      'DISCONNECTED',
    ]),
    requires_reauth: z.boolean(),
    health_reason_redacted: z.string().nullable(),
  }),
});
export type M19ConnectionHealthChangedEvent = z.infer<
  typeof M19ConnectionHealthChangedEventSchema
>;

export const M19SyncCoverageGapReportedEventSchema = createDomainEventEnvelopeSchema({
  eventType: z.literal('M19.SyncCoverageGapReported'),
  aggregateType: z.literal('SYNC_RUN'),
  schemaVersion: z.literal('1.2'),
  workspaceNullable: false,
  payload: z.object({
    connection_id: UuidSchema,
    checkpoint_id: UuidSchema,
    stream_key: z.string().min(1),
    coverage_from: IsoUtcTimestampSchema,
    coverage_to: IsoUtcTimestampSchema,
    coverage_status: z.enum(['COMPLETE', 'PARTIAL', 'UNKNOWN']),
    gap_reason: z.string().min(1),
  }),
});
export type M19SyncCoverageGapReportedEvent = z.infer<
  typeof M19SyncCoverageGapReportedEventSchema
>;

export const C19PublishedEventSchema = z.discriminatedUnion('event_type', [
  M19InboundEventPersistedEventSchema,
  M19OutboundDispatchResultedEventSchema,
  M19MessageReceiptUpdatedEventSchema,
  M19ConnectionHealthChangedEventSchema,
  M19SyncCoverageGapReportedEventSchema,
]);
export type C19PublishedEvent = z.infer<typeof C19PublishedEventSchema>;
