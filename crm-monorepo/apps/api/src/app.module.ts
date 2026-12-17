import { type DynamicModule, Global, Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import type {
  ResolveConnectionScopeByWebhookEndpointInput,
  ResolveConnectionScopeByWebhookEndpointOutput,
} from '@crm/contracts/c14';
import {
  callResolveConnectionScopeByWebhookEndpoint,
  type DbPoolRegistry,
  ScopedDbTransactionRunner,
} from '@crm/shared-kernel';
import {
  CrmGlobalExceptionFilter,
  DEFAULT_SL00_RUNTIME_CONFIG,
  DI_TOKENS,
  DisabledShellsController,
  DrFenceGuard,
  DrFenceService,
  Sl00AssetFixtureStore,
  type MockOutboundTransport,
  type Sl00RuntimeConfig,
} from './common/index.js';
import { M14_PUBLIC_PORT_SCOPE, M14Module } from './modules/m14/public-ports/index.js';
import { M19_PUBLIC_PORT_SCOPE, M19Module } from './modules/m19/public-ports/index.js';
import { M20_PUBLIC_PORT_SCOPE, M20Module } from './modules/m20/public-ports/index.js';
import { M23_PUBLIC_PORT_SCOPE, M23Module } from './modules/m23/public-ports/index.js';
import { M24_PUBLIC_PORT_SCOPE, M24Module } from './modules/m24/public-ports/index.js';

/**
 * SL00 Core Kernel Composition Root (`DEC-20261216-STAGE-GATE-SL00`).
 * ONLY SL00 modules (M14, M19, M20, M23, M24) are authorized.
 * Modules communicate exclusively via `@crm/contracts` DI tokens — zero cross-module internal imports.
 */
export const SL00_REGISTERED_MODULE_SCOPES = [
  M14_PUBLIC_PORT_SCOPE,
  M19_PUBLIC_PORT_SCOPE,
  M20_PUBLIC_PORT_SCOPE,
  M23_PUBLIC_PORT_SCOPE,
  M24_PUBLIC_PORT_SCOPE,
] as const;

export interface Sl00AppModuleOptions {
  readonly appDbRunner: ScopedDbTransactionRunner;
  readonly workerDbRunner?: ScopedDbTransactionRunner;
  readonly privacyDbRunner?: ScopedDbTransactionRunner;
  readonly maintenanceDbRunner?: ScopedDbTransactionRunner;
  readonly poolRegistry?: DbPoolRegistry;
  readonly webhookBootstrapResolver?: (
    input: ResolveConnectionScopeByWebhookEndpointInput,
  ) => Promise<ResolveConnectionScopeByWebhookEndpointOutput | null>;
  readonly runtimeConfig?: Sl00RuntimeConfig;
  readonly assetFixtureStore?: Sl00AssetFixtureStore;
  readonly mockOutboundTransport?: MockOutboundTransport;
  readonly drFenceService?: DrFenceService;
}

@Global()
@Module({})
export class Sl00PlatformInfrastructureModule {
  public static forRoot(options: Sl00AppModuleOptions): DynamicModule {
    const runtimeConfig = options.runtimeConfig ?? DEFAULT_SL00_RUNTIME_CONFIG;
    const assetFixtureStore = options.assetFixtureStore ?? new Sl00AssetFixtureStore();
    const drFenceService = options.drFenceService ?? new DrFenceService();
    const workerDbRunner = options.workerDbRunner ?? options.appDbRunner;
    const privacyDbRunner = options.privacyDbRunner ?? options.appDbRunner;
    const maintenanceDbRunner = options.maintenanceDbRunner ?? options.appDbRunner;

    const webhookResolver =
      options.webhookBootstrapResolver ??
      (async (
        input: ResolveConnectionScopeByWebhookEndpointInput,
      ): Promise<ResolveConnectionScopeByWebhookEndpointOutput | null> => {
        if (!options.poolRegistry) {
          return null;
        }
        return callResolveConnectionScopeByWebhookEndpoint(
          options.poolRegistry.getPool('api_pool'),
          input,
          { enforceLocalRole: 'app_runtime_role' },
        );
      });

    return {
      module: Sl00PlatformInfrastructureModule,
      global: true,
      controllers: [DisabledShellsController],
      providers: [
        { provide: DI_TOKENS.SCOPED_DB_RUNNER, useValue: options.appDbRunner },
        { provide: DI_TOKENS.WORKER_DB_RUNNER, useValue: workerDbRunner },
        { provide: DI_TOKENS.PRIVACY_DB_RUNNER, useValue: privacyDbRunner },
        { provide: DI_TOKENS.MAINTENANCE_DB_RUNNER, useValue: maintenanceDbRunner },
        { provide: DI_TOKENS.WEBHOOK_BOOTSTRAP_RESOLVER, useValue: webhookResolver },
        { provide: DI_TOKENS.RUNTIME_CONFIG, useValue: runtimeConfig },
        { provide: DI_TOKENS.ASSET_FIXTURE_STORE, useValue: assetFixtureStore },
        {
          provide: DI_TOKENS.MOCK_OUTBOUND_TRANSPORT,
          useValue:
            options.mockOutboundTransport ?? {
              isMockTransport: true,
              send: async (p: { intentId: string; leaseToken: string }) => ({
                ok: true,
                httpStatus: 200,
                providerMessageId: `mock-msg-${p.intentId}`,
                outcome: 'ACCEPTED' as const,
                errorCodeRedacted: null,
              }),
            },
        },
        { provide: DI_TOKENS.DR_FENCE_SERVICE, useValue: drFenceService },
        { provide: APP_FILTER, useClass: CrmGlobalExceptionFilter },
        { provide: APP_GUARD, useClass: DrFenceGuard },
      ],
      exports: [
        DI_TOKENS.SCOPED_DB_RUNNER,
        DI_TOKENS.WORKER_DB_RUNNER,
        DI_TOKENS.PRIVACY_DB_RUNNER,
        DI_TOKENS.MAINTENANCE_DB_RUNNER,
        DI_TOKENS.WEBHOOK_BOOTSTRAP_RESOLVER,
        DI_TOKENS.RUNTIME_CONFIG,
        DI_TOKENS.ASSET_FIXTURE_STORE,
        DI_TOKENS.MOCK_OUTBOUND_TRANSPORT,
        DI_TOKENS.DR_FENCE_SERVICE,
      ],
    };
  }
}

@Module({})
export class AppModule {
  public static forRoot(options: Sl00AppModuleOptions): DynamicModule {
    return {
      module: AppModule,
      imports: [
        Sl00PlatformInfrastructureModule.forRoot(options),
        M14Module,
        M19Module,
        M20Module,
        M23Module,
        M24Module,
      ],
    };
  }
}
