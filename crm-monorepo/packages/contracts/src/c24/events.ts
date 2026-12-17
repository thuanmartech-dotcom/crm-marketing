import { z } from 'zod';
import {
  createDomainEventEnvelopeSchema,
  IsoUtcTimestampSchema,
  NonNegativeIntSchema,
  QueueLaneCodeSchema,
  UuidSchema,
} from '../common/index.js';
import {
  C24BulkAllowedDomainModuleSchema,
  C24BulkCommandTypeSchema,
} from './schemas.js';

export const M24BulkCommandBatchCompletedEventSchema = createDomainEventEnvelopeSchema({
  eventType: z.literal('M24.BulkCommandBatchCompleted'),
  aggregateType: z.literal('BULK_COMMAND_BATCH'),
  schemaVersion: z.literal('1.0'),
  payload: z.object({
    batch_id: UuidSchema,
    actor_id: UuidSchema,
    domain_module: C24BulkAllowedDomainModuleSchema,
    command_type: C24BulkCommandTypeSchema,
    total_items: NonNegativeIntSchema,
    succeeded_count: NonNegativeIntSchema,
    conflict_count: NonNegativeIntSchema,
    forbidden_count: NonNegativeIntSchema,
    completed_at: IsoUtcTimestampSchema,
  }),
});
export type M24BulkCommandBatchCompletedEvent = z.infer<
  typeof M24BulkCommandBatchCompletedEventSchema
>;

export const M24AsyncExportJobCompletedEventSchema = createDomainEventEnvelopeSchema({
  eventType: z.literal('M24.AsyncExportJobCompleted'),
  aggregateType: z.literal('ASYNC_EXPORT_JOB'),
  schemaVersion: z.literal('1.0'),
  payload: z.object({
    async_export_job_id: UuidSchema,
    export_request_id: UuidSchema,
    asset_id: UuidSchema.nullable(),
    asset_version_id: UuidSchema.nullable(),
    status: z.enum(['READY', 'FAILED', 'BLOCKED_STALE_PERMISSION']),
    row_count: NonNegativeIntSchema,
    csv_formula_neutralized: z.boolean(),
  }),
});
export type M24AsyncExportJobCompletedEvent = z.infer<
  typeof M24AsyncExportJobCompletedEventSchema
>;

export const M24QueueBackpressureStateChangedEventSchema =
  createDomainEventEnvelopeSchema({
    eventType: z.literal('M24.QueueBackpressureStateChanged'),
    aggregateType: z.literal('QUEUE_LANE_CONFIG'),
    schemaVersion: z.literal('1.0'),
    payload: z.object({
      lane_code: QueueLaneCodeSchema,
      circuit_breaker_state: z.enum(['CLOSED', 'OPEN', 'HALF_OPEN']),
      throttle_ratio: z.number().min(0).max(1),
      lane1_oldest_pending_age_ms: NonNegativeIntSchema,
      changed_at: IsoUtcTimestampSchema,
    }),
  });
export type M24QueueBackpressureStateChangedEvent = z.infer<
  typeof M24QueueBackpressureStateChangedEventSchema
>;

export const C24PublishedEventSchema = z.discriminatedUnion('event_type', [
  M24BulkCommandBatchCompletedEventSchema,
  M24AsyncExportJobCompletedEventSchema,
  M24QueueBackpressureStateChangedEventSchema,
]);
export type C24PublishedEvent = z.infer<typeof C24PublishedEventSchema>;
