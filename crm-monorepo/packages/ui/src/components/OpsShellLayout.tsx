import type { ReactNode } from 'react';
import { Cpu, Lock, Shield, SlidersHorizontal, Wrench } from 'lucide-react';
import { DrFenceGlobalBanner } from '../errors/global-error-contract.js';
import { StatusBadge } from './StatusBadge.js';

export type OpsSectionKey = 'platform' | 'security' | 'config' | 'integrations';

export interface OpsNavItem {
  readonly key: OpsSectionKey;
  readonly path: `/ops/${OpsSectionKey}`;
  readonly label: string;
  readonly shortcutHint: string;
  readonly icon: ReactNode;
}

export const OPS_SHELL_NAV_ITEMS: readonly OpsNavItem[] = [
  {
    key: 'platform',
    path: '/ops/platform',
    label: 'Nền tảng & Cờ tính năng',
    shortcutHint: 'Alt+1',
    icon: <Cpu className="h-4 w-4 shrink-0" aria-hidden="true" />,
  },
  {
    key: 'security',
    path: '/ops/security',
    label: 'Bảo mật, Break-Glass & Quyền riêng tư',
    shortcutHint: 'Alt+2',
    icon: <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />,
  },
  {
    key: 'config',
    path: '/ops/config',
    label: 'Chính sách & Ma trận duyệt',
    shortcutHint: 'Alt+3',
    icon: <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />,
  },
  {
    key: 'integrations',
    path: '/ops/integrations',
    label: 'Hàng đợi 3 làn, Outbox & DR Fence',
    shortcutHint: 'Alt+4',
    icon: <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />,
  },
];

export interface OpsShellLayoutProps {
  readonly activeSection: OpsSectionKey;
  readonly onNavigate: (path: `/ops/${OpsSectionKey}`) => void;
  readonly operatorLabel: string;
  readonly tenantCode: string;
  readonly operatingMode: 'SOLO_PILOT' | 'TEAM';
  readonly drLocked: boolean;
  readonly drRestoreRunId?: string | null;
  readonly onLogout?: () => void;
  readonly children: ReactNode;
}

/**
 * Shell 3 (`/ops/*`) WCAG AA Enterprise Layout (`UX-IA-DESIGN-SYSTEM.md`).
 * Strictly renders ONLY the 4 SL00 `/ops/*` sections — ZERO links or tabs for SL01–SL11 (`RV20`).
 */
export function OpsShellLayout({
  activeSection,
  onNavigate,
  operatorLabel,
  tenantCode,
  operatingMode,
  drLocked,
  drRestoreRunId,
  onLogout,
  children,
}: OpsShellLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <a
        href="#ops-main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-slate-900 focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-white"
      >
        Chuyển tới nội dung chính
      </a>

      {drLocked && <DrFenceGlobalBanner restoreRunId={drRestoreRunId ?? null} />}

      <header className="flex h-12 items-center justify-between border-b border-slate-300 bg-white px-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-sm font-bold tracking-tight text-slate-950">
            <Lock className="h-4 w-4 text-slate-800" aria-hidden="true" />
            CRM Ops Console — SL00 Core Kernel
          </span>
          <StatusBadge
            tone={operatingMode === 'TEAM' ? 'success' : 'warning'}
            icon={operatingMode === 'TEAM' ? 'check' : 'alert-triangle'}
            label={`Chế độ: ${operatingMode}`}
            testId="operating-mode-badge"
          />
          <span className="hidden font-mono text-xs text-slate-700 sm:inline">
            tenant: {tenantCode}
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="font-medium text-slate-800" data-testid="ops-operator-label">
            {operatorLabel}
          </span>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="rounded border border-slate-400 px-2.5 py-1 font-semibold text-slate-900 hover:bg-slate-100"
            >
              Đăng xuất
            </button>
          )}
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col md:flex-row">
        <nav
          aria-label="Điều hướng Quản trị Hệ thống SL00"
          className="w-full shrink-0 border-b border-slate-300 bg-white p-3 md:min-h-[calc(100vh-3rem)] md:w-64 md:border-b-0 md:border-r"
        >
          <p className="mb-2 px-2 text-[11px] font-bold uppercase tracking-wider text-slate-700">
            Shell 3 (/ops/*)
          </p>
          <ul className="space-y-1">
            {OPS_SHELL_NAV_ITEMS.map((item) => {
              const isActive = item.key === activeSection;
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onNavigate(item.path)}
                    className={`flex w-full items-center justify-between gap-2 rounded px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                    <kbd
                      className={`rounded border px-1 font-mono text-[10px] ${
                        isActive
                          ? 'border-slate-500 text-slate-200'
                          : 'border-slate-300 text-slate-600'
                      }`}
                    >
                      {item.shortcutHint}
                    </kbd>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 rounded border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-700">
            <p className="font-semibold text-slate-900">Phạm vi khóa RV20</p>
            <p className="mt-1">
              Toàn bộ Feature Flag SL01–SL11 đang tắt (OFF). Phím tắt hỗ trợ bộ gõ tiếng Việt
              Telex/VNI (chỉ dùng tổ hợp Alt+1..4 và Esc).
            </p>
          </div>
        </nav>

        <main id="ops-main-content" className="min-w-0 flex-1 p-4 md:p-6" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
