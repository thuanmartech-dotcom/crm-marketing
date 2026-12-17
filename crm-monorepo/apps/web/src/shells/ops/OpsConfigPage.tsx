import { useState, type FormEvent } from 'react';
import {
  PolicyDraftBadge,
  StatusBadge,
  UiErrorBanner,
  type UiErrorPolicyResult,
} from '@crm/ui';
import { useMutation, useQuery } from '@tanstack/react-query';
import { OpsApiError, type OpsApiClient, type OpsSessionState } from '../../lib/ops-api-client.js';

export interface OpsConfigPageProps {
  readonly api: OpsApiClient;
  readonly session: OpsSessionState;
}

export function OpsConfigPage({ api, session }: OpsConfigPageProps) {
  const [selectedPolicyId, setSelectedPolicyId] = useState<string>('');
  const [draftReason, setDraftReason] = useState<string>('');
  const [draftNote, setDraftNote] = useState<string>('');
  const [saveError, setSaveError] = useState<UiErrorPolicyResult | null>(null);
  const [savedVersion, setSavedVersion] = useState<number | null>(null);

  const policiesQuery = useQuery({
    queryKey: ['ops', 'config', 'policies', session.tenantId],
    queryFn: () => api.getPolicyVersions(),
  });

  const rulesQuery = useQuery({
    queryKey: ['ops', 'config', 'approval-rules', session.tenantId],
    queryFn: () => api.getApprovalRules(),
  });

  const policies = policiesQuery.data ?? [];
  const activePolicy = policies.find((p) => p.id === selectedPolicyId) ?? policies[0] ?? null;

  const saveMutation = useMutation({
    mutationFn: () => {
      if (!activePolicy) {
        throw new Error('No policy selected');
      }
      return api.updatePolicyVersion({
        policyVersionId: activePolicy.id,
        configPayload: { ...activePolicy.config_payload, draftNote },
        expectedVersion: activePolicy.row_version,
        reason: draftReason,
      });
    },
    onSuccess: (updated) => {
      setSaveError(null);
      setSavedVersion(updated.row_version);
    },
    onError: (err) => {
      setSavedVersion(null);
      if (err instanceof OpsApiError) {
        if (err.policy.forceLogoutAndWipeCache) {
          setDraftReason('');
          setDraftNote('');
          setSaveError(null);
          return;
        }
        // 409 STALE_VERSION / 403 / 422 / 503 keeps draftNote & draftReason 100% intact!
        setSaveError(err.policy);
      }
    },
  });

  function handleSavePolicy(e: FormEvent) {
    e.preventDefault();
    saveMutation.mutate();
  }

  return (
    <div className="space-y-6" data-testid="ops-config-page">
      <header>
        <h1 className="text-lg font-bold text-slate-950">
          Chính sách Policy_Versions &amp; Ma trận phê duyệt (INV-14 / INV-22)
        </h1>
        <p className="text-xs text-slate-700">
          Mọi chính sách ở trạng thái DRAFT hiển thị huy hiệu hổ phách Fail-Closed và chặn thực thi
          tự động cho tới khi được phê duyệt chính thức.
        </p>
      </header>

      <section
        aria-labelledby="ops-policies-heading"
        className="rounded-md border border-slate-300 bg-white p-4"
      >
        <h2 id="ops-policies-heading" className="text-sm font-bold text-slate-900">
          Policy_Versions
        </h2>
        <div className="mt-3 space-y-2">
          {policies.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-200 px-3 py-2 text-xs"
            >
              <div>
                <button
                  type="button"
                  onClick={() => setSelectedPolicyId(p.id)}
                  className="font-mono font-bold text-slate-950 underline-offset-2 hover:underline"
                >
                  {p.policy_code}
                </button>
                <p className="text-slate-700">
                  Module: {p.domain_module} | v{p.version_no} (row_version: {p.row_version})
                </p>
              </div>
              {p.status === 'DRAFT' ? (
                <PolicyDraftBadge testId={`policy-draft-badge-${p.policy_code}`} />
              ) : (
                <StatusBadge tone="success" icon="check" label={`ACTIVE v${p.version_no}`} />
              )}
            </div>
          ))}
        </div>

        {activePolicy && (
          <form onSubmit={handleSavePolicy} className="mt-4 space-y-3 border-t border-slate-200 pt-4">
            <h3 className="text-xs font-bold text-slate-900">
              Cập nhật nháp chính sách: <span className="font-mono">{activePolicy.policy_code}</span>
            </h3>

            {saveError && <UiErrorBanner error={saveError} onDismiss={() => setSaveError(null)} />}
            {savedVersion !== null && (
              <StatusBadge
                tone="success"
                icon="check"
                label={`Đã lưu thành công (row_version=${savedVersion})`}
              />
            )}

            <div>
              <label htmlFor="policy-draft-note" className="block text-xs font-semibold text-slate-900">
                Ghi chú cấu hình nháp (Draft)
              </label>
              <input
                id="policy-draft-note"
                type="text"
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                placeholder="Nhập cấu hình chính sách nháp..."
                className="mt-1 w-full rounded border border-slate-400 px-2.5 py-1.5 text-xs text-slate-950"
              />
            </div>

            <div>
              <label htmlFor="policy-draft-reason" className="block text-xs font-semibold text-slate-900">
                Lý do chỉnh sửa
              </label>
              <input
                id="policy-draft-reason"
                type="text"
                value={draftReason}
                onChange={(e) => setDraftReason(e.target.value)}
                placeholder="Lý do cập nhật..."
                className="mt-1 w-full rounded border border-slate-400 px-2.5 py-1.5 text-xs text-slate-950"
              />
            </div>

            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="rounded bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Lưu phiên bản chính sách (CAS)
            </button>
          </form>
        )}
      </section>

      <section
        aria-labelledby="ops-approval-rules-heading"
        className="rounded-md border border-slate-300 bg-white p-4"
      >
        <h2 id="ops-approval-rules-heading" className="text-sm font-bold text-slate-900">
          Approval_Matrix_Rules (M23-F02)
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-100 text-slate-800">
                <th className="px-3 py-2 font-semibold">Module</th>
                <th className="px-3 py-2 font-semibold">Action Type</th>
                <th className="px-3 py-2 font-semibold">SLA (giờ)</th>
                <th className="px-3 py-2 font-semibold">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {(rulesQuery.data ?? []).map((rule) => (
                <tr key={rule.id} className="border-b border-slate-200">
                  <td className="px-3 py-2 font-mono font-semibold">{rule.domain_module}</td>
                  <td className="px-3 py-2 font-mono">{rule.action_type}</td>
                  <td className="px-3 py-2 font-mono">{rule.sla_hours}h</td>
                  <td className="px-3 py-2">
                    <StatusBadge
                      tone={rule.status === 'ACTIVE' ? 'success' : 'warning'}
                      icon={rule.status === 'ACTIVE' ? 'check' : 'alert-triangle'}
                      label={rule.status}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
