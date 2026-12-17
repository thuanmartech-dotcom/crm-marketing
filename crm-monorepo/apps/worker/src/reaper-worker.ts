import {
  ExternalSideEffectLeaseRunner,
  generateUuidV7,
  OUTBOUND_INTENT_LEASE_DESCRIPTOR,
  ScopedDbTransactionRunner,
  WorkerLeaseIdentity,
  type ReapedIntentRecord,
  type ScopedDbContext,
} from '@crm/shared-kernel';

/**
 * Worker encapsulating the 8-Branch Reaper (`ADR-005`, `INV-26`, `SL00-T03`)
 * over `M19.Outbound_Intents` on `worker_runtime_role`.
 */
export class OutboundIntentReaperWorker {
  private readonly leaseRunner: ExternalSideEffectLeaseRunner;

  constructor(
    workerDbRunner: ScopedDbTransactionRunner,
    workerIdentity: WorkerLeaseIdentity,
  ) {
    this.leaseRunner = new ExternalSideEffectLeaseRunner(
      workerDbRunner,
      workerIdentity,
      OUTBOUND_INTENT_LEASE_DESCRIPTOR,
    );
  }

  public async reapTenantWorkspace(params: {
    tenantId: string;
    workspaceId: string;
    actorId: string;
    now?: Date;
    limit?: number;
  }): Promise<ReapedIntentRecord[]> {
    const ctx: ScopedDbContext = {
      tenantId: params.tenantId,
      workspaceId: params.workspaceId,
      workspaceType: 'AGENCY',
      principalId: params.actorId,
      permissionVersion: 1,
      actingMode: 'SYSTEM_WORKER',
      correlationId: generateUuidV7(),
    };

    return this.leaseRunner.reapExpiredLeases({
      ctx,
      ...(params.now ? { now: params.now } : {}),
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
    });
  }
}
