import type { ErrorEnvelope } from '@crm/contracts/common';
import { classifyGlobalUiError, type UiErrorPolicyResult } from '@crm/ui';
import { QueryClient } from '@tanstack/react-query';

export type ShellCacheNamespace = 'ops' | 'app' | 'portal' | 'ext';

/**
 * Isolated TanStack Query cache per shell (`UX-IA-DESIGN-SYSTEM.md §2.1`).
 * Never shares a QueryClient across Shell 1 (`/app`), Shell 2 (`/portal`), Shell 3 (`/ops`), or Shell 4 (`/ext`).
 */
export function createIsolatedShellQueryClient(shell: ShellCacheNamespace): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: shell === 'ops' ? 5_000 : 0,
        gcTime: 60_000,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

export interface OpsSessionState {
  readonly tenantId: string;
  readonly tenantCode: string;
  readonly workspaceId: string;
  readonly workspaceType: 'AGENCY' | 'CLIENT' | 'SYSTEM';
  readonly principalId: string;
  readonly principalType: 'USER' | 'PORTAL_CLIENT' | 'SERVICE_PRINCIPAL';
  readonly operatorLabel: string;
  readonly permissionVersion: number;
  readonly operatingMode: 'SOLO_PILOT' | 'TEAM';
}

export interface OpsFeatureFlagItem {
  readonly id: string;
  readonly flag_key: string;
  readonly state: 'OFF' | 'INTERNAL_ONLY' | 'CANARY_TENANTS' | 'ON_ALL';
  readonly release_profile: string;
  readonly dependencies: readonly string[];
  readonly row_version: number;
}

export interface OpsSystemCalendarItem {
  readonly id: string;
  readonly calendar_code: string;
  readonly name: string;
  readonly timezone: string;
  readonly status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  readonly row_version: number;
}

export interface OpsPolicyVersionItem {
  readonly id: string;
  readonly policy_code: string;
  readonly domain_module: string;
  readonly status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  readonly version_no: number;
  readonly row_version: number;
  readonly config_payload: Record<string, unknown>;
}

export interface OpsApprovalRuleItem {
  readonly id: string;
  readonly domain_module: string;
  readonly action_type: string;
  readonly sla_hours: number;
  readonly status: string;
  readonly version_no: number;
}

export interface OpsSecurityOverview {
  readonly breakGlassRequests: readonly {
    readonly id: string;
    readonly incident_ticket_id: string;
    readonly ttl_minutes: number;
    readonly status: string;
    readonly hr_payroll_explicitly_approved: boolean;
  }[];
  readonly auditLogs: readonly {
    readonly id: string;
    readonly action: string;
    readonly target_type: string;
    readonly occurred_at: string;
  }[];
  readonly anomalyAlerts: readonly {
    readonly id: string;
    readonly alert_code: string;
    readonly severity: string;
    readonly status: string;
  }[];
  readonly privacyRequests: readonly {
    readonly id: string;
    readonly request_code: string;
    readonly request_type: string;
    readonly status: string;
  }[];
  readonly legalHolds: readonly {
    readonly id: string;
    readonly hold_code: string;
    readonly status: string;
  }[];
  readonly suppressions: readonly {
    readonly id: string;
    readonly channel: string;
    readonly reason_code: string;
    readonly status: string;
  }[];
}

export interface OpsIntegrationsOverview {
  readonly queueLanes: readonly {
    readonly lane_code: string;
    readonly max_concurrency: number;
    readonly throttle_ratio: number;
    readonly circuit_breaker_state: string;
    readonly backpressure_lag_threshold_ms: number;
  }[];
  readonly outboxPendingCount: number;
  readonly dlqOpenCount: number;
  readonly drFence: {
    readonly locked: boolean;
    readonly restoreRunId: string | null;
    readonly step2SecurityReconciled: boolean;
    readonly step3ComplianceGatePassed: boolean;
    readonly step3PendingReapplyCount: number | null;
    readonly step4ConditionalReplayed: boolean;
    readonly step5BackupDrillLogId: string | null;
  };
  readonly backupDrillLogs: readonly {
    readonly id: string;
    readonly restore_run_id: string;
    readonly m20_gate_status: string;
    readonly smoke_test_passed: boolean;
    readonly occurred_at: string;
  }[];
}

export class OpsApiError extends Error {
  public readonly policy: UiErrorPolicyResult;

  constructor(policy: UiErrorPolicyResult) {
    super(policy.message);
    this.name = 'OpsApiError';
    this.policy = policy;
  }
}

