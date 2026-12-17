import { PolicyDraftBadge, StatusBadge, UiErrorBanner } from '@crm/ui';
import { useQuery } from '@tanstack/react-query';
import { OpsApiError, type OpsApiClient, type OpsSessionState } from '../../lib/ops-api-client.js';

export interface OpsPlatformPageProps {
  readonly api: OpsApiClient;
  readonly session: OpsSessionState;
}

export function OpsPlatformPage({ api, session }: OpsPlatformPageProps) {
  const flagsQuery = useQuery({
    queryKey: ['ops', 'platform', 'feature-flags', session.tenantId],
    queryFn: () => api.getFeatureFlags(),
  });

  const calendarsQuery = useQuery({
    queryKey: ['ops', 'platform', 'calendars', session.tenantId],
    queryFn: () => api.getSystemCalendars(),
  });

  const firstError =
    (flagsQuery.error instanceof OpsApiError ? flagsQuery.error.policy : null) ??
    (calendarsQuery.error instanceof OpsApiError ? calendarsQuery.error.policy : null);

  return (
    <div className="space-y-6" data-testid="ops-platform-page">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold text-slate-950">Nền tảng, Feature Flags &amp; Lịch hệ thống</h1>
          <p className="text-xs text-slate-700">
            Quản trị Feature Flag Closure (M23-F09 / RV20), chế độ vận hành Tenant và System_Calendars (GAP-16).
          </p>
        </div>
        <StatusBadge
          tone={session.operatingMode === 'TEAM' ? 'success' : 'warning'}
          icon={session.operatingMode === 'TEAM' ? 'check' : 'alert-triangle'}
          label={`Tenants.operating_mode: ${session.operatingMode}`}
        />
      </header>

      {firstError && <UiErrorBanner error={firstError} />}

      <section
        aria-labelledby="ops-feature-flags-heading"
        className="rounded-md border border-slate-300 bg-white p-4"
      >
        <h2 id="ops-feature-flags-heading" className="text-sm font-bold text-slate-900">
          Feature_Flag_Configs (M23-F09 — SL01–SL11 mặc định OFF)
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-100 text-slate-800">
                <th className="px-3 py-2 font-semibold">Flag Key</th>
                <th className="px-3 py-2 font-semibold">Trạng thái</th>
                <th className="px-3 py-2 font-semibold">Release Profile</th>
                <th className="px-3 py-2 font-semibold">Phụ thuộc (Dependencies)</th>
              </tr>
            </thead>
            <tbody>
              {(flagsQuery.data ?? []).map((flag) => (
                <tr key={flag.id} className="border-b border-slate-200">
                  <td className="px-3 py-2 font-mono font-semibold text-slate-900">
                    {flag.flag_key}
                  </td>
                  <td className="px-3 py-2">
                    <StatusBadge
                      tone={flag.state === 'OFF' ? 'neutral' : 'success'}
                      icon={flag.state === 'OFF' ? 'ban' : 'check'}
                      label={flag.state}
                    />
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-700">{flag.release_profile}</td>
                  <td className="px-3 py-2 font-mono text-slate-700">
                    {flag.dependencies.length > 0 ? flag.dependencies.join(', ') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section
        aria-labelledby="ops-calendars-heading"
        className="rounded-md border border-slate-300 bg-white p-4"
      >
        <h2 id="ops-calendars-heading" className="text-sm font-bold text-slate-900">
          System_Calendars (GAP-16 Fail-Closed)
        </h2>
        <div className="mt-3 space-y-2">
          {(calendarsQuery.data ?? []).map((cal) => (
            <div
              key={cal.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            >
              <div>
                <p className="font-semibold text-slate-900">{cal.name}</p>
                <p className="font-mono text-slate-700">
                  {cal.calendar_code} | TZ: {cal.timezone} | v{cal.row_version}
                </p>
              </div>
              {cal.status === 'DRAFT' ? (
                <PolicyDraftBadge gapRef="GAP-16" testId={`calendar-draft-badge-${cal.calendar_code}`} />
              ) : (
                <StatusBadge tone="success" icon="check" label={`ACTIVE (${cal.status})`} />
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
