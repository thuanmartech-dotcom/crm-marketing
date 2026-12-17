import { runSl00Migrations } from '@crm/db-migrations';
import { computeSha256Hex } from '@crm/policy';
import {
  createManagedPgPool,
  DbPoolRegistry,
  generateUuidV7,
  ScopedDbTransactionRunner,
  type ScopedDbContext,
} from '@crm/shared-kernel';
import { sql } from 'kysely';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { InMemoryConsumerDedupStore, Sl00WorkerRuntime } from '../src/main.js';

const PG_ADMIN_URL = process.env.PG_TEST_ADMIN_URL;
const TENANT_A = '00000000-0000-4000-8000-000000000001'; // 0006 GM-08 seeded tenant
const ADMIN_A = '00000000-0000-4000-8000-000000000040'; // Human actor (0002 is SERVICE_PRINCIPAL)
const WS_A = '00000000-0000-4000-8000-000000000020'; // 0006 GM-08 seeded workspace
const BG_USER = '00000000-0000-4000-8000-000000000061';

function mkCtx(workspaceId: string | null = WS_A): ScopedDbContext {
  return {
    tenantId: TENANT_A,
    workspaceId,
    workspaceType: workspaceId ? 'AGENCY' : 'SYSTEM',
    principalId: ADMIN_A,
    permissionVersion: 1,
    actingMode: 'SYSTEM_WORKER',
    correlationId: generateUuidV7(),
  };
}