export interface OpsApiClient {
  getFeatureFlags(): Promise<readonly OpsFeatureFlagItem[]>;
  getSystemCalendars(): Promise<readonly OpsSystemCalendarItem[]>;
  getPolicyVersions(): Promise<readonly OpsPolicyVersionItem[]>;
  updatePolicyVersion(input: {
    policyVersionId: string;
    configPayload: Record<string, unknown>;
    expectedVersion: number;
    reason: string;
  }): Promise<OpsPolicyVersionItem>;
  getApprovalRules(): Promise<readonly OpsApprovalRuleItem[]>;
  getSecurityOverview(): Promise<OpsSecurityOverview>;
  createBreakGlassRequest(input: {
    incidentTicketId: string;
    ttlMinutes: number;
    reason: string;
    includePayroll: boolean;
  }): Promise<{ id: string; status: string }>;
  getIntegrationsOverview(): Promise<OpsIntegrationsOverview>;
  triggerDrFenceStep1Lock(restoreRunId: string): Promise<void>;
}

/**
 * Wipes 100% of sensitive client caches (TanStack Query + session/local storage sensitive keys)
 * whenever HTTP 401 (`AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED` / `BLOCK_DR_ROLLBACK_401`) occurs.
 */
export function wipeAllSensitiveClientCaches(queryClient: QueryClient): void {
  queryClient.clear();
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage.clear();
      for (const key of Object.keys(window.localStorage)) {
        if (key.startsWith('crm:') || key.startsWith('ops:')) {
          window.localStorage.removeItem(key);
        }
      }
    }
  } catch {
    // storage may be unavailable in restricted sandboxes
  }
}

export function createHttpOpsApiClient(params: {
  baseUrl: string;
  session: OpsSessionState;
  onUnauthorized401: (policy: UiErrorPolicyResult) => void;
  onDrFence503?: (policy: UiErrorPolicyResult) => void;
  fetchImpl?: typeof fetch;
}): OpsApiClient {
  const fetcher = params.fetchImpl ?? globalThis.fetch;

  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetcher(`${params.baseUrl}${path}`, {
      ...init,
      headers: {
        'content-type': 'application/json',
        'x-tenant-id': params.session.tenantId,
        'x-workspace-id': params.session.workspaceId,
        'x-workspace-type': params.session.workspaceType,
        'x-principal-id': params.session.principalId,
        'x-principal-type': params.session.principalType,
        'x-permission-version': String(params.session.permissionVersion),
        ...(init?.headers ?? {}),
      },
    });

    if (!res.ok) {
      let envelope: ErrorEnvelope;
      try {
        envelope = (await res.json()) as ErrorEnvelope;
      } catch {
        envelope = {
          code: res.status === 401 ? 'AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED' : 'INTERNAL_ERROR',
          message: `HTTP ${res.status}`,
          field_errors: [],
          correlation_id: '00000000-0000-0000-0000-000000000000',
        };
      }
      const policy = classifyGlobalUiError(res.status, envelope);
      if (policy.forceLogoutAndWipeCache) {
        params.onUnauthorized401(policy);
      }
      if (policy.isDrFenceLock503) {
        params.onDrFence503?.(policy);
      }
      throw new OpsApiError(policy);
    }

    return (await res.json()) as T;
  }

  return {
    getFeatureFlags: () => request<readonly OpsFeatureFlagItem[]>('/ops/platform/feature-flags'),
    getSystemCalendars: () => request<readonly OpsSystemCalendarItem[]>('/ops/platform/calendars'),
    getPolicyVersions: () => request<readonly OpsPolicyVersionItem[]>('/ops/config/policies'),
    updatePolicyVersion: (input) =>
      request<OpsPolicyVersionItem>(`/ops/config/policies/${input.policyVersionId}`, {
        method: 'POST',
        body: JSON.stringify({
          config_payload: input.configPayload,
          expected_version: input.expectedVersion,
          reason: input.reason,
        }),
      }),
    getApprovalRules: () => request<readonly OpsApprovalRuleItem[]>('/ops/config/approval-rules'),
    getSecurityOverview: () => request<OpsSecurityOverview>('/ops/security/overview'),
    createBreakGlassRequest: (input) =>
      request<{ id: string; status: string }>('/ops/security/break-glass', {
        method: 'POST',
        body: JSON.stringify({
          incident_ticket_id: input.incidentTicketId,
          ttl_minutes: input.ttlMinutes,
          reason: input.reason,
          hr_payroll_explicitly_approved: input.includePayroll,
        }),
      }),
    getIntegrationsOverview: () =>
      request<OpsIntegrationsOverview>('/ops/integrations/overview'),
    triggerDrFenceStep1Lock: async (restoreRunId) => {
      await request('/ops/integrations/dr-fence/step1-lock', {
        method: 'POST',
        body: JSON.stringify({ restore_run_id: restoreRunId }),
      });
    },
  };
}

/**
 * Default SL00 local fixture client used when the web app boots standalone in Vite dev mode
 * without a live backend API URL configured; reflects exact SL00 invariants (all SL01–SL11
 * flags OFF, Policy_Versions & System_Calendars DRAFT Fail-Closed).
 */
