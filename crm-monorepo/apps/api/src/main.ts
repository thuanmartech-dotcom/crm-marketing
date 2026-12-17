import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import {
  createManagedPgPool,
  DbPoolRegistry,
  ScopedDbTransactionRunner,
  type DbPoolRegistryConfig,
} from '@crm/shared-kernel';
import { AppModule, SL00_REGISTERED_MODULE_SCOPES, type Sl00AppModuleOptions } from './app.module.js';

export function getSl00ApiBootstrapManifest(): readonly string[] {
  return SL00_REGISTERED_MODULE_SCOPES;
}

export async function createSl00ApiApp(
  options: Sl00AppModuleOptions,
): Promise<NestFastifyApplication> {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule.forRoot(options),
    new FastifyAdapter({
      logger: false,
      trustProxy: true,
      exposeHeadRoutes: false,
    }),
    {
      logger: ['error', 'warn'],
    },
  );
  await app.init();
  await app.getHttpAdapter().getInstance().ready();
  return app;
}

export async function bootstrapSl00ApiServer(): Promise<{
  app: NestFastifyApplication;
  poolRegistry: DbPoolRegistry;
  closeMaintenancePool: () => Promise<void>;
}> {
  const apiUrl = process.env.DATABASE_URL ?? process.env.CRM_API_DATABASE_URL;
  if (!apiUrl) {
    throw new Error('DATABASE_URL is required to start @crm/api');
  }

  const workerUrl = process.env.CRM_WORKER_DATABASE_URL ?? apiUrl;
  const privacyUrl = process.env.CRM_PRIVACY_DATABASE_URL ?? apiUrl;
  const maintenanceUrl = process.env.CRM_MAINTENANCE_DATABASE_URL ?? apiUrl;
  const directListenUrl = process.env.CRM_DIRECT_LISTEN_DATABASE_URL ?? apiUrl;

  const poolConfig: DbPoolRegistryConfig = {
    api_pool: { connectionString: apiUrl },
    worker_lane1_pool: { connectionString: workerUrl },
    worker_lane2_pool: { connectionString: workerUrl },
    worker_lane3_pool: { connectionString: workerUrl },
    privacy_erasure_pool: { connectionString: privacyUrl, max: 2 },
    directListenNotifyConnectionString: directListenUrl,
  };

  const poolRegistry = new DbPoolRegistry(poolConfig);
  const maintenancePool = createManagedPgPool({
    connectionString: maintenanceUrl,
    max: 2,
    applicationName: 'crm_sl00_maintenance_compliance',
  });

  const appDbRunner = new ScopedDbTransactionRunner(poolRegistry.getPool('api_pool'), {
    enforceLocalRole: 'app_runtime_role',
  });
  const workerDbRunner = new ScopedDbTransactionRunner(poolRegistry.getPool('worker_lane2_pool'), {
    enforceLocalRole: 'worker_runtime_role',
  });
  const privacyDbRunner = new ScopedDbTransactionRunner(
    poolRegistry.getPool('privacy_erasure_pool'),
    { enforceLocalRole: 'privacy_erasure_system_role' },
  );
  const maintenanceDbRunner = new ScopedDbTransactionRunner(maintenancePool, {
    enforceLocalRole: 'maintenance_compliance_role',
  });

  const app = await createSl00ApiApp({
    appDbRunner,
    workerDbRunner,
    privacyDbRunner,
    maintenanceDbRunner,
    poolRegistry,
  });

  const port = Number(process.env.PORT ?? 3001);
  const host = process.env.HOST ?? '127.0.0.1';
  await app.listen(port, host);
  return {
    app,
    poolRegistry,
    closeMaintenancePool: async () => {
      await maintenancePool.end();
    },
  };
}

export { AppModule, SL00_REGISTERED_MODULE_SCOPES };
export type { Sl00AppModuleOptions };
