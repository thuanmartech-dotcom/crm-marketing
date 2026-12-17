import pg from 'pg';
import type { DbPoolName, DbPoolRegistryConfig, ScopedDbPoolConfig } from './types.js';

const DEFAULT_POOL_LIMITS: Record<DbPoolName, number> = {
  api_pool: 20,
  worker_lane1_pool: 10,
  worker_lane2_pool: 8,
  worker_lane3_pool: 6,
  privacy_erasure_pool: 2,
};

function createIsolatedPool(name: DbPoolName, cfg: ScopedDbPoolConfig): pg.Pool {
  return new pg.Pool({
    connectionString: cfg.connectionString,
    max: cfg.max ?? DEFAULT_POOL_LIMITS[name],
    idleTimeoutMillis: cfg.idleTimeoutMillis ?? 30_000,
    connectionTimeoutMillis: cfg.connectionTimeoutMillis ?? 5_000,
    allowExitOnIdle: true,
    application_name: `crm_sl00_${name}`,
  });
}

/**
 * 5-Pool Isolation Registry (ADR-010 §2):
 * - api_pool (app_runtime_role)
 * - worker_lane1_pool (worker_runtime_role — REALTIME_CRITICAL)
 * - worker_lane2_pool (worker_runtime_role — STANDARD_INTERACTIVE)
 * - worker_lane3_pool (worker_runtime_role — HEAVY_BATCH_BACKFILL)
 * - privacy_erasure_pool (privacy_erasure_system_role — INV-27 Lane 3 scrub)
 * Plus dedicated direct-TCP client factory for LISTEN/NOTIFY bypassing PgBouncer.
 */
export class DbPoolRegistry {
  private readonly pools: Record<DbPoolName, pg.Pool>;
  private readonly directListenNotifyConnectionString: string | undefined;

  constructor(config: DbPoolRegistryConfig) {
    this.pools = {
      api_pool: createIsolatedPool('api_pool', config.api_pool),
      worker_lane1_pool: createIsolatedPool('worker_lane1_pool', config.worker_lane1_pool),
      worker_lane2_pool: createIsolatedPool('worker_lane2_pool', config.worker_lane2_pool),
      worker_lane3_pool: createIsolatedPool('worker_lane3_pool', config.worker_lane3_pool),
      privacy_erasure_pool: createIsolatedPool(
        'privacy_erasure_pool',
        config.privacy_erasure_pool,
      ),
    };
    this.directListenNotifyConnectionString = config.directListenNotifyConnectionString;
  }

  public getPool(name: DbPoolName): pg.Pool {
    return this.pools[name];
  }

  public createDirectListenNotifyClient(): pg.Client {
    if (!this.directListenNotifyConnectionString) {
      throw new Error(
        'ADR-010 §2: directListenNotifyConnectionString is required to open a PgBouncer-bypass LISTEN/NOTIFY TCP connection',
      );
    }
    return new pg.Client({
      connectionString: this.directListenNotifyConnectionString,
      application_name: 'crm_sl00_listen_notify_direct',
    });
  }

  public async closeAll(): Promise<void> {
    await Promise.all(Object.values(this.pools).map((pool) => pool.end()));
  }
}
