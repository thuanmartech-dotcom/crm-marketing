import type { ErrorEnvelope } from '@crm/contracts/common';
import { AlertTriangle, Lock, ShieldAlert } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge.js';

export interface UiErrorPolicyResult {
  readonly status: number;
  readonly preserveDraft: boolean;
  readonly forceLogoutAndWipeCache: boolean;
  readonly isNonDisclosure404: boolean;
  readonly isDrFenceLock503: boolean;
  readonly code: ErrorEnvelope['code'];
  readonly message: string;
  readonly correlationId: string;
  readonly fieldErrors: ErrorEnvelope['field_errors'];
}

/**
 * Global UI Error Contract (`UX-IA-DESIGN-SYSTEM.md`, `SL00-UAT03`):
 * - `401`: Immediately wipes 100% of sensitive client caches and forces re-login.
 * - `403 / 409 / 422 / 503`: Preserves 100% of user Draft state in-place.
 * - `404`: Unified Non-Disclosure / Capability-Disabled state (zero hidden_count leakage).
 */
export function classifyGlobalUiError(
  status: number,
  envelope: ErrorEnvelope,
): UiErrorPolicyResult {
  if (status === 401) {
    return {
      status,
      preserveDraft: false,
      forceLogoutAndWipeCache: true,
      isNonDisclosure404: false,
      isDrFenceLock503: false,
      code: envelope.code,
      message: envelope.message,
      correlationId: envelope.correlation_id,
      fieldErrors: envelope.field_errors,
    };
  }

  return {
    status,
    preserveDraft: status === 403 || status === 409 || status === 422 || status === 503,
    forceLogoutAndWipeCache: false,
    isNonDisclosure404: status === 404,
    isDrFenceLock503: status === 503 && envelope.code === 'MAINTENANCE_COMPLIANCE_LOCK_ACTIVE',
    code: envelope.code,
    message: envelope.message,
    correlationId: envelope.correlation_id,
    fieldErrors: envelope.field_errors,
  };
}

export interface UiErrorBannerProps {
  readonly error: UiErrorPolicyResult;
  readonly onDismiss?: () => void;
}

export function UiErrorBanner({ error, onDismiss }: UiErrorBannerProps) {
  const tone = error.status === 409 || error.status === 422 ? 'warning' : 'danger';
  const containerClass =
    tone === 'warning'
      ? 'border-amber-700 bg-amber-50 text-amber-950'
      : 'border-red-800 bg-red-50 text-red-950';

  return (
    <div
      role="alert"
      aria-live="assertive"
      data-testid="global-ui-error-banner"
      data-http-status={error.status}
      data-error-code={error.code}
      className={`rounded-md border p-3 text-sm ${containerClass}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          {tone === 'warning' ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 font-semibold">
              <span>HTTP {error.status}</span>
              <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-xs">
                {error.code}
              </code>
              {error.preserveDraft && (
                <StatusBadge
                  tone="info"
                  icon="lock"
                  label="Đã bảo toàn 100% dữ liệu nháp (Draft)"
                  testId="draft-preserved-badge"
                />
              )}
            </div>
            <p>{error.message}</p>
            {error.fieldErrors.length > 0 && (
              <ul className="list-disc pl-5 text-xs">
                {error.fieldErrors.map((fe) => (
                  <li key={`${fe.field}-${fe.code}`}>
                    <span className="font-mono font-semibold">{fe.field}</span>: {fe.message} ({fe.code})
                  </li>
                ))}
              </ul>
            )}
            <p className="font-mono text-xs opacity-80">
              correlation_id: {error.correlationId}
            </p>
          </div>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="rounded border border-current px-2 py-0.5 text-xs font-semibold hover:bg-white/60"
          >
            Đóng
          </button>
        )}
      </div>
    </div>
  );
}

export interface DrFenceGlobalBannerProps {
  readonly restoreRunId: string | null;
}

export function DrFenceGlobalBanner({ restoreRunId }: DrFenceGlobalBannerProps) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      data-testid="dr-fence-global-banner"
      className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-red-900 bg-red-950 px-4 py-2 text-xs font-semibold text-white"
    >
      <div className="flex items-center gap-2">
        <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          [503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE] Hệ thống đang khóa bảo trì DR Startup Fence
          (ADR-007). Mọi dữ liệu nháp trên biểu mẫu được bảo toàn an toàn.
        </span>
      </div>
      {restoreRunId && <code className="font-mono text-red-100">restore_run_id: {restoreRunId}</code>}
    </div>
  );
}

export interface NonDisclosureNotFoundCardProps {
  readonly code: 'CAPABILITY_DISABLED' | 'RESOURCE_NOT_FOUND_OR_DENIED';
  readonly requestedPath: string;
}

export function NonDisclosureNotFoundCard({
  code,
  requestedPath,
}: NonDisclosureNotFoundCardProps) {
  return (
    <section
      role="status"
      aria-labelledby="non-disclosure-404-title"
      data-testid="non-disclosure-404-card"
      data-error-code={code}
      className="mx-auto my-12 max-w-xl rounded-lg border border-slate-300 bg-white p-6 shadow-sm"
    >
      <div className="mb-3 flex items-center gap-2">
        <StatusBadge
          tone="neutral"
          icon="lock"
          label={code === 'CAPABILITY_DISABLED' ? '404 CAPABILITY_DISABLED' : '404 RESOURCE_NOT_FOUND_OR_DENIED'}
        />
      </div>
      <h1 id="non-disclosure-404-title" className="text-lg font-bold text-slate-900">
        {code === 'CAPABILITY_DISABLED'
          ? 'Phân hệ này đang khóa ở giai đoạn SL00 Core Kernel'
          : 'Không tìm thấy tài nguyên hoặc bạn không có quyền truy cập'}
      </h1>
      <p className="mt-2 text-sm text-slate-700">
        {code === 'CAPABILITY_DISABLED'
          ? 'Theo chính sách Feature Flag Closure (RV20), các Shell /app/*, /portal/*, /ext/* thuộc SL01–SL11 bị khóa cứng 404 trong SL00.'
          : 'Hệ thống áp dụng nguyên tắc Non-Disclosure 404 và không tiết lộ sự tồn tại hay số lượng bản ghi bị ẩn.'}
      </p>
      <p className="mt-3 font-mono text-xs text-slate-600">path: {requestedPath}</p>
    </section>
  );
}
