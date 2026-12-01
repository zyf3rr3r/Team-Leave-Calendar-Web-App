import { isDate } from '../domain/dates';
import { GROUP_LABELS, type PortalSnapshot, type ThemeMode } from '../domain/models';
import { buildDefaultPortalLeaves, PORTAL_DEFAULT_ROSTER } from '../mocks/seed';

export const STORAGE_KEY = 'idg_employee_portal_leave_v3';
export const PIN_KEY = 'idg_employee_portal_pin_v1';
export const ADMIN_SESSION_KEY = 'idg_employee_portal_admin_unlocked';
export const THEME_KEY = 'idg_employee_portal_theme_v1';
export const DEFAULT_PIN = '1234';

export function sanitizeSnapshot(raw: unknown): PortalSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const parsed = raw as Record<string, unknown>;
  if (!Array.isArray(parsed.roster) || !Array.isArray(parsed.leaves)) return null;

  const roster = parsed.roster
    .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object' && (m as Record<string, unknown>).id && (m as Record<string, unknown>).name))
    .map((m) => {
      const grp = String(m.group ?? 'hq');
      return {
        id: String(m.id),
        name: String(m.name).trim(),
        role: String(m.role ?? 'Leadership').trim(),
        office: String(m.office ?? 'Dubai HQ').trim(),
        group: grp in GROUP_LABELS ? (grp as keyof typeof GROUP_LABELS) : 'hq',
      };
    });

  const memberIds = new Set(roster.map((m) => m.id));
  const leaves = parsed.leaves
    .filter((l): l is Record<string, unknown> => {
      if (!l || typeof l !== 'object') return false;
      const item = l as Record<string, unknown>;
      return (
        typeof item.id === 'string' &&
        typeof item.memberId === 'string' &&
        memberIds.has(item.memberId) &&
        typeof item.start === 'string' &&
        typeof item.end === 'string' &&
        isDate(item.start) &&
        isDate(item.end)
      );
    })
    .map((l) => {
      const start = String(l.start);
      const end = String(l.end);
      return {
        id: String(l.id),
        memberId: String(l.memberId),
        start: start <= end ? start : end,
        end: start <= end ? end : start,
        notes: String(l.notes ?? '').trim(),
      };
    });

  return {
    roster,
    leaves,
    lastSyncAt: typeof parsed.lastSyncAt === 'string' ? parsed.lastSyncAt : '',
  };
}

export function loadPortalData(todayIso: string): PortalSnapshot {
  const fallback: PortalSnapshot = {
    roster: PORTAL_DEFAULT_ROSTER.map((m) => ({ ...m })),
    leaves: buildDefaultPortalLeaves(todayIso),
    lastSyncAt: '',
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      savePortalData(fallback);
      return fallback;
    }
    const clean = sanitizeSnapshot(JSON.parse(raw));
    if (!clean) {
      savePortalData(fallback);
      return fallback;
    }
    return clean;
  } catch {
    return fallback;
  }
}

export function savePortalData(snapshot: PortalSnapshot): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function getStoredPin(): string {
  try {
    const stored = window.localStorage.getItem(PIN_KEY);
    return stored && stored.trim().length >= 4 ? stored.trim() : DEFAULT_PIN;
  } catch {
    return DEFAULT_PIN;
  }
}

export function setStoredPin(pin: string): void {
  try {
    window.localStorage.setItem(PIN_KEY, pin);
  } catch {
    // Ignore storage quota errors
  }
}

export function getInitialTheme(): ThemeMode {
  try {
    const paramTheme = new URLSearchParams(window.location.search).get('theme');
    if (paramTheme === 'light' || paramTheme === 'dark' || paramTheme === 'contrast') {
      return paramTheme;
    }
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'contrast') {
      return saved;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Fallback below
  }
  return 'light';
}

export function saveThemePreference(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage quota errors
  }
}

export function getInitialAdminUnlocked(): boolean {
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAdminSessionUnlocked(unlocked: boolean): void {
  try {
    if (unlocked) window.sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
    else window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // Ignore sessionStorage errors
  }
}
