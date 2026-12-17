import {
  generateUuidV7,
  Inv27MultiSubjectErasureRunner,
  ScopedDbTransactionRunner,
  type Inv27ContentImmutableTableDescriptor,
  type Inv27ScrubResult,
  type ScopedDbContext,
} from '@crm/shared-kernel';

/**
 * Lane 3 Privacy Erasure Worker running STRICTLY on `privacy_erasure_pool` (`privacy_erasure_system_role`, `max=2`).
 * Executes multi-subject `INV-27` PII scrub & `Legal_Hold` release sweeps (`SL00-T04`).
 */
export class PrivacyErasureLane3Worker {
  private readonly runner: Inv27MultiSubjectErasureRunner;

  constructor(privacyDbRunner: ScopedDbTransactionRunner) {
    this.runner = new Inv27MultiSubjectErasureRunner(privacyDbRunner);
  }

  public async scrubRecord(params: {
    tenantId: string;
    workspaceId: string;
    actorId: string;
    descriptor: Inv27ContentImmutableTableDescriptor;
    recordId: string;
    deletionLedgerId: string;
    scrubContent: (currentContent: string) => string;
    correlationId?: string;
  }): Promise<Inv27ScrubResult> {
    const ctx: ScopedDbContext = {
      tenantId: params.tenantId,
      workspaceId: params.workspaceId,
      workspaceType: 'AGENCY',
      principalId: params.actorId,
      permissionVersion: 1,
      actingMode: 'SYSTEM_WORKER',
      correlationId: params.correlationId ?? generateUuidV7(),
    };

    return this.runner.executeSubjectErasureOnRecord({
      ctx,
      descriptor: params.descriptor,
      recordId: params.recordId,
      deletionLedgerId: params.deletionLedgerId,
      scrubContent: params.scrubContent,
    });
  }

  public async sweepAfterLegalHoldRelease(params: {
    tenantId: string;
    workspaceId: string;
    actorId: string;
    descriptor: Inv27ContentImmutableTableDescriptor;
    scrubForLedger: (deletionLedgerId: string, currentContent: string) => string;
    limit?: number;
    correlationId?: string;
  }): Promise<Inv27ScrubResult[]> {
    const ctx: ScopedDbContext = {
      tenantId: params.tenantId,
      workspaceId: params.workspaceId,
      workspaceType: 'AGENCY',
      principalId: params.actorId,
      permissionVersion: 1,
      actingMode: 'SYSTEM_WORKER',
      correlationId: params.correlationId ?? generateUuidV7(),
    };

    return this.runner.sweepPendingErasuresAfterHoldRelease({
      ctx,
      descriptor: params.descriptor,
      scrubForLedger: params.scrubForLedger,
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
    });
  }
}
