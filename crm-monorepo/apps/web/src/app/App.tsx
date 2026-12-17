import { useCallback, useMemo, useState } from 'react';
import { StatusBadge, type UiErrorPolicyResult } from '@crm/ui';
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { RouterProvider, type RouterHistory } from '@tanstack/react-router';
import {
  createDefaultSl00FixtureApiClient,
  createHttpOpsApiClient,
  createIsolatedShellQueryClient,
  wipeAllSensitiveClientCaches,
  type OpsApiClient,
  type OpsSessionState,
} from '../lib/ops-api-client.js';
import { createSl00AppRouter, Sl00DrStatusContext } from './router.js';

/**
 * Selects live HTTP client when `VITE_API_BASE_URL` (or explicit `apiBaseUrl`) is configured,
 * falling back to the standalone SL00 fixture client only when running without a backend URL.
 */
export function resolveDefaultOpsApiClient(params: {
  readonly apiBaseUrl?: string | undefined;
  readonly session: OpsSessionState;
  readonly onUnauthorized401: (policy: UiErrorPolicyResult) => void;
  readonly onDrFence503?: ((policy: UiErrorPolicyResult) => void) | undefined;
  readonly fetchImpl?: typeof fetch | undefined;
}): OpsApiClient {
  const normalizedBaseUrl = params.apiBaseUrl?.trim().replace(/\/+$/, '') ?? '';
  if (normalizedBaseUrl.length > 0) {
    return createHttpOpsApiClient({
      baseUrl: normalizedBaseUrl,
      session: params.session,
      onUnauthorized401: params.onUnauthorized401,
      ...(params.onDrFence503 ? { onDrFence503: params.onDrFence503 } : {}),
      ...(params.fetchImpl ? { fetchImpl: params.fetchImpl } : {}),
    });
  }
  return createDefaultSl00FixtureApiClient();
}

export const DEFAULT_SL00_OPS_SESSION: OpsSessionState = {
  tenantId: '01950000-0000-7000-8000-000000000001',
  tenantCode: 'SL00-OPS-DEFAULT',
  workspaceId: '01950000-0000-7000-8000-000000000002',
  workspaceType: 'AGENCY',
  principalId: '01950000-0000-7000-8000-000000000010',
  principalType: 'USER',
  operatorLabel: 'Platform Ops (SL00)',
  permissionVersion: 1,
  operatingMode: 'TEAM',
};

export interface Sl00WebAppProps {
  readonly session?: OpsSessionState;
  readonly apiClient?: OpsApiClient;
  readonly queryClient?: QueryClient;
  readonly history?: RouterHistory;
  readonly initialDrLocked?: boolean;
  readonly initialDrRestoreRunId?: string | null;
}

export function Sl00WebApp({
  session = DEFAULT_SL00_OPS_SESSION,
  apiClient,
  queryClient: externalQueryClient,
  history,
  initialDrLocked = false,
  initialDrRestoreRunId = null,
}: Sl00WebAppProps) {
  const queryClient = useMemo(
    () => externalQueryClient ?? createIsolatedShellQueryClient('ops'),
    [externalQueryClient],
  );
  const [signedOutReason, setSignedOutReason] = useState<UiErrorPolicyResult | null>(null);
  const [drLocked, setDrLocked] = useState(initialDrLocked);

  const wrappedApi = useMemo<OpsApiClient>(() => {
    const envApiBaseUrl = (
      import.meta as { env?: Record<string, string | undefined> }
    ).env?.VITE_API_BASE_URL;
    const inner =
      apiClient ??
      resolveDefaultOpsApiClient({
        apiBaseUrl: envApiBaseUrl,
        session,
        onUnauthorized401: (policy) => {
          wipeAllSensitiveClientCaches(queryClient);
          setSignedOutReason(policy);
        },
        onDrFence503: () => {
          setDrLocked(true);
        },
      });
    const wrapCall = <T,>(fn: () => Promise<T>): Promise<T> =>
      fn().catch((err: unknown) => {
        if (err && typeof err === 'object' && 'policy' in err) {
          const policy = (err as { policy: UiErrorPolicyResult }).policy;
          if (policy.forceLogoutAndWipeCache) {
            wipeAllSensitiveClientCaches(queryClient);
            setSignedOutReason(policy);
          }
          if (policy.isDrFenceLock503) {
            setDrLocked(true);
          }
        }
        throw err;
      });

    return {
      getFeatureFlags: () => wrapCall(() => inner.getFeatureFlags()),
      getSystemCalendars: () => wrapCall(() => inner.getSystemCalendars()),
      getPolicyVersions: () => wrapCall(() => inner.getPolicyVersions()),
      updatePolicyVersion: (i) => wrapCall(() => inner.updatePolicyVersion(i)),
      getApprovalRules: () => wrapCall(() => inner.getApprovalRules()),
      getSecurityOverview: () => wrapCall(() => inner.getSecurityOverview()),
      createBreakGlassRequest: (i) => wrapCall(() => inner.createBreakGlassRequest(i)),
      getIntegrationsOverview: () => wrapCall(() => inner.getIntegrationsOverview()),
      triggerDrFenceStep1Lock: (id) => wrapCall(() => inner.triggerDrFenceStep1Lock(id)),
    };
  }, [apiClient, queryClient, session]);

  const handleManualLogout = useCallback(() => {
    wipeAllSensitiveClientCaches(queryClient);
    setSignedOutReason({
      status: 401,
      preserveDraft: false,
      forceLogoutAndWipeCache: true,
      isNonDisclosure404: false,
      isDrFenceLock503: false,
      code: 'AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED',
      message: 'Phiên làm việc đã đăng xuất và toàn bộ bộ nhớ đệm đã được xóa sạch.',
      correlationId: 'manual-logout',
      fieldErrors: [],
    });
  }, [queryClient]);

  // Router instance NEVER depends on drLocked so HTTP 503 updates banner via context without unmounting forms!
  const router = useMemo(
    () =>
      createSl00AppRouter(
        {
          api: wrappedApi,
          session,
          onLogout: handleManualLogout,
        },
        history,
      ),
    [wrappedApi, session, handleManualLogout, history],
  );

  const drContextValue = useMemo(
    () => ({
      drLocked,
      drRestoreRunId: initialDrRestoreRunId,
    }),
    [drLocked, initialDrRestoreRunId],
  );

  if (signedOutReason) {
    return (
      <main
        data-testid="relogin-required-screen"
        className="mx-auto my-16 max-w-md rounded-lg border border-red-800 bg-white p-6 shadow-sm"
      >
        <StatusBadge
          tone="danger"
          icon="lock"
          label={`HTTP 401 — ${signedOutReason.code}`}
          testId="relogin-401-badge"
        />
        <h1 className="mt-3 text-lg font-bold text-slate-950">Yêu cầu đăng nhập lại</h1>
        <p className="mt-2 text-sm text-slate-700">{signedOutReason.message}</p>
        <p className="mt-2 text-xs text-slate-600">
          Toàn bộ TanStack Query cache và dữ liệu nhạy cảm trên trình duyệt đã bị xóa sạch theo
          Global UI Error Contract (401).
        </p>
        <button
          type="button"
          onClick={() => setSignedOutReason(null)}
          className="mt-4 rounded bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
        >
          Đăng nhập lại phiên mới
        </button>
      </main>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Sl00DrStatusContext.Provider value={drContextValue}>
        <RouterProvider router={router} />
      </Sl00DrStatusContext.Provider>
    </QueryClientProvider>
  );
}
