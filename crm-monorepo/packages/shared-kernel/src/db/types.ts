import type { ActingMode, WorkspaceType } from '@crm/contracts';

export interface ScopedDbContext {
  tenantId: string;
  workspaceId: string | null;
  workspaceType: WorkspaceType;
  principalId: string;
  permissionVersion: number;
  actingMode: ActingMode;
  correlationId: string;
}

export interface BoundGucSnapshot {
  'app.current_tenant_id': string;
  'app.current_workspace_id': string;
  'app.current_workspace_type': WorkspaceType;
  'app.current_principal_id': string;
  'app.current_permission_version': string;
  'app.current_acting_mode': ActingMode;
}

export type DbPoolName =
  | 'api_pool'
  | 'worker_lane1_pool'
  | 'worker_lane2_pool'
  | 'worker_lane3_pool'
  | 'privacy_erasure_pool';

export interface ScopedDbPoolConfig {
  connectionString: string;
  max?: number;
  idleTimeoutMillis?: number;
  connectionTimeoutMillis?: number;
}

export interface DbPoolRegistryConfig {
  api_pool: ScopedDbPoolConfig;
  worker_lane1_pool: ScopedDbPoolConfig;
  worker_lane2_pool: ScopedDbPoolConfig;
  worker_lane3_pool: ScopedDbPoolConfig;
  privacy_erasure_pool: ScopedDbPoolConfig;
  /**
   * Direct PostgreSQL TCP connection string bypassing PgBouncer for LISTEN/NOTIFY (ADR-010 §2).
   */
  directListenNotifyConnectionString?: string;
}

export interface DirectListenNotifyClient {
  connect(): Promise<unknown>;
  on(
    event: 'notification',
    listener: (msg: { channel: string; payload?: string | undefined }) => void,
  ): unknown;
  query(sqlText: string): Promise<unknown>;
  end(): Promise<unknown>;
}
