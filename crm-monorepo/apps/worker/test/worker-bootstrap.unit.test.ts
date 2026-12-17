import { describe, expect, it } from 'vitest';
import {
  createSl00WorkerBootstrapIdentity,
  InMemoryConsumerDedupStore,
} from '../src/main.js';

describe('SL00 Worker Bootstrap & Consumer Dedup (Unit)', () => {
  it('generates a <= 80-char unique worker lease identity', () => {
    const id = createSl00WorkerBootstrapIdentity();
    expect(id.length).toBeGreaterThan(10);
    expect(id.length).toBeLessThanOrEqual(80);
    expect(id.startsWith('sl00-worker:')).toBe(true);
  });

  it('deduplicates processed consumer idempotency keys per (consumer, tenant, key)', async () => {
    const store = new InMemoryConsumerDedupStore();
    expect(await store.hasProcessed('c1', 't1', 'k1')).toBe(false);
    await store.markProcessed('c1', 't1', 'k1');
    expect(await store.hasProcessed('c1', 't1', 'k1')).toBe(true);
    expect(await store.hasProcessed('c1', 't2', 'k1')).toBe(false);
    expect(await store.hasProcessed('c2', 't1', 'k1')).toBe(false);
  });
});
