import { addDays } from '../domain/dates';
import type {
  AuditLogEntry,
  LeaveEntry,
  ManagedUserSummary,
  PortalSettings,
  RosterMember,
} from '../domain/models';

export const PORTAL_DEFAULT_ROSTER: RosterMember[] = [
  { id: 'm07', name: 'Graham Whitfield', initials: 'GW', role: 'Non-Executive Director', office: 'London / Dubai', group: 'bod' },
  { id: 'm08', name: 'Owen Gallagher', initials: 'OG', role: 'Non-Executive Director', office: 'UK / UAE', group: 'bod' },
  { id: 'm09', name: 'Fatima Al-Nuaimi', initials: 'FA', role: 'Non-Executive Director', office: 'Abu Dhabi', group: 'bod' },
  { id: 'm01', name: 'Marcus Vance', initials: 'MV', role: 'Chief Executive Officer (CEO)', office: 'Dubai HQ', group: 'emt' },
  { id: 'm02', name: 'Nadia Al-Hashimi', initials: 'NH', role: 'HR Director (HRD)', office: 'Dubai HQ', group: 'emt' },
  { id: 'm03', name: 'Tariq Al-Mansoor', initials: 'TM', role: 'Chief Financial Officer (CFO)', office: 'Dubai HQ', group: 'emt' },
  { id: 'm04', name: 'Elena Rostova', initials: 'ER', role: 'Chief Operating Officer (COO)', office: 'Dubai HQ', group: 'emt' },
  { id: 'm05', name: 'Daniel Mercer', initials: 'DM', role: 'Commercial Director', office: 'Dubai HQ', group: 'smt' },
  { id: 'm06', name: 'Samir Haddad', initials: 'SH', role: 'Regional Security Director', office: 'MENA', group: 'smt' },
  { id: 'm10', name: 'Jordan Ellis', initials: 'JE', role: 'Director - Americas', office: 'Virginia, USA', group: 'smt' },
  { id: 'm11', name: 'Karim Al-Jabouri', initials: 'KJ', role: 'Country Manager - Iraq', office: 'Baghdad', group: 'smt' },
  { id: 'm12', name: 'David Al-Hassan', initials: 'DH', role: 'Country Manager - Afghanistan', office: 'Kabul', group: 'smt' },
  { id: 'm17', name: 'Vikram Singh', initials: 'VS', role: 'Country Manager - India', office: 'Dehradun', group: 'smt' },
  { id: 'm18', name: 'Prakash Gurung', initials: 'PG', role: 'Country Manager - Nepal', office: 'Lalitpur', group: 'smt' },
  { id: 'm19', name: 'Kyaw Min Thu', initials: 'KT', role: 'Country Manager - Myanmar', office: 'Yangon', group: 'smt' },
  { id: 'm13', name: 'Claire Beaumont', initials: 'CB', role: 'Legal & Compliance Lead', office: 'Dubai HQ', group: 'hkp' },
  { id: 'm14', name: 'Rohan Deshmukh', initials: 'RD', role: 'IT & Systems Manager', office: 'Dubai HQ', group: 'hkp' },
  { id: 'm15', name: 'Hannah Brooks', initials: 'HB', role: 'HQ Operations Coordinator', office: 'Dubai HQ', group: 'hkp' },
  { id: 'm16', name: 'Lina Morales', initials: 'LM', role: 'Logistics & Fleet Lead', office: 'Dubai HQ', group: 'hkp' },
  { id: 'm20', name: 'Yusuf Karimi', initials: 'YK', role: 'Deputy Operations Lead', office: 'Dubai / Kabul', group: 'hkp' },
];

