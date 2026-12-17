import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SL00_OPS_SESSION, resolveDefaultOpsApiClient } from '../src/app/App.js';

describe('SL00 Web API Client Resolution (Live HTTP vs Standalone Fixture)', () => {
  it('uses createHttpOpsApiClient when VITE_API_BASE_URL is configured', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );

    const client = resolveDefaultOpsApiClient({
      apiBaseUrl: 'https://api.crm.internal///',
      session: DEFAULT_SL00_OPS_SESSION,
      onUnauthorized401: vi.fn(),
      fetchImpl: mockFetch,
    });

    const flags = await client.getFeatureFlags();
    expect(flags).toEqual([]);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch.mock.calls[0]?.[0]).toBe('https://api.crm.internal/ops/platform/feature-flags');
  });

  it('falls back to standalone SL00 fixture client when API base URL is absent', async () => {
    const mockFetch = vi.fn<typeof fetch>();
    const client = resolveDefaultOpsApiClient({
      apiBaseUrl: '   ',
      session: DEFAULT_SL00_OPS_SESSION,
      onUnauthorized401: vi.fn(),
      fetchImpl: mockFetch,
    });

    const flags = await client.getFeatureFlags();
    expect(mockFetch).not.toHaveBeenCalled();
    expect(flags.length).toBeGreaterThan(0);
    expect(flags.every((f) => f.state === 'OFF')).toBe(true);
  });
});
