import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  classifyGlobalUiError,
  DrFenceGlobalBanner,
  isEditableElement,
  isTelexVniSafeShortcut,
  NonDisclosureNotFoundCard,
  OPS_SHELL_NAV_ITEMS,
  OpsShellLayout,
  PolicyDraftBadge,
  resolveSafeOpsShortcut,
  StatusBadge,
  UiErrorBanner,
} from '../src/index.js';

describe('@crm/ui Global Error Contract, Telex/VNI Keybindings & Shell 3 Components', () => {
  it('classifies HTTP 401/403/404/409/422/503 strictly per Global UI Error Contract', () => {
    const baseEnvelope = {
      code: 'AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED' as const,
      message: 'Session revoked',
      field_errors: [],
      correlation_id: '01950000-0000-7000-8000-000000000001',
    };

    const r401 = classifyGlobalUiError(401, baseEnvelope);
    expect(r401.forceLogoutAndWipeCache).toBe(true);
    expect(r401.preserveDraft).toBe(false);

    for (const status of [403, 409, 422] as const) {
      const res = classifyGlobalUiError(status, {
        ...baseEnvelope,
        code: status === 409 ? 'CONFLICT_VERSION_MISMATCH' : 'VALIDATION_FAILED',
      });
      expect(res.preserveDraft).toBe(true);
      expect(res.forceLogoutAndWipeCache).toBe(false);
    }

    const r404 = classifyGlobalUiError(404, {
      ...baseEnvelope,
      code: 'RESOURCE_NOT_FOUND_OR_DENIED',
    });
    expect(r404.isNonDisclosure404).toBe(true);
    expect(r404.preserveDraft).toBe(false);

    const r503 = classifyGlobalUiError(503, {
      ...baseEnvelope,
      code: 'MAINTENANCE_COMPLIANCE_LOCK_ACTIVE',
    });
    expect(r503.isDrFenceLock503).toBe(true);
    expect(r503.preserveDraft).toBe(true);
  });

  it('protects Vietnamese Telex/VNI typing and IME composition while allowing Alt+1..4 and Escape', () => {
    const baseKey = {
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      shiftKey: false,
      isComposing: false,
    };

    // Bare Telex/VNI keys must never trigger global shortcuts
    for (const key of ['s', 'f', 'r', 'x', 'j', 'w', '1', '2', '9']) {
      expect(isTelexVniSafeShortcut({ ...baseKey, key })).toBe(false);
      expect(resolveSafeOpsShortcut({ ...baseKey, key })).toBeNull();
    }

    // Active IME composition (isComposing or keyCode 229) must never be intercepted
    expect(
      isTelexVniSafeShortcut({ ...baseKey, key: '1', altKey: true, isComposing: true }),
    ).toBe(false);
    expect(
      isTelexVniSafeShortcut({ ...baseKey, key: '1', altKey: true, keyCode: 229 }),
    ).toBe(false);

    // Editable controls block Alt-only shortcuts
    expect(isEditableElement({ tagName: 'INPUT' } as unknown as EventTarget)).toBe(true);
    expect(isEditableElement({ tagName: 'TEXTAREA' } as unknown as EventTarget)).toBe(true);
    expect(
      resolveSafeOpsShortcut({
        ...baseKey,
        key: '1',
        altKey: true,
        target: { tagName: 'INPUT' } as unknown as EventTarget,
      }),
    ).toBeNull();

    // Safe navigation chords outside editable controls
    expect(resolveSafeOpsShortcut({ ...baseKey, key: '1', altKey: true })).toBe('NAV_PLATFORM');
    expect(resolveSafeOpsShortcut({ ...baseKey, key: '2', altKey: true })).toBe('NAV_SECURITY');
    expect(resolveSafeOpsShortcut({ ...baseKey, key: '3', altKey: true })).toBe('NAV_CONFIG');
    expect(resolveSafeOpsShortcut({ ...baseKey, key: '4', altKey: true })).toBe('NAV_INTEGRATIONS');
    expect(resolveSafeOpsShortcut({ ...baseKey, key: 'Escape' })).toBe('DISMISS_ACTIVE_DIALOG');
  });

  it('renders WCAG AA StatusBadge, PolicyDraftBadge, Error Banners, and Non-Disclosure 404 card', () => {
    const statusHtml = renderToStaticMarkup(
      createElement(StatusBadge, {
        tone: 'success',
        label: 'Hoạt động',
        testId: 'ok-badge',
      }),
    );
    expect(statusHtml).toContain('data-testid="ok-badge"');
    expect(statusHtml).toContain('<svg');
    expect(statusHtml).toContain('Hoạt động');

    const draftHtml = renderToStaticMarkup(
      createElement(PolicyDraftBadge, { gapRef: 'GAP-16' }),
    );
    expect(draftHtml).toContain('data-testid="policy-draft-fail-closed-badge"');
    expect(draftHtml).toContain('[Chưa cấu hình chính sách — Fail-Closed] (GAP-16)');

    const errPolicy = classifyGlobalUiError(409, {
      code: 'CONFLICT_VERSION_MISMATCH',
      message: 'Phiên bản bị thay đổi',
      field_errors: [{ field: 'expected_version', code: 'STALE', message: 'Cũ' }],
      correlation_id: 'corr-409',
    });
    const bannerHtml = renderToStaticMarkup(
      createElement(UiErrorBanner, { error: errPolicy }),
    );
    expect(bannerHtml).toContain('role="alert"');
    expect(bannerHtml).toContain('data-testid="draft-preserved-badge"');
    expect(bannerHtml).toContain('corr-409');

    const drHtml = renderToStaticMarkup(
      createElement(DrFenceGlobalBanner, { restoreRunId: 'restore-01' }),
    );
    expect(drHtml).toContain('MAINTENANCE_COMPLIANCE_LOCK_ACTIVE');
    expect(drHtml).toContain('restore-01');

    const notFoundHtml = renderToStaticMarkup(
      createElement(NonDisclosureNotFoundCard, {
        code: 'CAPABILITY_DISABLED',
        requestedPath: '/app/crm/leads',
      }),
    );
    expect(notFoundHtml).toContain('404 CAPABILITY_DISABLED');
    expect(notFoundHtml).toContain('/app/crm/leads');
    expect(notFoundHtml).not.toContain('hidden_count');
  });

  it('renders OpsShellLayout strictly scoped to 4 SL00 /ops/* sections with DR banner when locked', () => {
    expect(OPS_SHELL_NAV_ITEMS.map((item) => item.path)).toEqual([
      '/ops/platform',
      '/ops/security',
      '/ops/config',
      '/ops/integrations',
    ]);

    const html = renderToStaticMarkup(
      createElement(
        OpsShellLayout,
        {
          activeSection: 'config',
          onNavigate: () => {},
          operatorLabel: 'Platform Ops',
          tenantCode: 'TENANT-SL00',
          operatingMode: 'SOLO_PILOT',
          drLocked: true,
          drRestoreRunId: 'run-99',
        },
        createElement('div', null, 'SL00 Config Body'),
      ),
    );
    expect(html).toContain('data-testid="dr-fence-global-banner"');
    expect(html).toContain('run-99');
    expect(html).toContain('Chế độ: SOLO_PILOT');
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('SL00 Config Body');
  });
});
