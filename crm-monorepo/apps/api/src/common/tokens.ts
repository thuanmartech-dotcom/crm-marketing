import type { AssetDomain, AssetScanStatus } from '@crm/contracts/common';
import type { C14ResourceType } from '@crm/contracts/c14';
import type { RuntimeEnvironment } from '@crm/policy';

export const DI_TOKENS = {
  SCOPED_DB_RUNNER: Symbol('SCOPED_DB_RUNNER'),
  WORKER_DB_RUNNER: Symbol('WORKER_DB_RUNNER'),
  PRIVACY_DB_RUNNER: Symbol('PRIVACY_DB_RUNNER'),
  MAINTENANCE_DB_RUNNER: Symbol('MAINTENANCE_DB_RUNNER'),
  WEBHOOK_BOOTSTRAP_RESOLVER: Symbol('WEBHOOK_BOOTSTRAP_RESOLVER'),
  RUNTIME_CONFIG: Symbol('RUNTIME_CONFIG'),
  ASSET_FIXTURE_STORE: Symbol('ASSET_FIXTURE_STORE'),
  MOCK_OUTBOUND_TRANSPORT: Symbol('MOCK_OUTBOUND_TRANSPORT'),
  DR_FENCE_SERVICE: Symbol('DR_FENCE_SERVICE'),
  DR_SECURITY_RECONCILER: Symbol('DR_SECURITY_RECONCILER'),
  SESSION_REVOKER: Symbol('SESSION_REVOKER'),
  SECURITY_ALERT_SINK: Symbol('SECURITY_ALERT_SINK'),
  C14_PORT: Symbol('C14_PORT'),
  C19_PORT: Symbol('C19_PORT'),
  C20_PORT: Symbol('C20_PORT'),
  C23_PORT: Symbol('C23_PORT'),
  C24_PORT: Symbol('C24_PORT'),
} as const;

export interface Sl00RuntimeConfig {
  readonly runtimeEnv: RuntimeEnvironment;
  readonly nonProdSendGuardEnabled: boolean;
  readonly blockLiveProviders: boolean;
  readonly hmacKeys: {
    readonly endpointLookup: Readonly<Record<string, string>>;
    readonly deletionLedger: Readonly<Record<string, string>>;
    readonly activeVersion: string;
  };
}

export const DEFAULT_SL00_RUNTIME_CONFIG: Sl00RuntimeConfig = {
  runtimeEnv: (process.env.CRM_RUNTIME_ENV as RuntimeEnvironment | undefined) ?? 'staging',
  nonProdSendGuardEnabled: true,
  blockLiveProviders: true,
  hmacKeys: {
    endpointLookup: {
      v1: process.env.CRM_HMAC_ENDPOINT_KEY_V1 ?? 'sl00-dev-endpoint-lookup-hmac-v1-key',
    },
    deletionLedger: {
      v1: process.env.CRM_HMAC_DELETION_KEY_V1 ?? 'sl00-dev-deletion-ledger-hmac-v1-key',
    },
    activeVersion: 'v1',
  },
};

/**
 * Fixture-backed Asset Registry for SL00 (`SL00 §4.2`: DDL tables `Assets`, `Asset_Versions`,
 * `Export_Requests` are explicitly deferred to `SL02 §4.3`; SL00 verifies the full 3-step
 * Download Gateway SEC03 chain using this registry).
 */
export interface Sl00AssetVersionFixture {
  readonly assetId: string;
  readonly assetVersionId: string;
  readonly tenantId: string;
  readonly workspaceId: string;
  readonly assetDomain: AssetDomain;
  readonly ownerResourceType: C14ResourceType;
  readonly ownerResourceId: string;
  readonly visibilityScope: 'PERSONAL' | 'TEAM' | 'WORKSPACE';
  readonly versionNo: number;
  scanStatus: AssetScanStatus;
  readonly objectKey: string;
  readonly contentSha256: string;
  readonly mimeType: string;
  readonly sizeBytes: number;
  readonly contentBuffer: Buffer;
  activeLegalHoldIds: string[];
  exportRequestId: string | null;
  downloadExpiresAt: string | null;
  revokedByErasure: boolean;
  readonly idempotencyKey: string;
}

