import { isDate } from '../domain/dates';
import {
  GROUP_LABELS,
  LEAVE_TYPE_LABELS,
  normalizeInitials,
  parseLeaveType,
  type AuditLogEntry,
  type AuthSession,
  type LeadershipGroup,
  type LeaveType,
  type ManagedUserSummary,
  type PortalSettings,
  type PortalSnapshot,
} from '../domain/models';
import {
  buildDefaultPortalLeaves,
  buildDefaultPrototypeAccounts,
  buildDefaultPrototypeAuditLogs,
  DEFAULT_PROTOTYPE_SETTINGS,
  PORTAL_DEFAULT_ROSTER,
} from '../mocks/seed';

export const STORAGE_KEY = 'idg_shared_calendar_portal_v4';
export const PIN_KEY = 'idg_employee_portal_pin_v1';
export const AUTH_SESSION_KEY = 'idg_shared_calendar_auth_session_v1';
export const PROTOTYPE_ACCOUNTS_KEY = 'idg_prototype_accounts_v1';
export const PROTOTYPE_SETTINGS_KEY = 'idg_prototype_settings_v1';
export const PROTOTYPE_AUDIT_KEY = 'idg_prototype_audit_v1';
export const DEFAULT_PIN = '1234';
export const DEFAULT_MEMBER_PASSCODE = 'idg2026';

function migrateGroup(rawGroup: unknown): LeadershipGroup {
  const value = String(rawGroup ?? '').trim().toLowerCase();
  if (value in GROUP_LABELS) return value as LeadershipGroup;
  if (value === 'directors') return 'bod';
  if (value === 'exec') return 'emt';
  if (value === 'hq') return 'hkp';
  return 'hkp';
}

function migrateLeaveType(rawType: unknown): LeaveType {
  const value = String(rawType ?? '').trim().toLowerCase();
  if (value in LEAVE_TYPE_LABELS) return value as LeaveType;
  return parseLeaveType(value);
}

export function sanitizeSnapshot(raw: unknown): PortalSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const parsed = raw as Record<string, unknown>;
  if (!Array.isArray(parsed.roster) || !Array.isArray(parsed.leaves)) return null;

  const seenIds = new Set<string>();
  const roster = parsed.roster
    .filter((m): m is Record<string, unknown> => {
      if (!m || typeof m !== 'object') return false;
      const item = m as Record<string, unknown>;
      const id = String(item.id ?? '').trim();
      const name = String(item.name ?? '').trim();
      if (!id || !name || seenIds.has(id)) return false;
      seenIds.add(id);
      return true;
    })
    .map((m) => {
      const name = String(m.name).trim();
      return {
        id: String(m.id).trim(),
        name,
        initials: normalizeInitials(String(m.initials ?? ''), name),
        role: String(m.role ?? 'Leadership').trim() || 'Leadership',
        office: String(m.office ?? 'Dubai HQ').trim() || 'Dubai HQ',
        group: migrateGroup(m.group),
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
        leaveType: migrateLeaveType(l.leaveType),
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

export function getAuthSession(): AuthSession | null {
  try {
    const raw = window.sessionStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (parsed.role === 'admin' && typeof parsed.label === 'string') {
      return { role: 'admin', label: parsed.label };
    }
    if (
      parsed.role === 'member' &&
      typeof parsed.memberId === 'string' &&
      typeof parsed.label === 'string'
    ) {
      return { role: 'member', memberId: parsed.memberId, label: parsed.label };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveAuthSession(session: AuthSession | null): void {
  try {
    if (session) window.sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
    else window.sessionStorage.removeItem(AUTH_SESSION_KEY);
  } catch {
    // Ignore sessionStorage errors
  }
}

export function loadPrototypeAccounts(): ManagedUserSummary[] {
  const fallback = buildDefaultPrototypeAccounts();
  try {
    const raw = window.localStorage.getItem(PROTOTYPE_ACCOUNTS_KEY);
    if (!raw) {
      savePrototypeAccounts(fallback);
      return fallback;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return fallback;
    return parsed as ManagedUserSummary[];
  } catch {
    return fallback;
  }
}

export function savePrototypeAccounts(accounts: ManagedUserSummary[]): void {
  try {
    window.localStorage.setItem(PROTOTYPE_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPrototypeSettings(): PortalSettings {
  try {
    const raw = window.localStorage.getItem(PROTOTYPE_SETTINGS_KEY);
    if (!raw) {
      savePrototypeSettings(DEFAULT_PROTOTYPE_SETTINGS);
      return DEFAULT_PROTOTYPE_SETTINGS;
    }
    const parsed = JSON.parse(raw) as Partial<PortalSettings>;
    return {
      hrdNotificationEmails: Array.isArray(parsed.hrdNotificationEmails)
        ? parsed.hrdNotificationEmails.map(String)
        : DEFAULT_PROTOTYPE_SETTINGS.hrdNotificationEmails,
      notifyOnCreate: parsed.notifyOnCreate ?? DEFAULT_PROTOTYPE_SETTINGS.notifyOnCreate,
      notifyOnUpdate: parsed.notifyOnUpdate ?? DEFAULT_PROTOTYPE_SETTINGS.notifyOnUpdate,
      notifyOnDelete: parsed.notifyOnDelete ?? DEFAULT_PROTOTYPE_SETTINGS.notifyOnDelete,
      notifyOnAdminPlot: parsed.notifyOnAdminPlot ?? DEFAULT_PROTOTYPE_SETTINGS.notifyOnAdminPlot,
      notifyOnHrisImport:
        parsed.notifyOnHrisImport ?? DEFAULT_PROTOTYPE_SETTINGS.notifyOnHrisImport,
    };
  } catch {
    return DEFAULT_PROTOTYPE_SETTINGS;
  }
}

export function savePrototypeSettings(settings: PortalSettings): void {
  try {
    window.localStorage.setItem(PROTOTYPE_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPrototypeAuditLogs(todayIso: string): AuditLogEntry[] {
  const fallback = buildDefaultPrototypeAuditLogs(todayIso);
  try {
    const raw = window.localStorage.getItem(PROTOTYPE_AUDIT_KEY);
    if (!raw) {
      savePrototypeAuditLogs(fallback);
      return fallback;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return fallback;
    return parsed as AuditLogEntry[];
  } catch {
    return fallback;
  }
}

export function savePrototypeAuditLogs(logs: AuditLogEntry[]): void {
  try {
    window.localStorage.setItem(PROTOTYPE_AUDIT_KEY, JSON.stringify(logs.slice(0, 60)));
  } catch {
    // Ignore storage quota errors
  }
}
