import { z } from 'zod';
import {
  IsoUtcTimestampSchema,
  PositiveBigIntNumberSchema,
  UuidSchema,
} from './primitives.js';

/**
 * Canonical Internal Outbox Event Envelope (ADR-005 & C14/C19/C20/C23/C24 §3.1).
 */
export function createDomainEventEnvelopeSchema<
  TEventType extends z.ZodTypeAny,
  TAggregateType extends z.ZodTypeAny,
  TSchemaVersion extends z.ZodTypeAny,
  TPayload extends z.ZodTypeAny,
>(params: {
  eventType: TEventType;
  aggregateType: TAggregateType;
  schemaVersion: TSchemaVersion;
  payload: TPayload;
  workspaceNullable?: boolean;
}) {
  return z.object({
    event_id: UuidSchema,
    event_type: params.eventType,
    aggregate_type: params.aggregateType,
    aggregate_id: UuidSchema,
    aggregate_version: PositiveBigIntNumberSchema,
    schema_version: params.schemaVersion,
    tenant_id: UuidSchema,
    workspace_id: params.workspaceNullable === false ? UuidSchema : UuidSchema.nullable(),
    occurred_at: IsoUtcTimestampSchema,
    correlation_id: UuidSchema,
    causation_id: UuidSchema.nullable(),
    payload: params.payload,
  });
}

export const BaseDomainEventEnvelopeSchema = createDomainEventEnvelopeSchema({
  eventType: z.string().min(1),
  aggregateType: z.string().min(1),
  schemaVersion: z.enum(['1.0', '1.1', '1.2']),
  payload: z.record(z.unknown()),
  workspaceNullable: true,
});
export type BaseDomainEventEnvelope = z.infer<typeof BaseDomainEventEnvelopeSchema>;
