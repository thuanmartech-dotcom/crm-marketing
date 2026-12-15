import { WorkerLeaseIdentity } from '@crm/shared-kernel';

/**
 * SL00 Stage 1 Worker Boundary Stub (PR #1).
 * 3-Lane PG Worker Pools + 8-Branch Reaper + INV-27 Erasure Runner land in Stage 2.
 */
export function createSl00WorkerBootstrapIdentity(): string {
  return new WorkerLeaseIdentity('sl00-worker').asVarchar80();
}
