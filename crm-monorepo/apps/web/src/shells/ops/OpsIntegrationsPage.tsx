import { StatusBadge, UiErrorBanner } from '@crm/ui';
import { useQuery } from '@tanstack/react-query';
import { OpsApiError, type OpsApiClient, type OpsSessionState } from '../../lib/ops-api-client.js';

export interface OpsIntegrationsPageProps {
  readonly api: OpsApiClient;
  readonly session: OpsSessionState;
}

export function OpsIntegrationsPage({ api, session }: OpsIntegrationsPageProps) {
  const overviewQuery = useQuery({
    queryKey: ['ops', 'integrations', 'overview', session.tenantId],
    queryFn: () => api.getIntegrationsOverview(),
  });

  const errorPolicy =
    overviewQuery.error instanceof OpsApiError ? overviewQuery.error.policy : null;
  const data = overviewQuery.data;

  return (
    <div className="space-y-6" data-testid="ops-integrations-page">
      <header>
        <h1 className="text-lg font-bold text-slate-950">
          Hàng đợi 3 làn (M24-F07), Internal Outbox/DLQ &amp; DR Startup Fence (ADR-007)
        </h1>
        <p className="text-xs text-slate-700">
          Giám sát cô lập 3 làn PG Queue + Backpressure tự động 25%, trạng thái Outbox/DLQ và bảng
          điều khiển 5 bước DR Startup Fence kèm Backup_Drill_Logs.
        </p>
      </header>

      {errorPolicy && <UiErrorBanner error={errorPolicy} />}

      <section
        aria-labelledby="ops-lanes-heading"
        className="rounded-md border border-slate-300 bg-white p-4"
      >
        <h2 id="ops-lanes-heading" className="text-sm font-bold text-slate-900">
          3 Làn Queue Cô Lập (ADR-010 §4)
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-100 text-slate-800">
                <th className="px-3 py-2 font-semibold">Lane Code</th>
                <th className="px-3 py-2 font-semibold">Max Concurrency</th>
                <th className="px-3 py-2 font-semibold">Throttle Ratio</th>
                <th className="px-3 py-2 font-semibold">Circuit Breaker</th>
              </tr>
            </thead>
            <tbody>
              {(data?.queueLanes ?? []).map((lane) => {
                const isThrottled = lane.throttle_ratio < 1;
                return (
                  <tr key={lane.lane_code} className="border-b border-slate-200">
                    <td className="px-3 py-2 font-mono font-semibold">{lane.lane_code}</td>
                    <td className="px-3 py-2 font-mono">{lane.max_concurrency}</td>
                    <td className="px-3 py-2">
                      <StatusBadge
                        tone={isThrottled ? 'warning' : 'success'}
                        icon={isThrottled ? 'alert-triangle' : 'check'}
                        label={`${Math.round(lane.throttle_ratio * 100)}%`}
                      />
                    </td>
                    <td className="px-3 py-2 font-mono">{lane.circuit_breaker_state}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section
          aria-labelledby="ops-outbox-heading"
          className="rounded-md border border-slate-300 bg-white p-4"
        >
          <h2 id="ops-outbox-heading" className="text-sm font-bold text-slate-900">
            Internal_Outbox_Events &amp; DLQ
          </h2>
          <dl className="mt-2 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded border border-slate-200 p-2.5">
              <dt className="text-slate-600">Outbox Pending</dt>
              <dd className="mt-1 text-lg font-bold text-slate-950">
                {data?.outboxPendingCount ?? 0}
              </dd>
            </div>
            <div className="rounded border border-slate-200 p-2.5">
              <dt className="text-slate-600">DLQ Open</dt>
              <dd className="mt-1 text-lg font-bold text-slate-950">{data?.dlqOpenCount ?? 0}</dd>
            </div>
          </dl>
        </section>

        <section
          aria-labelledby="ops-dr-fence-heading"
          className="rounded-md border border-slate-300 bg-white p-4"
        >
          <h2 id="ops-dr-fence-heading" className="text-sm font-bold text-slate-900">
            5-Step DR Startup Fence (ADR-007)
          </h2>
          <div className="mt-2 space-y-2 text-xs">
            <StatusBadge
              tone={data?.drFence.locked ? 'danger' : 'success'}
              icon={data?.drFence.locked ? 'lock' : 'check'}
              label={
                data?.drFence.locked
                  ? 'LOCKED (503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE)'
                  : 'UNLOCKED (Normal Operations)'
              }
            />
            <p className="text-slate-700">
              Step 2 Security Reconcile: {data?.drFence.step2SecurityReconciled ? 'PASS' : 'PENDING'} |
              Step 3 M20 Compliance Gate: {data?.drFence.step3ComplianceGatePassed ? 'PASS' : 'PENDING'}
            </p>
            <p className="font-mono text-slate-600">
              Backup_Drill_Logs: {data?.backupDrillLogs.length ?? 0} bản ghi Nhóm C
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
