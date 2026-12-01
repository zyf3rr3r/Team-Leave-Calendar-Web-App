import { addDays } from '../domain/dates';
import type { LeaveEntry, RosterMember } from '../domain/models';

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