export function buildDefaultPortalLeaves(todayIso: string): LeaveEntry[] {
  const y = Number(todayIso.slice(0, 4));
  const m = Number(todayIso.slice(5, 7)) - 1;
  const maxDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const inMonth = (dayNum: number) =>
    `${y}-${String(m + 1).padStart(2, '0')}-${String(Math.max(1, Math.min(maxDay, dayNum))).padStart(2, '0')}`;
  const nextMonthDate = new Date(Date.UTC(y, m + 1, 4));
  const nextMonthEnd = new Date(Date.UTC(y, m + 1, 11));
  const fmtUtc = (dt: Date) => dt.toISOString().slice(0, 10);

  return [
    {
      id: 'lv01',
      memberId: 'm04',
      start: addDays(todayIso, -1),
      end: addDays(todayIso, 4),
      leaveType: 'annual',
      notes: 'Annual leave plotted in HRIS.',
    },
    {
      id: 'lv02',
      memberId: 'm11',
      start: todayIso,
      end: addDays(todayIso, 6),
      leaveType: 'toil',
      notes: 'Scheduled rotation TOIL.',
    },
    {
      id: 'lv03',
      memberId: 'm03',
      start: inMonth(4),
      end: inMonth(9),
      leaveType: 'business_travel',
      notes: 'Regional client review in Riyadh.',
    },
    {
      id: 'lv04',
      memberId: 'm13',
      start: inMonth(8),
      end: inMonth(12),
      leaveType: 'sick',
      notes: 'Medical recovery.',
    },
    {
      id: 'lv05',
      memberId: 'm12',
      start: inMonth(14),
      end: inMonth(22),
      leaveType: 'toil',
      notes: 'Scheduled R&R break.',
    },
    {
      id: 'lv06',
      memberId: 'm01',
      start: inMonth(18),
      end: inMonth(27),
      leaveType: 'annual',
      notes: 'Executive annual leave.',
    },
    {
      id: 'lv07',
      memberId: 'm02',
      start: inMonth(21),
      end: inMonth(26),
      leaveType: 'public_holiday',
      notes: 'Holiday cover schedule.',
    },
    {
      id: 'lv08',
      memberId: 'm08',
      start: inMonth(22),
      end: inMonth(29),
      leaveType: 'annual',
      notes: 'Family leave.',
    },
    {
      id: 'lv09',
      memberId: 'm15',
      start: inMonth(15),
      end: inMonth(17),
      leaveType: 'business_travel',
      notes: 'Site audit visit.',
    },
    {
      id: 'lv10',
      memberId: 'm16',
      start: fmtUtc(nextMonthDate),
      end: fmtUtc(nextMonthEnd),
      leaveType: 'annual',
      notes: 'Next-month annual leave.',
    },
  ];
}

export const DEFAULT_PROTOTYPE_SETTINGS: PortalSettings = {
  hrdNotificationEmails: ['hrd.demo@idg-security.example', 'hr-ops.demo@idg-security.example'],
  notifyOnCreate: true,
  notifyOnUpdate: true,
  notifyOnDelete: true,
  notifyOnAdminPlot: false,
  notifyOnHrisImport: true,
};

export function buildDefaultPrototypeAccounts(): ManagedUserSummary[] {
  return [
    {
      userId: 'demo-u1',
      email: 'hrd.admin@idg-security.example',
      role: 'admin',
      memberId: null,
      isActive: true,
    },
    {
      userId: 'demo-u2',
      email: 'n.alhashimi@idg-security.example',
      role: 'admin',
      memberId: 'm02',
      isActive: true,
    },
    {
      userId: 'demo-u3',
      email: 'm.vance@idg-security.example',
      role: 'member',
      memberId: 'm01',
      isActive: true,
    },
    {
      userId: 'demo-u4',
      email: 'e.rostova@idg-security.example',
      role: 'member',
      memberId: 'm04',
      isActive: true,
    },
    {
      userId: 'demo-u5',
      email: 'g.whitfield@idg-security.example',
      role: 'member',
      memberId: 'm07',
      isActive: true,
    },
  ];
}

export function buildDefaultPrototypeAuditLogs(todayIso: string): AuditLogEntry[] {
  const base = new Date(`${todayIso}T09:30:00.000Z`).getTime();
  const hoursAgo = (h: number) => new Date(base - h * 3600_000).toISOString();

  return [
    {
      id: 'aud-1',
      actorEmail: 'hrd.admin@idg-security.example',
      summary: 'Imported 4 leadership leave entries from HRIS CSV (DD/MM/YYYY)',
      createdAt: hoursAgo(1),
    },
    {
      id: 'aud-2',
      actorEmail: 'e.rostova@idg-security.example',
      summary: 'Plotted Annual Leave for Elena Rostova (auto-notify preview queued for HRD)',
      createdAt: hoursAgo(4),
    },
    {
      id: 'aud-3',
      actorEmail: 'n.alhashimi@idg-security.example',
      summary: 'Updated Auto-Notify recipients (hrd.demo@idg-security.example)',
      createdAt: hoursAgo(18),
    },
    {
      id: 'aud-4',
      actorEmail: 'm.vance@idg-security.example',
      summary: 'Plotted Executive Annual Leave for Marcus Vance',
      createdAt: hoursAgo(26),
    },
    {
      id: 'aud-5',
      actorEmail: 'hrd.admin@idg-security.example',
      summary: 'Invited portal login for g.whitfield@idg-security.example (Leadership)',
      createdAt: hoursAgo(44),
    },
    {
      id: 'aud-6',
      actorEmail: 'hrd.admin@idg-security.example',
      summary: 'Updated roster profile for Tariq Al-Mansoor (EMT · Dubai HQ)',
      createdAt: hoursAgo(62),
    },
    {
      id: 'aud-7',
      actorEmail: 'hrd.admin@idg-security.example',
      summary: 'Initialized sample IDG Shared Calendar Portal prototype data',
      createdAt: hoursAgo(96),
    },
  ];
}
