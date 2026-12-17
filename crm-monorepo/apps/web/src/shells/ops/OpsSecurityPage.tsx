import { useState, type FormEvent } from 'react';
import { StatusBadge, UiErrorBanner, type UiErrorPolicyResult } from '@crm/ui';
import { useMutation, useQuery } from '@tanstack/react-query';
import { OpsApiError, type OpsApiClient, type OpsSessionState } from '../../lib/ops-api-client.js';

export interface OpsSecurityPageProps {
  readonly api: OpsApiClient;
  readonly session: OpsSessionState;
}

export function OpsSecurityPage({ api, session }: OpsSecurityPageProps) {
  const [incidentTicketId, setIncidentTicketId] = useState('');
  const [ttlMinutes, setTtlMinutes] = useState('120');
  const [reason, setReason] = useState('');
  const [includePayroll, setIncludePayroll] = useState(false);
  const [submitError, setSubmitError] = useState<UiErrorPolicyResult | null>(null);
  const [submitSuccessId, setSubmitSuccessId] = useState<string | null>(null);

  const overviewQuery = useQuery({
    queryKey: ['ops', 'security', 'overview', session.tenantId],
    queryFn: () => api.getSecurityOverview(),
  });

  const breakGlassMutation = useMutation({
    mutationFn: () =>
      api.createBreakGlassRequest({
        incidentTicketId,
        ttlMinutes: Number(ttlMinutes),
        reason,
        includePayroll,
      }),
    onSuccess: (res) => {
      setSubmitError(null);
      setSubmitSuccessId(res.id);
    },
    onError: (err) => {
      setSubmitSuccessId(null);
      if (err instanceof OpsApiError) {
        if (err.policy.forceLogoutAndWipeCache) {
          // 401 wipes all local draft inputs immediately
          setIncidentTicketId('');
          setReason('');
          setSubmitError(null);
          return;
        }
        // 403 / 409 / 422 / 503 preserves 100% of form draft fields untouched!
        setSubmitError(err.policy);
      }
    },
  });

  function handleBreakGlassSubmit(e: FormEvent) {
    e.preventDefault();
    breakGlassMutation.mutate();
  }

  const data = overviewQuery.data;

  return (
    <div className="space-y-6" data-testid="ops-security-page">
      <header>
        <h1 className="text-lg font-bold text-slate-950">
          Bảo mật, Break-Glass, Audit Logs &amp; Quyền riêng tư (M14 / M20 / M23)
        </h1>
        <p className="text-xs text-slate-700">
          Khởi tạo yêu cầu Break-Glass (TTL &lt;= 240 phút, bắt buộc mã sự cố), giám sát cảnh báo bất
          thường Security_Anomaly_Alerts và danh mục Privacy / Legal_Holds / Endpoint_Suppressions.
        </p>
      </header>

      <section
        aria-labelledby="ops-break-glass-heading"
        className="rounded-md border border-slate-300 bg-white p-4"
      >
        <h2 id="ops-break-glass-heading" className="text-sm font-bold text-slate-900">
          Yêu cầu Break-Glass (GM-08 — Bảo toàn 100% Draft trên lỗi 403/409/422/503)
        </h2>

        {submitError && (
          <div className="mt-3">
            <UiErrorBanner error={submitError} onDismiss={() => setSubmitError(null)} />
          </div>
        )}

        {submitSuccessId && (
          <div role="status" className="mt-3">
            <StatusBadge
              tone="success"
              icon="check"
              label={`Đã gửi Break-Glass Request: ${submitSuccessId}`}
            />
          </div>
        )}

        <form onSubmit={handleBreakGlassSubmit} className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="bg-ticket" className="block text-xs font-semibold text-slate-900">
              Mã sự cố (incident_ticket_id)
            </label>
            <input
              id="bg-ticket"
              name="incident_ticket_id"
              type="text"
              value={incidentTicketId}
              onChange={(e) => setIncidentTicketId(e.target.value)}
              placeholder="INC-2026-0001"
              className="mt-1 w-full rounded border border-slate-400 px-2.5 py-1.5 text-xs text-slate-950"
            />
          </div>

          <div>
            <label htmlFor="bg-ttl" className="block text-xs font-semibold text-slate-900">
              Thời hạn TTL (phút, tối đa 240)
            </label>
            <input
              id="bg-ttl"
              name="ttl_minutes"
              type="number"
              value={ttlMinutes}
              onChange={(e) => setTtlMinutes(e.target.value)}
              className="mt-1 w-full rounded border border-slate-400 px-2.5 py-1.5 text-xs text-slate-950"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="bg-reason" className="block text-xs font-semibold text-slate-900">
              Lý do khẩn cấp (Hỗ trợ gõ tiếng Việt Telex/VNI)
            </label>
            <textarea
              id="bg-reason"
              name="reason"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Mô tả lý do nghiệp vụ cần mở quyền tạm thời..."
              className="mt-1 w-full rounded border border-slate-400 px-2.5 py-1.5 text-xs text-slate-950"
            />
          </div>

          <div className="flex items-center gap-2 sm:col-span-2">
            <input
              id="bg-payroll"
              type="checkbox"
              checked={includePayroll}
              onChange={(e) => setIncludePayroll(e.target.checked)}
              className="h-4 w-4 rounded border-slate-400"
            />
            <label htmlFor="bg-payroll" className="text-xs font-medium text-slate-900">
              Bao gồm phạm vi bảng lương M22_PAYROLL (yêu cầu phê duyệt HR/Payroll tường minh)
            </label>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={breakGlassMutation.isPending}
              className="rounded bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              Gửi yêu cầu Break-Glass
            </button>
          </div>
        </form>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section
          aria-labelledby="ops-alerts-heading"
          className="rounded-md border border-slate-300 bg-white p-4"
        >
          <h2 id="ops-alerts-heading" className="text-sm font-bold text-slate-900">
            Security_Anomaly_Alerts ({data?.anomalyAlerts.length ?? 0})
          </h2>
          <ul className="mt-2 space-y-1.5 text-xs">
            {(data?.anomalyAlerts ?? []).map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between rounded border border-slate-200 px-2.5 py-1.5"
              >
                <span className="font-mono font-semibold">{a.alert_code}</span>
                <StatusBadge
                  tone={a.severity === 'CRITICAL' || a.severity === 'HIGH' ? 'danger' : 'warning'}
                  icon="shield-alert"
                  label={`${a.severity} / ${a.status}`}
                />
              </li>
            ))}
            {(data?.anomalyAlerts.length ?? 0) === 0 && (
              <li className="text-slate-600">Chưa có cảnh báo bất thường đang mở.</li>
            )}
          </ul>
        </section>

        <section
          aria-labelledby="ops-privacy-heading"
          className="rounded-md border border-slate-300 bg-white p-4"
        >
          <h2 id="ops-privacy-heading" className="text-sm font-bold text-slate-900">
            Privacy_Requests, Legal_Holds &amp; Endpoint_Suppressions
          </h2>
          <dl className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded border border-slate-200 p-2">
              <dt className="text-slate-600">Privacy</dt>
              <dd className="mt-1 text-base font-bold text-slate-950">
                {data?.privacyRequests.length ?? 0}
              </dd>
            </div>
            <div className="rounded border border-slate-200 p-2">
              <dt className="text-slate-600">Legal Holds</dt>
              <dd className="mt-1 text-base font-bold text-slate-950">
                {data?.legalHolds.length ?? 0}
              </dd>
            </div>
            <div className="rounded border border-slate-200 p-2">
              <dt className="text-slate-600">Suppressions</dt>
              <dd className="mt-1 text-base font-bold text-slate-950">
                {data?.suppressions.length ?? 0}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <section
        aria-labelledby="ops-audit-heading"
        className="rounded-md border border-slate-300 bg-white p-4"
      >
        <h2 id="ops-audit-heading" className="text-sm font-bold text-slate-900">
          Audit_Logs (Nhóm C — Bất biến Append-Only)
        </h2>
        <ul className="mt-2 space-y-1 text-xs">
          {(data?.auditLogs ?? []).map((log) => (
            <li key={log.id} className="flex items-center justify-between border-b border-slate-100 py-1">
              <span className="font-mono font-semibold text-slate-900">
                {log.action} ({log.target_type})
              </span>
              <span className="font-mono text-slate-600">{log.occurred_at}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
