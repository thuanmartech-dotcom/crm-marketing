import {
  DbPoolRegistry,
  WorkerLeaseIdentity,
  type DbPoolRegistryConfig,
} from '@crm/shared-kernel';
import { Sl00WorkerRuntime } from './runtime.js';

export function createSl00WorkerBootstrapIdentity(): string {
  return new WorkerLeaseIdentity('sl00-worker').asVarchar80();
}

export function createSl00WorkerRuntimeFromEnv(): {
  runtime: Sl00WorkerRuntime;
  poolRegistry: DbPoolRegistry;
} {
  const baseUrl = process.env.DATABASE_URL ?? process.env.CRM_WORKER_DATABASE_URL;
  if (!baseUrl) {
    throw new Error('DATABASE_URL or CRM_WORKER_DATABASE_URL is required to start @crm/worker');
  }

  const config: DbPoolRegistryConfig = {
    api_pool: { connectionString: process.env.CRM_API_DATABASE_URL ?? baseUrl, max: 4 },
    worker_lane1_pool: { connectionString: baseUrl, max: 10 },
    worker_lane2_pool: { connectionString: baseUrl, max: 8 },
    worker_lane3_pool: { connectionString: baseUrl, max: 6 },
    privacy_erasure_pool: {
      connectionString: process.env.CRM_PRIVACY_DATABASE_URL ?? baseUrl,
      max: 2,
    },
    directListenNotifyConnectionString: process.env.CRM_DIRECT_LISTEN_DATABASE_URL ?? baseUrl,
  };

  const poolRegistry = new DbPoolRegistry(config);
  const runtime = new Sl00WorkerRuntime({ poolRegistry });
  return { runtime, poolRegistry };
}

export * from './internal-outbox-dispatcher.js';
export * from './reaper-worker.js';
export * from './privacy-erasure-worker.js';
export * from './break-glass-expiry-worker.js';
export * from './runtime.js';
