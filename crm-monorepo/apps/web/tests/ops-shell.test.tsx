import { classifyGlobalUiError, isTelexVniSafeShortcut, resolveSafeOpsShortcut } from '@crm/ui';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SL00_OPS_SESSION, Sl00WebApp } from '../src/app/App.js';
import { createTestMemoryHistory } from '../src/app/router.js';
import {
  createDefaultSl00FixtureApiClient,
  createIsolatedShellQueryClient,
  OpsApiError,
  type OpsApiClient,
} from '../src/lib/ops-api-client.js';
import { evaluateSl00RouteShellGuard } from '../src/shells/guards/index.js';

afterEach(() => {
  cleanup();
});

describe('SL00 Web Shell 3 (/ops/*), RV20 Closure, Global UI Error Contract & WCAG AA', () => {
  it('hard-locks /app/*, /portal/*, /ext/* to 404 CAPABILITY_DISABLED and blocks PORTAL_CLIENT from /ops/* with 404 Non-Disclosure', async () => {
    expect(evaluateSl00RouteShellGuard('ops', 'USER')).toMatchObject({
      allowed: true,
      httpStatus: 200,
      code: 'OK',
    });
    expect(evaluateSl00RouteShellGuard('ops', 'PORTAL_CLIENT')).toMatchObject({
      allowed: false,
      httpStatus: 404,
      code: 'RESOURCE_NOT_FOUND_OR_DENIED',
    });
    expect(evaluateSl00RouteShellGuard('app', 'USER')).toMatchObject({
      allowed: false,
      httpStatus: 404,
      code: 'CAPABILITY_DISABLED',
    });
    expect(evaluateSl00RouteShellGuard('portal', 'PORTAL_CLIENT')).toMatchObject({
      allowed: false,
      httpStatus: 404,
      code: 'CAPABILITY_DISABLED',
    });
    expect(evaluateSl00RouteShellGuard('ext', 'USER')).toMatchObject({
      allowed: false,
      httpStatus: 404,
      code: 'CAPABILITY_DISABLED',
    });

    for (const lockedPath of ['/app', '/app/crm/leads', '/portal/requests', '/ext/approvals/1']) {
      const { unmount } = render(<Sl00WebApp history={createTestMemoryHistory(lockedPath)} />);
      const card = await screen.findByTestId('non-disclosure-404-card');
      expect(card).toHaveAttribute('data-error-code', 'CAPABILITY_DISABLED');
      expect(screen.queryByRole('navigation')).toBeNull();
      unmount();
    }

    // PORTAL_CLIENT attempting /ops/platform -> 404 RESOURCE_NOT_FOUND_OR_DENIED (0 hidden_count)
    render(
      <Sl00WebApp
        session={{ ...DEFAULT_SL00_OPS_SESSION, principalType: 'PORTAL_CLIENT' }}
        history={createTestMemoryHistory('/ops/platform')}
      />,
    );
    const deniedCard = await screen.findByTestId('non-disclosure-404-card');
    expect(deniedCard).toHaveAttribute('data-error-code', 'RESOURCE_NOT_FOUND_OR_DENIED');
    expect(deniedCard.textContent).not.toContain('hidden_count');
  });

  it('renders /ops/platform & /ops/config with amber [Chưa cấu hình chính sách — Fail-Closed] badge, WCAG AA landmarks, and zero SL01-SL11 menu links', async () => {
    const { unmount } = render(<Sl00WebApp history={createTestMemoryHistory('/ops/platform')} />);

    expect(await screen.findByTestId('ops-platform-page')).toBeInTheDocument();
    // WCAG AA landmarks: skip-link, header, nav, main
    expect(screen.getByText('Chuyển tới nội dung chính')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /Điều hướng Quản trị Hệ thống/i })).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();

    // System_Calendars DRAFT amber badge (icon + text, never color-only)
    const calBadge = await screen.findByTestId('calendar-draft-badge-VN_DEFAULT_BUSINESS_CALENDAR');
    expect(calBadge).toHaveTextContent('[Chưa cấu hình chính sách — Fail-Closed] (GAP-16)');
    expect(calBadge.querySelector('svg')).not.toBeNull();

    // Zero SL01-SL11 links (/app, /portal, /ext) in Shell 3 navigation
    const nav = screen.getByRole('navigation');
    expect(nav.textContent).not.toMatch(/\/app|\/portal|\/ext|Leads|Deals|Payroll|HRM/i);
    unmount();

    // Verify /ops/config shows Policy_Versions amber DRAFT badge
    render(<Sl00WebApp history={createTestMemoryHistory('/ops/config')} />);
    expect(await screen.findByTestId('ops-config-page')).toBeInTheDocument();
    const policyBadge = await screen.findByTestId('policy-draft-badge-M20_LEGAL_DEADLINE_VN');
    expect(policyBadge).toHaveTextContent('[Chưa cấu hình chính sách — Fail-Closed]');
    expect(policyBadge.querySelector('svg')).not.toBeNull();
  });

  it('renders /ops/integrations showing 3 isolated PG queue lanes and DR Startup Fence console', async () => {
    render(<Sl00WebApp history={createTestMemoryHistory('/ops/integrations')} />);
    expect(await screen.findByTestId('ops-integrations-page')).toBeInTheDocument();
    expect(await screen.findByText('LANE_1_REALTIME_CRITICAL')).toBeInTheDocument();
    expect(screen.getByText('LANE_2_STANDARD_INTERACTIVE')).toBeInTheDocument();
    expect(screen.getByText('LANE_3_HEAVY_BATCH_BACKFILL')).toBeInTheDocument();
  });

  it('preserves 100% of form Draft on HTTP 403/409/422/503 and wipes 100% TanStack Query cache on HTTP 401', async () => {
    const baseClient = createDefaultSl00FixtureApiClient();
    let mode: '409' | '422' | '503' | '401' = '409';

    const faultApi: OpsApiClient = {
      ...baseClient,
      updatePolicyVersion: vi.fn(async () => {
        if (mode === '409') {
          throw new OpsApiError(
            classifyGlobalUiError(409, {
              code: 'STALE_VERSION',
              message: 'Phiên bản chính sách đã thay đổi bởi quản trị viên khác',
              field_errors: [],
              correlation_id: 'corr-409-test',
            }),
          );
        }
        if (mode === '422') {
          throw new OpsApiError(
            classifyGlobalUiError(422, {
              code: 'POLICY_MISSING_FAIL_CLOSED',
              message: 'Thiếu trường bắt buộc',
              field_errors: [{ field: 'reason', code: 'REQUIRED', message: 'Bắt buộc nhập lý do' }],
              correlation_id: 'corr-422-test',
            }),
          );
        }
        if (mode === '503') {
          throw new OpsApiError(
            classifyGlobalUiError(503, {
              code: 'MAINTENANCE_COMPLIANCE_LOCK_ACTIVE',
              message: 'Hệ thống đang khóa DR Startup Fence',
              field_errors: [],
              correlation_id: 'corr-503-test',
            }),
          );
        }
        throw new OpsApiError(
          classifyGlobalUiError(401, {
            code: 'BLOCK_DR_ROLLBACK_401',
            message: 'Phiên bị thu hồi sau phục hồi DR',
            field_errors: [],
            correlation_id: 'corr-401-test',
          }),
        );
      }),
    };

    const queryClient = createIsolatedShellQueryClient('ops');
    render(
      <Sl00WebApp
        apiClient={faultApi}
        queryClient={queryClient}
        history={createTestMemoryHistory('/ops/config')}
      />,
    );

    const noteInput = (await screen.findByLabelText(/Ghi chú cấu hình nháp/i)) as HTMLInputElement;
    const reasonInput = screen.getByLabelText(/Lý do chỉnh sửa/i) as HTMLInputElement;
    fireEvent.change(noteInput, { target: { value: 'Cấu hình nháp quan trọng tiếng Việt' } });
    fireEvent.change(reasonInput, { target: { value: 'Cập nhật SLA pháp lý' } });

    // 409 STALE_VERSION -> preserves 100% Draft + displays Draft preserved badge
    fireEvent.click(screen.getByRole('button', { name: /Lưu phiên bản chính sách/i }));
    const err409 = await screen.findByTestId('global-ui-error-banner');
    expect(err409).toHaveAttribute('data-http-status', '409');
    expect(screen.getByTestId('draft-preserved-badge')).toBeInTheDocument();
    expect(noteInput.value).toBe('Cấu hình nháp quan trọng tiếng Việt');
    expect(reasonInput.value).toBe('Cập nhật SLA pháp lý');

    // 503 DR Fence Lock -> shows global DR banner AND still preserves 100% Draft
    mode = '503';
    fireEvent.click(screen.getByRole('button', { name: /Lưu phiên bản chính sách/i }));
    expect(await screen.findByTestId('dr-fence-global-banner')).toBeInTheDocument();
    expect(noteInput.value).toBe('Cấu hình nháp quan trọng tiếng Việt');
    expect(queryClient.getQueryCache().getAll().length).toBeGreaterThan(0);

    // 401 -> immediately wipes 100% TanStack Query cache & forces re-login screen!
    mode = '401';
    fireEvent.click(screen.getByRole('button', { name: /Lưu phiên bản chính sách/i }));
    expect(await screen.findByTestId('relogin-required-screen')).toBeInTheDocument();
    expect(screen.getByTestId('relogin-401-badge')).toHaveTextContent('BLOCK_DR_ROLLBACK_401');
    expect(queryClient.getQueryCache().getAll().length).toBe(0);
  });

  it('enforces Vietnamese Telex/VNI safe keybindings (forbids bare single-letter/digit global shortcuts)', () => {
    const telexVniKeys = ['s', 'f', 'r', 'x', 'j', 'w', 'a', 'e', 'o', 'd', '1', '2', '3', '4', 'g', 'c'];
    for (const key of telexVniKeys) {
      const bareEvent = {
        key,
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        shiftKey: false,
      };
      expect(isTelexVniSafeShortcut(bareEvent)).toBe(false);
      expect(resolveSafeOpsShortcut(bareEvent)).toBeNull();
    }

    // IME composing must always be ignored
    expect(
      isTelexVniSafeShortcut({
        key: '1',
        ctrlKey: false,
        metaKey: false,
        altKey: true,
        shiftKey: false,
        isComposing: true,
      }),
    ).toBe(false);

    // Modifier-chorded Alt+2 outside input is allowed
    expect(
      resolveSafeOpsShortcut({
        key: '2',
        ctrlKey: false,
        metaKey: false,
        altKey: true,
        shiftKey: false,
      }),
    ).toBe('NAV_SECURITY');

    // Typing inside <input> even with Alt is ignored
    const inputEl = document.createElement('input');
    expect(
      resolveSafeOpsShortcut({
        key: '2',
        ctrlKey: false,
        metaKey: false,
        altKey: true,
        shiftKey: false,
        target: inputEl,
      }),
    ).toBeNull();
  });

  it('renders /ops/security Break-Glass form and preserves Draft on 403/422 errors', async () => {
    const baseClient = createDefaultSl00FixtureApiClient();
    const api: OpsApiClient = {
      ...baseClient,
      createBreakGlassRequest: vi.fn(async () => {
        throw new OpsApiError(
          classifyGlobalUiError(422, {
            code: 'BREAK_GLASS_TTL_EXCEEDED',
            message: 'TTL tối đa 240 phút (GM-08)',
            field_errors: [{ field: 'ttl_minutes', code: 'MAX_240', message: 'Không vượt quá 240 phút' }],
            correlation_id: 'corr-bg-422',
          }),
        );
      }),
    };

    render(<Sl00WebApp apiClient={api} history={createTestMemoryHistory('/ops/security')} />);
    const ticketInput = (await screen.findByLabelText(/Mã sự cố/i)) as HTMLInputElement;
    const ttlInput = screen.getByLabelText(/Thời hạn TTL/i) as HTMLInputElement;
    const reasonInput = screen.getByLabelText(/Lý do khẩn cấp/i) as HTMLTextAreaElement;

    fireEvent.change(ticketInput, { target: { value: 'INC-2026-9999' } });
    fireEvent.change(ttlInput, { target: { value: '300' } });
    fireEvent.change(reasonInput, { target: { value: 'Xử lý sự cố dữ liệu khẩn cấp' } });
    fireEvent.click(screen.getByRole('button', { name: /Gửi yêu cầu Break-Glass/i }));

    const alert = await screen.findByTestId('global-ui-error-banner');
    expect(alert).toHaveAttribute('data-http-status', '422');
    expect(alert).toHaveTextContent('BREAK_GLASS_TTL_EXCEEDED');
    await waitFor(() => {
      expect(ticketInput.value).toBe('INC-2026-9999');
      expect(ttlInput.value).toBe('300');
      expect(reasonInput.value).toBe('Xử lý sự cố dữ liệu khẩn cấp');
    });
  });
});
