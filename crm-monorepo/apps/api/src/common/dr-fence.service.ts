import { Injectable } from '@nestjs/common';

export interface DrFenceSnapshot {
  readonly locked: boolean;
  readonly restoreRunId: string | null;
  readonly lockedAt: string | null;
  readonly lockedBy: string | null;
  readonly step2SecurityReconciled: boolean;
  readonly step3ComplianceGatePassed: boolean;
  readonly step3PendingReapplyCount: number | null;
  readonly step3HmacKeysVerified: boolean;
  readonly step4ConditionalReplayed: boolean;
  readonly step5BackupDrillLogId: string | null;
}

/**
 * Runtime coordinator for the 5-Step DR Startup Fence (`ADR-007`, `SL00-T05`).
 * Enforces strict step ordering:
 * Step 1 (LOCK_ALL -> 503) -> Step 2 (M14 PITR #6 + acl_epoch leapfrog + M24 wipe + M23 session revoke)
 * -> Step 3 (M20 VerifyPostRestoreComplianceGate BEFORE Replay)
 * -> Step 4 (Conditional Replay M23-F12 ONLY if Step 3 PASSED && pending == 0 && hmac verified)
 * -> Step 5 (Smoke + Backup_Drill_Logs + Unlock).
 */
@Injectable()
export class DrFenceService {
  private state: DrFenceSnapshot = {
    locked: false,
    restoreRunId: null,
    lockedAt: null,
    lockedBy: null,
    step2SecurityReconciled: false,
    step3ComplianceGatePassed: false,
    step3PendingReapplyCount: null,
    step3HmacKeysVerified: false,
    step4ConditionalReplayed: false,
    step5BackupDrillLogId: null,
  };

  public getSnapshot(): DrFenceSnapshot {
    return { ...this.state };
  }

  public isLocked(): boolean {
    return this.state.locked;
  }

  public activateStep1Lock(params: { restoreRunId: string; initiatedBy: string }): DrFenceSnapshot {
    this.state = {
      locked: true,
      restoreRunId: params.restoreRunId,
      lockedAt: new Date().toISOString(),
      lockedBy: params.initiatedBy,
      step2SecurityReconciled: false,
      step3ComplianceGatePassed: false,
      step3PendingReapplyCount: null,
      step3HmacKeysVerified: false,
      step4ConditionalReplayed: false,
      step5BackupDrillLogId: null,
    };
    return this.getSnapshot();
  }

  public markStep2Completed(): DrFenceSnapshot {
    this.state = {
      ...this.state,
      step2SecurityReconciled: true,
    };
    return this.getSnapshot();
  }

  public recordStep3Result(params: {
    gateStatus: 'PASSED' | 'BLOCKED';
    pendingReapplyCount: number;
    hmacKeysVerified: boolean;
  }): DrFenceSnapshot {
    this.state = {
      ...this.state,
      step3ComplianceGatePassed:
        params.gateStatus === 'PASSED' &&
        params.pendingReapplyCount === 0 &&
        params.hmacKeysVerified,
      step3PendingReapplyCount: params.pendingReapplyCount,
      step3HmacKeysVerified: params.hmacKeysVerified,
    };
    return this.getSnapshot();
  }

  public canRunStep4Replay(): boolean {
    return (
      this.state.locked &&
      this.state.step2SecurityReconciled &&
      this.state.step3ComplianceGatePassed &&
      this.state.step3PendingReapplyCount === 0 &&
      this.state.step3HmacKeysVerified
    );
  }

  public markStep4Completed(): DrFenceSnapshot {
    this.state = {
      ...this.state,
      step4ConditionalReplayed: true,
    };
    return this.getSnapshot();
  }

  public completeStep5AndUnlock(backupDrillLogId: string): DrFenceSnapshot {
    this.state = {
      ...this.state,
      locked: false,
      step5BackupDrillLogId: backupDrillLogId,
    };
    return this.getSnapshot();
  }
}
