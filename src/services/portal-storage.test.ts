import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  loadPrototypeAuditLogs,
  PROTOTYPE_AUDIT_KEY,
  savePrototypeAuditLogs,
} from './portal-storage';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
}

describe('services/portal-storage audit logs', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('seeds default audit logs on first load and stays empty after clearing', () => {
    const localStorage = createMemoryStorage();
    vi.stubGlobal('window', { localStorage });

    const seeded = loadPrototypeAuditLogs('2026-12-09');
    expect(seeded.length).toBeGreaterThan(0);

    savePrototypeAuditLogs([]);
    expect(localStorage.getItem(PROTOTYPE_AUDIT_KEY)).toBe('[]');
    expect(loadPrototypeAuditLogs('2026-12-09')).toEqual([]);
  });
});