export function createDefaultSl00FixtureApiClient(): OpsApiClient {
  const policies: OpsPolicyVersionItem[] = [
    {
      id: '01950000-0000-7000-8000-000000000101',
      policy_code: 'M20_LEGAL_DEADLINE_VN',
      domain_module: 'M20',
      status: 'DRAFT',
      version_no: 1,
      row_version: 1,
      config_payload: { note: 'Chưa phê duyệt chính sách pháp lý — Fail-Closed (GAP-17)' },
    },
    {
      id: '01950000-0000-7000-8000-000000000102',
      policy_code: 'M14_SESSION_IDLE_TIMEOUT',
      domain_module: 'M14',
      status: 'DRAFT',
      version_no: 1,
      row_version: 1,
      config_payload: { note: 'Chờ chốt GAP-M14-02 — Fail-Closed' },
    },
  ];

  return {
    getFeatureFlags: async () => [
      {
        id: '01950000-0000-7000-8000-000000000201',
        flag_key: 'ENABLE_SL01_M16_TASKS',
        state: 'OFF',
        release_profile: 'CORE_MVP',
        dependencies: [],
        row_version: 1,
      },
      {
        id: '01950000-0000-7000-8000-000000000202',
        flag_key: 'ENABLE_M21_API_READ_P1',
        state: 'OFF',
        release_profile: 'PHASE_2_FULL',
        dependencies: ['ENABLE_SL01_M16_TASKS', 'ENABLE_SL02_CRM_CORE'],
        row_version: 1,
      },
      {
        id: '01950000-0000-7000-8000-000000000203',
        flag_key: 'ENABLE_M22_HRM_FULL',
        state: 'OFF',
        release_profile: 'PHASE_2_FULL',
        dependencies: ['ENABLE_SL01_M16_TASKS'],
        row_version: 1,
      },
    ],
    getSystemCalendars: async () => [
      {
        id: '01950000-0000-7000-8000-000000000301',
        calendar_code: 'VN_DEFAULT_BUSINESS_CALENDAR',
        name: 'Lịch làm việc chuẩn Việt Nam (Chưa cấu hình — GAP-16)',
        timezone: 'Asia/Ho_Chi_Minh',
        status: 'DRAFT',
        row_version: 1,
      },
    ],
    getPolicyVersions: async () => policies,
    updatePolicyVersion: async (input) => {
      const idx = policies.findIndex((p) => p.id === input.policyVersionId);
      const existing = policies[idx];
      if (!existing) {
        throw new OpsApiError(
          classifyGlobalUiError(404, {
            code: 'RESOURCE_NOT_FOUND_OR_DENIED',
            message: 'Policy not found',
            field_errors: [],
            correlation_id: '01950000-0000-7000-8000-000000000999',
          }),
        );
      }
      const updated: OpsPolicyVersionItem = {
        ...existing,
        config_payload: input.configPayload,
        row_version: existing.row_version + 1,
      };
      policies[idx] = updated;
      return updated;
    },
    getApprovalRules: async () => [
      {
        id: '01950000-0000-7000-8000-000000000401',
        domain_module: 'M23',
        action_type: 'BREAK_GLASS_GRANT',
        sla_hours: 1,
        status: 'ACTIVE',
        version_no: 1,
      },
    ],
    getSecurityOverview: async () => ({
      breakGlassRequests: [],
      auditLogs: [
        {
          id: '01950000-0000-7000-8000-000000000501',
          action: 'SL00_KERNEL_BOOT',
          target_type: 'SYSTEM',
          occurred_at: '2026-12-16T00:00:00.000Z',
        },
      ],
      anomalyAlerts: [],
      privacyRequests: [],
      legalHolds: [],
      suppressions: [],
    }),
    createBreakGlassRequest: async () => ({
      id: '01950000-0000-7000-8000-000000000601',
      status: 'PENDING_APPROVAL',
    }),
    getIntegrationsOverview: async () => ({
      queueLanes: [
        {
          lane_code: 'LANE_1_REALTIME_CRITICAL',
          max_concurrency: 10,
          throttle_ratio: 1,
          circuit_breaker_state: 'CLOSED',
          backpressure_lag_threshold_ms: 500,
        },
        {
          lane_code: 'LANE_2_STANDARD_INTERACTIVE',
          max_concurrency: 8,
          throttle_ratio: 1,
          circuit_breaker_state: 'CLOSED',
          backpressure_lag_threshold_ms: 500,
        },
        {
          lane_code: 'LANE_3_HEAVY_BATCH_BACKFILL',
          max_concurrency: 6,
          throttle_ratio: 1,
          circuit_breaker_state: 'CLOSED',
          backpressure_lag_threshold_ms: 500,
        },
      ],
      outboxPendingCount: 0,
      dlqOpenCount: 0,
      drFence: {
        locked: false,
        restoreRunId: null,
        step2SecurityReconciled: false,
        step3ComplianceGatePassed: false,
        step3PendingReapplyCount: null,
        step4ConditionalReplayed: false,
        step5BackupDrillLogId: null,
      },
      backupDrillLogs: [],
    }),
    triggerDrFenceStep1Lock: async () => {},
  };
}
