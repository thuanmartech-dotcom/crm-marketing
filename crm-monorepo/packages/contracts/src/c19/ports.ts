import type {
  CancelStaleDomainOutboundIntentsInput,
  CancelStaleDomainOutboundIntentsOutput,
  DispatchOutboundIntentInput,
  EnqueueOutboundIntentInput,
  EnqueueOutboundIntentOutput,
  ExecuteSafeRemoteFetchInput,
  InboundIngestAck,
  IngestWebhookEventInput,
  ListOpenIntentsForPrincipalInput,
  ListOpenIntentsForPrincipalOutput,
  OutboundDispatchResult,
  RemoteFetchResult,
  ReplayConnectionEventsInput,
  ReplayConnectionEventsOutput,
} from './schemas.js';

/**
 * Public Port Interface for M19 (CONTRACT-M19-INTEGRATION-OUTBOX-v1.2).
 */
export interface C19DurableIngestOutboxPort {
  ingestWebhookEvent(input: IngestWebhookEventInput): Promise<InboundIngestAck>;

  enqueueOutboundIntent(
    input: EnqueueOutboundIntentInput,
  ): Promise<EnqueueOutboundIntentOutput>;

  dispatchOutboundIntent(
    input: DispatchOutboundIntentInput,
  ): Promise<OutboundDispatchResult>;

  executeSafeRemoteFetch(
    input: ExecuteSafeRemoteFetchInput,
  ): Promise<RemoteFetchResult>;

  replayConnectionEvents(
    input: ReplayConnectionEventsInput,
  ): Promise<ReplayConnectionEventsOutput>;

  listOpenIntentsForPrincipal(
    input: ListOpenIntentsForPrincipalInput,
  ): Promise<ListOpenIntentsForPrincipalOutput>;

  cancelStaleDomainOutboundIntents(
    input: CancelStaleDomainOutboundIntentsInput,
  ): Promise<CancelStaleDomainOutboundIntentsOutput>;
}
