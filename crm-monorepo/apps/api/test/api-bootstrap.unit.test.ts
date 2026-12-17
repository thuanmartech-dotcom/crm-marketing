import { describe, expect, it } from 'vitest';
import { ScopedDbTransactionRunner } from '@crm/shared-kernel';
import { createSl00ApiApp, getSl00ApiBootstrapManifest } from '../src/main.js';
import { DrFenceService, signTrustedGatewayHeaders } from '../src/common/index.js';

describe('SL00 API Bootstrap & Hard-Locked Shell Guards (Unit)', () => {
  it('exposes exactly the 5 authorized SL00 module scopes', () => {
    expect(getSl00ApiBootstrapManifest()).toEqual(['M14', 'M19', 'M20', 'M23', 'M24']);
  });

  it('boots NestJS 11 + Fastify 5 and enforces 404 CAPABILITY_DISABLED, 404 Non-Disclosure, and 503 DR Lock', async () => {
    const dummyPool = {} as never;
    const appDbRunner = new ScopedDbTransactionRunner(dummyPool);
    const drFence = new DrFenceService();

    const app = await createSl00ApiApp({
      appDbRunner,
      drFenceService: drFence,
    });

    try {
      const health = await app.inject({ method: 'GET', url: '/health' });
      expect(health.statusCode).toBe(200);
      expect(health.json()).toEqual({
        status: 'ok',
        slice: 'SL00',
        dr_locked: false,
      });

      for (const blockedUrl of [
        '/app',
        '/app/crm/leads',
        '/portal',
        '/portal/requests',
        '/ext',
        '/ext/approvals/123',
        '/v1/tasks/123',
      ]) {
        const res = await app.inject({ method: 'GET', url: blockedUrl });
        expect(res.statusCode).toBe(404);
        const body = res.json();
        expect(body.code).toBe('CAPABILITY_DISABLED');
        expect(typeof body.correlation_id).toBe('string');
      }

      // PORTAL_CLIENT attempting to access /ops/* -> 404 Non-Disclosure (0 hidden_count)
      const portalRes = await app.inject({
        method: 'GET',
        url: '/ops/platform/feature-flags',
        headers: {
          'x-tenant-id': '01950000-0000-7000-8000-000000000001',
          'x-workspace-id': '01950000-0000-7000-8000-000000000002',
          'x-workspace-type': 'CLIENT',
          'x-principal-id': '01950000-0000-7000-8000-000000000003',
          'x-principal-type': 'PORTAL_CLIENT',
          'x-permission-version': '1',
        },
      });
      expect(portalRes.statusCode).toBe(404);
      expect(portalRes.json().code).toBe('RESOURCE_NOT_FOUND_OR_DENIED');
      expect(portalRes.json().hidden_count).toBeUndefined();

      // DR Fence Step 1 active -> /ops/platform/feature-flags returns 503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE
      drFence.activateStep1Lock({
        restoreRunId: '01950000-0000-7000-8000-000000000099',
        initiatedBy: '01950000-0000-7000-8000-000000000010',
      });

      const drBlocked = await app.inject({
        method: 'GET',
        url: '/ops/platform/feature-flags',
        headers: {
          'x-tenant-id': '01950000-0000-7000-8000-000000000001',
          'x-workspace-id': '01950000-0000-7000-8000-000000000002',
          'x-workspace-type': 'AGENCY',
          'x-principal-id': '01950000-0000-7000-8000-000000000010',
          'x-principal-type': 'USER',
          'x-permission-version': '1',
        },
      });
      expect(drBlocked.statusCode).toBe(503);
      expect(drBlocked.json().code).toBe('MAINTENANCE_COMPLIANCE_LOCK_ACTIVE');

      // /health stays accessible during DR lock
      const healthLocked = await app.inject({ method: 'GET', url: '/health' });
      expect(healthLocked.statusCode).toBe(200);
      expect(healthLocked.json().dr_locked).toBe(true);
    } finally {
      await app.close();
    }
  });

  it('enforces fail-closed trusted gateway HMAC signature in production mode', async () => {
    const dummyPool = {} as never;
    const appDbRunner = new ScopedDbTransactionRunner(dummyPool);
    const drFence = new DrFenceService();
    const app = await createSl00ApiApp({
      appDbRunner,
      drFenceService: drFence,
    });

    const prevNodeEnv = process.env.NODE_ENV;
    const prevSecret = process.env.CRM_TRUSTED_GATEWAY_HMAC_SECRET;
    const prevDevFlag = process.env.CRM_ALLOW_UNVERIFIED_DEV_HEADERS;

    const actorFields = {
      tenantId: '01950000-0000-7000-8000-000000000001',
      workspaceId: '01950000-0000-7000-8000-000000000002',
      workspaceType: 'CLIENT',
      principalId: '01950000-0000-7000-8000-000000000003',
      principalType: 'PORTAL_CLIENT',
      permissionVersion: 1,
      actingMode: 'DIRECT',
    } as const;

    const rawHeaders = {
      'x-tenant-id': actorFields.tenantId,
      'x-workspace-id': actorFields.workspaceId,
      'x-workspace-type': actorFields.workspaceType,
      'x-principal-id': actorFields.principalId,
      'x-principal-type': actorFields.principalType,
      'x-permission-version': String(actorFields.permissionVersion),
      'x-acting-mode': actorFields.actingMode,
    };

    try {
      process.env.NODE_ENV = 'production';
      process.env.CRM_TRUSTED_GATEWAY_HMAC_SECRET = 'sl00-test-gateway-hmac-secret';
      delete process.env.CRM_ALLOW_UNVERIFIED_DEV_HEADERS;

      // 1. Unsigned raw headers MUST be rejected with 401 in production
      const unsigned = await app.inject({
        method: 'GET',
        url: '/ops/platform/feature-flags',
        headers: rawHeaders,
      });
      expect(unsigned.statusCode).toBe(401);
      expect(unsigned.json().code).toBe('AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED');

      // 2. Expired or tampered gateway signature MUST be rejected with 401
      const expiredSig = signTrustedGatewayHeaders(
        actorFields,
        'sl00-test-gateway-hmac-secret',
        Math.floor(Date.now() / 1000) - 600,
      );
      const expiredRes = await app.inject({
        method: 'GET',
        url: '/ops/platform/feature-flags',
        headers: { ...rawHeaders, ...expiredSig },
      });
      expect(expiredRes.statusCode).toBe(401);

      const tamperedSig = signTrustedGatewayHeaders(actorFields, 'wrong-secret');
      const tamperedRes = await app.inject({
        method: 'GET',
        url: '/ops/platform/feature-flags',
        headers: { ...rawHeaders, ...tamperedSig },
      });
      expect(tamperedRes.statusCode).toBe(401);

      // 3. Valid HMAC-signed gateway headers pass auth boundary and hit downstream Shell 3 guard (404 Non-Disclosure)
      const validSig = signTrustedGatewayHeaders(actorFields, 'sl00-test-gateway-hmac-secret');
      const validRes = await app.inject({
        method: 'GET',
        url: '/ops/platform/feature-flags',
        headers: { ...rawHeaders, ...validSig },
      });
      expect(validRes.statusCode).toBe(404);
      expect(validRes.json().code).toBe('RESOURCE_NOT_FOUND_OR_DENIED');
    } finally {
      if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = prevNodeEnv;
      if (prevSecret === undefined) delete process.env.CRM_TRUSTED_GATEWAY_HMAC_SECRET;
      else process.env.CRM_TRUSTED_GATEWAY_HMAC_SECRET = prevSecret;
      if (prevDevFlag === undefined) delete process.env.CRM_ALLOW_UNVERIFIED_DEV_HEADERS;
      else process.env.CRM_ALLOW_UNVERIFIED_DEV_HEADERS = prevDevFlag;
      await app.close();
    }
  });
});