export class Sl00AssetFixtureStore {
  private readonly byVersionId = new Map<string, Sl00AssetVersionFixture>();
  private readonly byIdempotencyKey = new Map<string, Sl00AssetVersionFixture>();

  public upsert(record: Sl00AssetVersionFixture): Sl00AssetVersionFixture {
    this.byVersionId.set(record.assetVersionId, record);
    this.byIdempotencyKey.set(`${record.tenantId}:${record.idempotencyKey}`, record);
    return record;
  }

  public findByIdempotencyKey(
    tenantId: string,
    idempotencyKey: string,
  ): Sl00AssetVersionFixture | undefined {
    return this.byIdempotencyKey.get(`${tenantId}:${idempotencyKey}`);
  }

  public findByAssetAndVersion(
    tenantId: string,
    assetId: string,
    assetVersionId: string,
  ): Sl00AssetVersionFixture | undefined {
    const rec = this.byVersionId.get(assetVersionId);
    if (!rec || rec.tenantId !== tenantId || rec.assetId !== assetId) {
      return undefined;
    }
    return rec;
  }

  public countVersionsForAsset(tenantId: string, assetId: string): number {
    let count = 0;
    for (const rec of this.byVersionId.values()) {
      if (rec.tenantId === tenantId && rec.assetId === assetId) {
        count++;
      }
    }
    return count;
  }

  public updateScanStatus(
    tenantId: string,
    assetVersionId: string,
    scanStatus: AssetScanStatus,
  ): Sl00AssetVersionFixture | undefined {
    const rec = this.byVersionId.get(assetVersionId);
    if (!rec || rec.tenantId !== tenantId) return undefined;
    rec.scanStatus = scanStatus;
    return rec;
  }

  public clear(): void {
    this.byVersionId.clear();
    this.byIdempotencyKey.clear();
  }
}

export interface MockOutboundTransportResult {
  readonly ok: boolean;
  readonly httpStatus: number | null;
  readonly providerMessageId: string | null;
  readonly outcome:
    | 'ACCEPTED'
    | 'CONFLICT'
    | 'TRANSIENT_ERROR'
    | 'RATE_LIMITED'
    | 'AUTH_ERROR'
    | 'TERMINAL_ERROR'
    | 'TIMEOUT_UNKNOWN';
  readonly errorCodeRedacted: string | null;
}

export interface MockOutboundTransport {
  readonly isMockTransport: boolean;
  send(params: {
    intentId: string;
    channel: string;
    payloadRef: string;
    leaseToken: string;
  }): Promise<MockOutboundTransportResult>;
}

export interface DrSecurityReconcilerPort {
  reconcileDrSecurityStep2(params: {
    tenantId: string;
    restoreRunId: string;
    preCrashMaxVersion: number;
    initiatedBy: string;
    correlationId: string;
  }): Promise<{
    reappliedRevocationsCount: number;
    newAclEpoch: number;
    bumpedPrincipalsCount: number;
  }>;
}

export interface SessionRevokerPort {
  revokeUserSessions(params: {
    tenantId: string;
    userId: string;
    revokedBy: string;
    reason: string;
    onlyBreakGlass?: boolean;
    correlationId: string;
  }): Promise<{ revokedCount: number; newPwaCacheEpoch: number }>;
}

export interface SecurityAlertSink {
  raiseHardAlert(params: {
    tenantId: string;
    workspaceId: string | null;
    actorId: string | null;
    alertCode: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    sourceModule: 'M14' | 'M19' | 'M20' | 'M23' | 'M24';
    evidenceSummary: Record<string, unknown>;
    dedupBucketKey: string;
    correlationId: string;
  }): Promise<void>;
}
