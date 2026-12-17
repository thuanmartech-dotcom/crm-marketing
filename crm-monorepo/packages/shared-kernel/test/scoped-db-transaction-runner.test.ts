import pg from 'pg';
import { sql } from 'kysely';
import { describe, expect, it } from 'vitest';
import {
  generateUuidV7,
  ScopedDbContextValidationError,
  ScopedDbTransactionRunner,
  WorkerLeaseIdentity,
  type ScopedDbContext,
} from '../src/index.js';

const GM08_TENANT_ID = '00000000-0000-4000-8000-000000000001';
const GM08_ACTOR_ID = '00000000-0000-4000-8000-000000000002';
const GM08_AGENCY_WS_ID = '00000000-0000-4000-8000-000000000020';
const CLIENT_WS_ID = '00000000-0000-4000-8000-000000000021';
const PORTAL_ID = '00000000-0000-4000-8000-000000000022';
const TENANT_B_ID = '00000000-0000-4000-8000-000000000099';
const TENANT_B_ACTOR_ID = '00000000-0000-4000-8000-000000000098';
const TENANT_B_WS_ID = '00000000-0000-4000-8000-000000000097';

describe('@crm/shared-kernel — ScopedDbTransactionRunner (6-GUC) & WorkerLeaseIdentity', () => {
  it('generates valid RFC 9562 UUIDv7 and formats WorkerLeaseIdentity for uuid and varchar(80) columns', () => {
    const id = new WorkerLeaseIdentity('lane1-worker-pod-01');
    expect(id.asUuid()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(id.asVarchar80()).toBe(`lane1-worker-pod-01:${id.asUuid()}`);
    expect(id.asVarchar80().length).toBeLessThanOrEqual(80);

    const t1 = id.mintFencingToken();
    const t2 = id.mintFencingToken();
    expect(t1).not.toBe(t2);
    expect(generateUuidV7()).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('fails closed BEFORE pool checkout on invalid 6-GUC context', async () => {
    let connectCalled = false;
    const fakePool = {
      connect: async () => {
        connectCalled = true;
        throw new Error('Should never reach pool.connect');
      },
    } as unknown as pg.Pool;

    const runner = new ScopedDbTransactionRunner(fakePool);

    await expect(
      runner.run(
        {
          tenantId: 'not-a-uuid',
          workspaceId: GM08_AGENCY_WS_ID,
          workspaceType: 'AGENCY',
          principalId: GM08_ACTOR_ID,
          permissionVersion: 1,
          actingMode: 'DIRECT',
          correlationId: GM08_ACTOR_ID,
        },
        async () => 'never',
      ),
    ).rejects.toBeInstanceOf(ScopedDbContextValidationError);

    expect(connectCalled).toBe(false);
  });

  it('commits on success and rolls back + releases client on error', async () => {
    const calls: string[] = [];
    let releasedCount = 0;

    const fakePool = {
      connect: async () => ({
        query: async (q: string) => {
          calls.push(q.trim().split(/\s+/)[0] ?? '');
          return { rows: [{ ok: true }], rowCount: 1 };
        },
        release: () => {
          releasedCount++;
        },
      }),
    } as unknown as pg.Pool;

    const runner = new ScopedDbTransactionRunner(fakePool);
    const validCtx: ScopedDbContext = {
      tenantId: GM08_TENANT_ID,
      workspaceId: GM08_AGENCY_WS_ID,
      workspaceType: 'AGENCY',
      principalId: GM08_ACTOR_ID,
      permissionVersion: 7,
      actingMode: 'DIRECT',
      correlationId: GM08_ACTOR_ID,
    };

    const res = await runner.run(validCtx, async (handle) => {
      expect(runner.getCurrentHandle()?.boundGucs['app.current_permission_version']).toBe('7');
      expect(handle.boundGucs['app.current_tenant_id']).toBe(GM08_TENANT_ID);
      return 'committed';
    });
    expect(res).toBe('committed');
    expect(calls).toEqual(['BEGIN', 'SELECT', 'COMMIT']);
    expect(releasedCount).toBe(1);

    calls.length = 0;
    await expect(
      runner.run(validCtx, async () => {
        throw new Error('Simulated domain failure');
      }),
    ).rejects.toThrow('Simulated domain failure');

    expect(calls).toEqual(['BEGIN', 'SELECT', 'ROLLBACK']);
    expect(releasedCount).toBe(2);
  });

  const pgAdminUrl = process.env.PG_TEST_ADMIN_URL;
  it.skipIf(!pgAdminUrl)(
    'SL00-T02 REAL PG 16: 40 interleaved concurrent transactions + rollbacks on pg.Pool(max=4) have ZERO 6-GUC leakage',
    async () => {
      const pool = new pg.Pool({
        connectionString: pgAdminUrl,
        max: 4,
      });

      try {
        const runner = new ScopedDbTransactionRunner(pool, {
          enforceLocalRole: 'app_runtime_role',
        });

        const contexts: Array<{
          label: string;
          ctx: ScopedDbContext;
          shouldFail: boolean;
          expectedFeatureFlagsVisible: boolean;
        }> = Array.from({ length: 40 }, (_, i) => {
          const mod = i % 4;
          if (mod === 0) {
            return {
              label: `tenantA-agency-${i}`,
              ctx: {
                tenantId: GM08_TENANT_ID,
                workspaceId: GM08_AGENCY_WS_ID,
                workspaceType: 'AGENCY',
                principalId: GM08_ACTOR_ID,
                permissionVersion: i + 1,
                actingMode: 'DIRECT',
                correlationId: generateUuidV7(),
              },
              shouldFail: false,
              expectedFeatureFlagsVisible: true,
            };
          }
          if (mod === 1) {
            return {
              label: `tenantA-client-${i}`,
              ctx: {
                tenantId: GM08_TENANT_ID,
                workspaceId: CLIENT_WS_ID,
                workspaceType: 'CLIENT',
                principalId: PORTAL_ID,
                permissionVersion: i + 1,
                actingMode: 'DIRECT',
                correlationId: generateUuidV7(),
              },
              shouldFail: false,
              expectedFeatureFlagsVisible: false,
            };
          }
          if (mod === 2) {
            return {
              label: `tenantB-agency-${i}`,
              ctx: {
                tenantId: TENANT_B_ID,
                workspaceId: TENANT_B_WS_ID,
                workspaceType: 'AGENCY',
                principalId: TENANT_B_ACTOR_ID,
                permissionVersion: i + 1,
                actingMode: 'SYSTEM_WORKER',
                correlationId: generateUuidV7(),
              },
              shouldFail: false,
              expectedFeatureFlagsVisible: false,
            };
          }
          return {
            label: `tenantA-rollback-${i}`,
            ctx: {
              tenantId: GM08_TENANT_ID,
              workspaceId: GM08_AGENCY_WS_ID,
              workspaceType: 'AGENCY',
              principalId: GM08_ACTOR_ID,
              permissionVersion: i + 1,
              actingMode: 'BREAK_GLASS',
              correlationId: generateUuidV7(),
            },
            shouldFail: true,
            expectedFeatureFlagsVisible: true,
          };
        });

        await Promise.all(
          contexts.map(async (item) => {
            if (item.shouldFail) {
              await expect(
                runner.run(item.ctx, async ({ db }) => {
                  const res = await sql<{ mode: string }>`
                    SELECT public.app_current_acting_mode() AS mode
                  `.execute(db);
                  expect(res.rows[0]?.mode).toBe('BREAK_GLASS');
                  throw new Error(`Intentional rollback ${item.label}`);
                }),
              ).rejects.toThrow(`Intentional rollback ${item.label}`);
              return;
            }

            await runner.run(item.ctx, async ({ db }) => {
              const gucRes = await sql<{
                tid: string | null;
                wid: string | null;
                wtype: string | null;
                pid: string | null;
                pver: string | null;
                mode: string | null;
                ff_cnt: string;
              }>`
                SELECT
                  public.app_current_tenant_id()::text AS tid,
                  public.app_current_workspace_id()::text AS wid,
                  public.app_current_workspace_type() AS wtype,
                  public.app_current_principal_id()::text AS pid,
                  public.app_current_permission_version()::text AS pver,
                  public.app_current_acting_mode() AS mode,
                  (SELECT count(*)::text FROM public.feature_flag_configs) AS ff_cnt
              `.execute(db);

              const row = gucRes.rows[0];
              expect(row?.tid, item.label).toBe(item.ctx.tenantId);
              expect(row?.wid, item.label).toBe(item.ctx.workspaceId);
              expect(row?.wtype, item.label).toBe(item.ctx.workspaceType);
              expect(row?.pid, item.label).toBe(item.ctx.principalId);
              expect(row?.pver, item.label).toBe(String(item.ctx.permissionVersion));
              expect(row?.mode, item.label).toBe(item.ctx.actingMode);

              if (item.expectedFeatureFlagsVisible) {
                expect(Number(row?.ff_cnt), item.label).toBeGreaterThan(60);
              } else {
                expect(Number(row?.ff_cnt), item.label).toBe(0);
              }
            });
          }),
        );

        // After all 40 transactions complete, verify raw pool connections have ZERO leftover GUCs!
        const checkClient = await pool.connect();
        try {
          const leftover = await checkClient.query<{ tid: string | null }>(
            `SELECT nullif(current_setting('app.current_tenant_id', true), '') AS tid`,
          );
          expect(leftover.rows[0]?.tid).toBeNull();
        } finally {
          checkClient.release();
        }
      } finally {
        await pool.end();
      }
    },
    30_000,
  );
});
