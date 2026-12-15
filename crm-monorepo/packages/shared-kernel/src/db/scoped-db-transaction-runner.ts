import { AsyncLocalStorage } from 'node:async_hooks';
import {
  BindDbTransactionContextInputSchema,
  type BindDbTransactionContextOutput,
} from '@crm/contracts';
import type { DB } from '@crm/db-migrations';
import {
  CompiledQuery,
  Kysely,
  PostgresAdapter,
  PostgresIntrospector,
  PostgresQueryCompiler,
  type DatabaseConnection,
  type Driver,
  type QueryResult,
} from 'kysely';
import type pg from 'pg';
import type { BoundGucSnapshot, ScopedDbContext } from './types.js';

export class ScopedDbContextValidationError extends Error {
  public readonly details: unknown;

  constructor(message: string, details: unknown) {
    super(message);
    this.name = 'ScopedDbContextValidationError';
    this.details = details;
  }
}

export interface ScopedDbTransactionHandle<TDatabase = DB> {
  readonly db: Kysely<TDatabase>;
  readonly context: ScopedDbContext;
  readonly boundGucs: BoundGucSnapshot;
}

export interface ScopedDbTransactionRunnerOptions {
  /**
   * Optional PostgreSQL role enforced via `SET LOCAL ROLE` inside each transaction
   * (useful for testing runtime roles against an admin connection; production pools
   * connect directly as app_runtime_role / worker_runtime_role / privacy_erasure_system_role).
   */
  enforceLocalRole?:
    | 'app_runtime_role'
    | 'worker_runtime_role'
    | 'privacy_erasure_system_role'
    | 'maintenance_compliance_role';
}

class BoundPoolClientConnection implements DatabaseConnection {
  constructor(private readonly client: pg.PoolClient) {}

  async executeQuery<R>(compiledQuery: CompiledQuery): Promise<QueryResult<R>> {
    const result = await this.client.query(
      compiledQuery.sql,
      compiledQuery.parameters as unknown[],
    );
    const numAffectedRows =
      result.rowCount !== null && result.rowCount !== undefined
        ? BigInt(result.rowCount)
        : undefined;

    return {
      rows: result.rows as R[],
      ...(numAffectedRows !== undefined ? { numAffectedRows } : {}),
    };
  }

  streamQuery<R>(): AsyncIterableIterator<QueryResult<R>> {
    throw new Error('Streaming queries are not enabled on ScopedDbTransactionRunner');
  }
}

class SingleTransactionClientDriver implements Driver {
  private readonly connection: BoundPoolClientConnection;

  constructor(client: pg.PoolClient) {
    this.connection = new BoundPoolClientConnection(client);
  }

  async init(): Promise<void> {}
  async acquireConnection(): Promise<DatabaseConnection> {
    return this.connection;
  }
  async beginTransaction(): Promise<void> {
    throw new Error(
      'Nested BEGIN inside ScopedDbTransactionRunner is managed at the runner boundary',
    );
  }
  async commitTransaction(): Promise<void> {}
  async rollbackTransaction(): Promise<void> {}
  async releaseConnection(): Promise<void> {}
  async destroy(): Promise<void> {}
}

/**
 * Mandatory 6-GUC Transaction Runner (ADR-002, ADR-003, ADR-010 §2, SL00-T02).
 *
 * Guarantees:
 * 1. Fails closed on invalid/missing 6-GUC context before acquiring a DB connection.
 * 2. Binds ALL 6 canonical GUCs with `set_config(..., true)` (`SET LOCAL`) inside `BEGIN`,
 *    making every query 100% PgBouncer transaction-pooling safe with zero cross-request leakage.
 * 3. Rolls back on ANY error and always releases the underlying `pg.PoolClient`.
 */
export class ScopedDbTransactionRunner<TDatabase = DB> {
  private readonly als = new AsyncLocalStorage<ScopedDbTransactionHandle<TDatabase>>();

  constructor(
    private readonly pool: pg.Pool,
    private readonly options: ScopedDbTransactionRunnerOptions = {},
  ) {}

  public getCurrentHandle(): ScopedDbTransactionHandle<TDatabase> | undefined {
    return this.als.getStore();
  }

  public validateAndBuildGucs(ctx: ScopedDbContext): BindDbTransactionContextOutput {
    const parsed = BindDbTransactionContextInputSchema.safeParse({
      tenant_id: ctx.tenantId,
      workspace_id: ctx.workspaceId,
      workspace_type: ctx.workspaceType,
      principal_id: ctx.principalId,
      permission_version: ctx.permissionVersion,
      acting_mode: ctx.actingMode,
      correlation_id: ctx.correlationId,
    });

    if (!parsed.success) {
      throw new ScopedDbContextValidationError(
        'ADR-002 Fail-Closed: Invalid 6-GUC ScopedDbContext',
        parsed.error.flatten(),
      );
    }

    const v = parsed.data;
    return {
      bound_gucs: {
        'app.current_tenant_id': v.tenant_id,
        'app.current_workspace_id': v.workspace_id ?? '',
        'app.current_workspace_type': v.workspace_type,
        'app.current_principal_id': v.principal_id,
        'app.current_permission_version': String(v.permission_version),
        'app.current_acting_mode': v.acting_mode,
      },
      transaction_isolated: true,
    };
  }

  public async run<TResult>(
    ctx: ScopedDbContext,
    fn: (handle: ScopedDbTransactionHandle<TDatabase>) => Promise<TResult>,
  ): Promise<TResult> {
    const validated = this.validateAndBuildGucs(ctx);
    const boundGucs: BoundGucSnapshot = validated.bound_gucs;

    const client = await this.pool.connect();
    let txActive = false;

    try {
      await client.query('BEGIN');
      txActive = true;

      if (this.options.enforceLocalRole) {
        await client.query(`SET LOCAL ROLE ${this.options.enforceLocalRole}`);
      }

      // Single round-trip binding all 6 canonical GUCs with is_local=true (PgBouncer safe)
      await client.query(
        `SELECT
          set_config('app.current_tenant_id', $1, true),
          set_config('app.current_workspace_id', $2, true),
          set_config('app.current_workspace_type', $3, true),
          set_config('app.current_principal_id', $4, true),
          set_config('app.current_permission_version', $5, true),
          set_config('app.current_acting_mode', $6, true)`,
        [
          boundGucs['app.current_tenant_id'],
          boundGucs['app.current_workspace_id'],
          boundGucs['app.current_workspace_type'],
          boundGucs['app.current_principal_id'],
          boundGucs['app.current_permission_version'],
          boundGucs['app.current_acting_mode'],
        ],
      );

      const db = new Kysely<TDatabase>({
        dialect: {
          createAdapter: () => new PostgresAdapter(),
          createDriver: () => new SingleTransactionClientDriver(client),
          createIntrospector: (kysely) => new PostgresIntrospector(kysely),
          createQueryCompiler: () => new PostgresQueryCompiler(),
        },
      });

      const handle: ScopedDbTransactionHandle<TDatabase> = {
        db,
        context: ctx,
        boundGucs,
      };

      const result = await this.als.run(handle, () => fn(handle));
      await client.query('COMMIT');
      txActive = false;
      return result;
    } catch (err) {
      if (txActive) {
        try {
          await client.query('ROLLBACK');
        } catch {
          // Preserve original error if ROLLBACK fails on broken connection
        }
      }
      throw err;
    } finally {
      client.release();
    }
  }
}
