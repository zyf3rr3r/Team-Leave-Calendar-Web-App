export type LeadershipGroup = 'bod' | 'emt' | 'smt' | 'hkp';

export type LeaveType =
  | 'annual'
  | 'sick'
  | 'business_travel'
  | 'toil'
  | 'public_holiday';

export type CalendarViewMode = 'month' | 'week' | 'timeline' | 'agenda';

export type Screen = 'calendar' | 'roster' | 'admin';

export type CsvDateFormat = 'DMY' | 'MDY' | 'AUTO';

export type AuthSession =
  | { role: 'admin'; label: string }
  | { role: 'member'; memberId: string; label: string };

export const GROUP_LABELS: Record<LeadershipGroup, string> = {
  bod: 'Board of Directors (BOD)',
  emt: 'Executive Management Team (EMT)',
  smt: 'Senior Management Team (SMT)',
  hkp: 'HQ Key Personnel (HKP)',
};

export const GROUP_SHORT_LABELS: Record<LeadershipGroup, string> = {
  bod: 'BOD',
  emt: 'EMT',
  smt: 'SMT',
  hkp: 'HKP',
};

export const GROUP_ORDER: LeadershipGroup[] = ['bod', 'emt', 'smt', 'hkp'];

export const LEAVE_TYPE_LABELS: Record<LeaveType, string> = {
  annual: 'Annual Leave',
  sick: 'Sick Leave',
  business_travel: 'Business Travel',
  toil: 'Time Off in Lieu (TOIL)',
  public_holiday: 'Public Holiday / Holiday Cover',
};

export const LEAVE_TYPE_SHORT_LABELS: Record<LeaveType, string> = {
  annual: 'Annual Leave',
  sick: 'Sick Leave',
  business_travel: 'Business Travel',
  toil: 'TOIL',
  public_holiday: 'Holiday Cover',
};

export const LEAVE_TYPE_ORDER: LeaveType[] = [
  'annual',
  'sick',
  'business_travel',
  'toil',
  'public_holiday',
];

export interface RosterMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  office: string;
  group: LeadershipGroup;
}

export interface LeaveEntry {
  id: string;
  memberId: string;
  start: string;
  end: string;
  leaveType: LeaveType;
  notes: string;
}

export interface PortalSnapshot {
  roster: RosterMember[];
  leaves: LeaveEntry[];
  lastSyncAt: string;
}

export interface PortalSettings {
  hrdNotificationEmails: string[];
  notifyOnCreate: boolean;
  notifyOnUpdate: boolean;
  notifyOnDelete: boolean;
  notifyOnAdminPlot: boolean;
  notifyOnHrisImport: boolean;
}

export interface ManagedUserSummary {
  userId: string;
  email: string;
  role: 'admin' | 'member';
  memberId: string | null;
  isActive: boolean;
}

export interface AuditLogEntry {
  id: string;
  actorEmail: string;
  summary: string;
  createdAt: string;
}

export function deriveInitials(name: string): string {
  const normalized = String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[øØ]/g, 'O')
    .replace(/[łŁ]/g, 'L')
    .replace(/[đĐ]/g, 'D');
  const parts = normalized
    .trim()
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .split(/[\s-]+/)
    .filter(Boolean);
  if (parts.length === 0) return 'ID';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase().padEnd(2, 'X');
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function normalizeInitials(raw: string, fallbackName: string): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 2);
  return cleaned.length === 2 ? cleaned : deriveInitials(fallbackName);
}

export function parseLeaveType(raw: string): LeaveType {
  const v = String(raw || '').trim().toLowerCase();
  if (!v) return 'annual';
  if (v === 'sick' || v.includes('sick') || v.includes('medical')) return 'sick';
  if (v === 'business_travel' || v.includes('travel') || v.includes('trip') || v.includes('business')) {
    return 'business_travel';
  }
  if (v === 'toil' || v.includes('toil') || v.includes('lieu') || v.includes('comp')) return 'toil';
  if (v === 'public_holiday' || v.includes('holiday') || v.includes('cover')) {
    return 'public_holiday';
  }
  return 'annual';
}