describe.runIf(Boolean(PG_ADMIN_URL))(
  'SL00 Worker 3-Lane Runtime, Outbox Crash Dedup (SL00-T12), Break-Glass Expiry, Backpressure & Direct LISTEN/NOTIFY on REAL PostgreSQL 16',
  () => {
    let poolRegistry: DbPoolRegistry;
    let adminPool: ReturnType<typeof createManagedPgPool>;
    let adminRunner: ScopedDbTransactionRunner;
    let runtime: Sl00WorkerRuntime;
    const sharedDedup = new InMemoryConsumerDedupStore();

    beforeAll(async () => {
      await runSl00Migrations({ adminConnectionString: PG_ADMIN_URL! });

      poolRegistry = new DbPoolRegistry({
        api_pool: { connectionString: PG_ADMIN_URL!, max: 4 },
        worker_lane1_pool: { connectionString: PG_ADMIN_URL!, max: 4 },
        worker_lane2_pool: { connectionString: PG_ADMIN_URL!, max: 4 },
        worker_lane3_pool: { connectionString: PG_ADMIN_URL!, max: 4 },
        privacy_erasure_pool: { connectionString: PG_ADMIN_URL!, max: 2 },
        directListenNotifyConnectionString: PG_ADMIN_URL!,
      });

      adminPool = createManagedPgPool({
        connectionString: PG_ADMIN_URL!,
        max: 2,
        applicationName: 'sl00_worker_test_seeder',
      });
      adminRunner = new ScopedDbTransactionRunner(adminPool);
      runtime = new Sl00WorkerRuntime({
        poolRegistry,
        workerName: 'sl00-worker-test-1',
        dedupStore: sharedDedup,
      });

      await adminRunner.run(mkCtx(null), async ({ db }) => {
        // Tenant, Legal Entity, Workspace & 3 Queue Lane Configs are already seeded by 0006 GM-08!
        for (const uid of [ADMIN_A, BG_USER]) {
          await db
            .insertInto('principals')
            .values({
              id: uid,
              tenant_id: TENANT_A,
              principal_type: 'USER',
              display_label_redacted: `User ${uid}`,
              status: 'ACTIVE',
              created_by: ADMIN_A,
              updated_by: ADMIN_A,
            })
            .onConflict((oc) => oc.column('id').doNothing())
            .execute();

          await db
            .insertInto('users')
            .values({
              id: uid,
              tenant_id: TENANT_A,
              principal_type: 'USER',
              auth_subject: `sub-${uid}`,
              display_name: `User ${uid}`,
              email: `${uid}@worker.local`,
              status: 'ACTIVE',
              created_by: ADMIN_A,
              updated_by: ADMIN_A,
            })
            .onConflict((oc) => oc.column('id').doNothing())
            .execute();
        }
      });
    }, 120_000);

    afterAll(async () => {
      if (runtime) await runtime.stop();
      if (poolRegistry) await poolRegistry.closeAll();
      if (adminPool) await adminPool.end();
    });

    it('SL00-T12: Outbox worker crash after handler before ACK -> lease expires -> second worker reclaims with ZERO duplicate side effects', async () => {
      let sideEffectExecutions = 0;
      const eventType = 'SL00.TestCrashDedupEvent';
      runtime.outboxDispatcher.registerHandler(eventType, async () => {
        sideEffectExecutions++;
      });

      const idempKey = `crash-dedup-${generateUuidV7()}`;
      const eventId = await runtime.lane2Runner.run(mkCtx(WS_A), async ({ db }) => {
        const row = await db
          .insertInto('internal_outbox_events')
          .values({
            tenant_id: TENANT_A,
            workspace_id: WS_A,
            lane: 'STANDARD_INTERACTIVE',
            aggregate_type: 'TEST_AGG',
            aggregate_id: generateUuidV7(),
            event_type: eventType,
            schema_version: '1.0',
            payload_json: JSON.stringify({ step: 1 }),
            status: 'PENDING',
            idempotency_key: idempKey,
            correlation_id: generateUuidV7(),
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .returning(['id'])
          .executeTakeFirstOrThrow();
        return row.id;
      });

      // Worker 1 executes side effect, then CRASHES before ACK (`PUBLISHED`)!
      await expect(
        runtime.outboxDispatcher.dispatchBatch({
          tenantId: TENANT_A,
          workspaceId: WS_A,
          actorId: ADMIN_A,
          lane: 'LANE_2_STANDARD_INTERACTIVE',
          leaseTtlSeconds: 1,
          afterHandlerBeforeAck: async () => {
            throw new Error('SIMULATED_WORKER_CRASH_BEFORE_ACK');
          },
        }),
      ).rejects.toThrow('SIMULATED_WORKER_CRASH_BEFORE_ACK');

      expect(sideEffectExecutions).toBe(1);

      // Force lease expiry so Worker 2 reclaims the IN_FLIGHT (`LEASED`) row
      await runtime.lane2Runner.run(mkCtx(WS_A), async ({ db }) => {
        await db
          .updateTable('internal_outbox_events')
          .set({ lease_expires_at: new Date(Date.now() - 5_000) })
          .where('id', '=', eventId)
          .execute();
      });

      const recoveryRuntime = new Sl00WorkerRuntime({
        poolRegistry,
        workerName: 'sl00-worker-recovery-2',
        dedupStore: sharedDedup,
      });
      recoveryRuntime.outboxDispatcher.registerHandler(eventType, async () => {
        sideEffectExecutions++;
      });

      const recovered = await recoveryRuntime.outboxDispatcher.dispatchBatch({
        tenantId: TENANT_A,
        workspaceId: WS_A,
        actorId: ADMIN_A,
        lane: 'LANE_2_STANDARD_INTERACTIVE',
      });

      expect(recovered.claimedCount).toBe(1);
      expect(recovered.deduplicatedCount).toBe(1);
      expect(recovered.publishedCount).toBe(1);
      // CRITICAL SL00-T12 ASSERTION: ZERO duplicate side effects!
      expect(sideEffectExecutions).toBe(1);
    });

    it('SL00-T07 Worker: BreakGlassExpiryWorker automatically expires elapsed grants, bumps permission_version, writes SRL & revokes break-glass sessions', async () => {
      const bgReqId = generateUuidV7();
      await adminRunner.run(mkCtx(WS_A), async ({ db }) => {
        await db
          .insertInto('break_glass_requests')
          .values({
            id: bgReqId,
            tenant_id: TENANT_A,
            workspace_id: null,
            target_workspace_id: WS_A,
            target_workspace_ids: [WS_A],
            user_id: BG_USER,
            incident_ticket_id: 'INC-2026-WORKER-EXP',
            scope_resource_types: JSON.stringify(['LEAD']),
            allowed_actions: JSON.stringify(['READ']),
            operating_mode: 'TEAM',
            ttl_minutes: 60,
            requested_by: BG_USER,
            approved_by: ADMIN_A,
            reason: 'Worker expiry test',
            status: 'APPROVED',
            ttl_expires_at: new Date(Date.now() - 10_000),
            idempotency_key: generateUuidV7(),
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .execute();

        await db
          .insertInto('break_glass_grants')
          .values({
            tenant_id: TENANT_A,
            workspace_id: WS_A,
            approval_request_id: generateUuidV7(),
            break_glass_request_id: bgReqId,
            user_id: BG_USER,
            incident_ticket_id: 'INC-2026-WORKER-EXP',
            scope_resource_types: JSON.stringify(['LEAD']),
            allowed_actions: JSON.stringify(['READ']),
            operating_mode: 'TEAM',
            approved_by: ADMIN_A,
            granted_at: new Date(Date.now() - 120_000),
            ttl_expires_at: new Date(Date.now() - 10_000),
            reason: 'Expired grant',
            status: 'ACTIVE',
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .execute();

        await db
          .insertInto('user_sessions')
          .values({
            tenant_id: TENANT_A,
            user_id: BG_USER,
            session_token_hash: computeSha256Hex(`bg-sess-${bgReqId}`),
            is_break_glass_session: true,
            break_glass_request_id: bgReqId,
            status: 'ACTIVE',
            expires_at: new Date(Date.now() + 3_600_000),
            created_by: ADMIN_A,
            updated_by: ADMIN_A,
          })
          .execute();
      });

      const expired = await runtime.breakGlassExpiryWorker.expireElapsedGrants({
        tenantId: TENANT_A,
        workspaceId: WS_A,
        actorId: ADMIN_A,
      });
      expect(expired.expiredGrantIds).toHaveLength(1);
      expect(expired.revokedSessionsCount).toBe(1);
      expect(expired.bumpedUserIds).toEqual([BG_USER]);
    });

    it('ADR-010 §2 & §4: Direct TCP LISTEN/NOTIFY bypass receives live PG NOTIFY + Backpressure monitor throttles LANE_3 to 25%', async () => {
      const received: Array<{ channel: string; payload: string | undefined }> = [];
      await runtime.startMonitors({
        tenantId: TENANT_A,
        actorId: ADMIN_A,
        onNotifyChannel: (channel, payload) => {
          received.push({ channel, payload });
        },
      });

      await runtime.lane1Runner.run(mkCtx(null), async ({ db }) => {
        await sql`SELECT pg_notify('crm_queue_lane_realtime_critical', 'sl00-ping')`.execute(db);
      });

      // Wait briefly for TCP notification delivery
      await new Promise((r) => setTimeout(r, 150));
      expect(received.some((m) => m.channel === 'crm_queue_lane_realtime_critical' && m.payload === 'sl00-ping')).toBe(
        true,
      );

      const bp = await runtime.evaluateBackpressureOnce({
        tenantId: TENANT_A,
        actorId: ADMIN_A,
        overrideLane1AgeMs: 900,
      });
      expect(bp.throttled).toBe(true);
      expect(bp.lane3ThrottleRatio).toBe(0.25);
    });
  },
);
