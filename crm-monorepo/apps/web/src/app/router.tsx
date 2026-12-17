import { createContext, useContext, useEffect } from 'react';
import {
  NonDisclosureNotFoundCard,
  OpsShellLayout,
  resolveSafeOpsShortcut,
  type OpsSectionKey,
} from '@crm/ui';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  useNavigate,
  useRouterState,
  type RouterHistory,
} from '@tanstack/react-router';
import type { OpsApiClient, OpsSessionState } from '../lib/ops-api-client.js';
import { LockedAppShellView } from '../shells/app/index.js';
import { LockedExtShellView } from '../shells/ext/index.js';
import { evaluateSl00RouteShellGuard } from '../shells/guards/index.js';
import {
  OpsConfigPage,
  OpsIntegrationsPage,
  OpsPlatformPage,
  OpsSecurityPage,
} from '../shells/ops/index.js';
import { LockedPortalShellView } from '../shells/portal/index.js';

export interface Sl00DrStatusContextValue {
  readonly drLocked: boolean;
  readonly drRestoreRunId: string | null;
}

export const Sl00DrStatusContext = createContext<Sl00DrStatusContextValue>({
  drLocked: false,
  drRestoreRunId: null,
});

export interface Sl00RouterDeps {
  readonly api: OpsApiClient;
  readonly session: OpsSessionState;
  readonly onLogout: () => void;
}

function resolveSectionFromPathname(pathname: string): OpsSectionKey {
  if (pathname.startsWith('/ops/security')) return 'security';
  if (pathname.startsWith('/ops/config')) return 'config';
  if (pathname.startsWith('/ops/integrations')) return 'integrations';
  return 'platform';
}

export function createSl00AppRouter(deps: Sl00RouterDeps, history?: RouterHistory) {
  const rootRoute = createRootRoute({
    component: () => <Outlet />,
    notFoundComponent: () => (
      <NonDisclosureNotFoundCard code="CAPABILITY_DISABLED" requestedPath="/unknown" />
    ),
  });

  const opsLayoutRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: 'ops',
    component: function OpsShellContainer() {
      const navigate = useNavigate();
      const pathname = useRouterState({ select: (s) => s.location.pathname });
      const { drLocked, drRestoreRunId } = useContext(Sl00DrStatusContext);
      const guard = evaluateSl00RouteShellGuard('ops', deps.session.principalType);

      useEffect(() => {
        if (!guard.allowed) return;
        function handleKeyDown(e: KeyboardEvent) {
          const action = resolveSafeOpsShortcut(e);
          if (!action) return;
          if (action === 'NAV_PLATFORM') void navigate({ to: '/ops/platform' });
          if (action === 'NAV_SECURITY') void navigate({ to: '/ops/security' });
          if (action === 'NAV_CONFIG') void navigate({ to: '/ops/config' });
          if (action === 'NAV_INTEGRATIONS') void navigate({ to: '/ops/integrations' });
        }
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
      }, [guard.allowed, navigate]);

      if (!guard.allowed) {
        return (
          <NonDisclosureNotFoundCard
            code="RESOURCE_NOT_FOUND_OR_DENIED"
            requestedPath={pathname}
          />
        );
      }

      return (
        <OpsShellLayout
          activeSection={resolveSectionFromPathname(pathname)}
          onNavigate={(path) => {
            void navigate({ to: path });
          }}
          operatorLabel={deps.session.operatorLabel}
          tenantCode={deps.session.tenantCode}
          operatingMode={deps.session.operatingMode}
          drLocked={drLocked}
          drRestoreRunId={drRestoreRunId}
          onLogout={deps.onLogout}
        >
          <Outlet />
        </OpsShellLayout>
      );
    },
  });

  const opsIndexRoute = createRoute({
    getParentRoute: () => opsLayoutRoute,
    path: '/',
    component: () => <OpsPlatformPage api={deps.api} session={deps.session} />,
  });

  const opsPlatformRoute = createRoute({
    getParentRoute: () => opsLayoutRoute,
    path: 'platform',
    component: () => <OpsPlatformPage api={deps.api} session={deps.session} />,
  });

  const opsSecurityRoute = createRoute({
    getParentRoute: () => opsLayoutRoute,
    path: 'security',
    component: () => <OpsSecurityPage api={deps.api} session={deps.session} />,
  });

  const opsConfigRoute = createRoute({
    getParentRoute: () => opsLayoutRoute,
    path: 'config',
    component: () => <OpsConfigPage api={deps.api} session={deps.session} />,
  });

  const opsIntegrationsRoute = createRoute({
    getParentRoute: () => opsLayoutRoute,
    path: 'integrations',
    component: () => <OpsIntegrationsPage api={deps.api} session={deps.session} />,
  });

  // Hard-locked SL01–SL11 shells -> 404 CAPABILITY_DISABLED (RV20)
  // TanStack Router splat routes match both `/app` and `/app/*`.
  const appSplatRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: 'app/$',
    component: function LockedAppSplat() {
      const pathname = useRouterState({ select: (s) => s.location.pathname });
      return <LockedAppShellView pathname={pathname} />;
    },
  });

  const portalSplatRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: 'portal/$',
    component: function LockedPortalSplat() {
      const pathname = useRouterState({ select: (s) => s.location.pathname });
      return <LockedPortalShellView pathname={pathname} />;
    },
  });

  const extSplatRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: 'ext/$',
    component: function LockedExtSplat() {
      const pathname = useRouterState({ select: (s) => s.location.pathname });
      return <LockedExtShellView pathname={pathname} />;
    },
  });

  const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: function RootRedirectToOps() {
      const navigate = useNavigate();
      useEffect(() => {
        void navigate({ to: '/ops/platform', replace: true });
      }, [navigate]);
      return null;
    },
  });

  const routeTree = rootRoute.addChildren([
    indexRoute,
    opsLayoutRoute.addChildren([
      opsIndexRoute,
      opsPlatformRoute,
      opsSecurityRoute,
      opsConfigRoute,
      opsIntegrationsRoute,
    ]),
    appSplatRoute,
    portalSplatRoute,
    extSplatRoute,
  ]);

  return createRouter({
    routeTree,
    ...(history ? { history } : {}),
  });
}

export function createTestMemoryHistory(initialPath: string): RouterHistory {
  return createMemoryHistory({ initialEntries: [initialPath] });
}
