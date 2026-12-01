import { addDays } from '../domain/dates';
import type { LeaveEntry, RosterMember } from '../domain/models';

export const PORTAL_DEFAULT_ROSTER: RosterMember[] = [
  { id: 'm01', name: 'Marcus Vance', role: 'Chief Executive Officer (CEO)', office: 'Dubai HQ', group: 'exec' },
  { id: 'm02', name: 'Nadia Al-Hashimi', role: 'HR Director (HRD)', office: 'Dubai HQ', group: 'exec' },
  { id: 'm03', name: 'Tariq Al-Mansoor', role: 'Chief Financial Officer (CFO)', office: 'Dubai HQ', group: 'exec' },
  { id: 'm04', name: 'Elena Rostova', role: 'Chief Operating Officer (COO)', office: 'Dubai HQ', group: 'exec' },
  { id: 'm05', name: 'Daniel Mercer', role: 'Commercial Director', office: 'Dubai HQ', group: 'exec' },
  { id: 'm06', name: 'Samir Haddad', role: 'Regional Security Director', office: 'MENA', group: 'exec' },
  { id: 'm07', name: 'Graham Whitfield', role: 'Non-Executive Director', office: 'London / Dubai', group: 'directors' },
  { id: 'm08', name: 'Owen Gallagher', role: 'Non-Executive Director', office: 'UK / UAE', group: 'directors' },
  { id: 'm09', name: 'Fatima Al-Nuaimi', role: 'Non-Executive Director', office: 'Abu Dhabi', group: 'directors' },
  { id: 'm10', name: 'Jordan Ellis', role: 'Director - Americas', office: 'Virginia, USA', group: 'directors' },
  { id: 'm11', name: 'Karim Al-Jabouri', role: 'Country Manager - Iraq', office: 'Baghdad', group: 'directors' },
  { id: 'm12', name: 'David Al-Hassan', role: 'Country Manager - Afghanistan', office: 'Kabul', group: 'directors' },
  { id: 'm13', name: 'Claire Beaumont', role: 'Legal & Compliance Lead', office: 'Dubai HQ', group: 'hq' },
  { id: 'm14', name: 'Rohan Deshmukh', role: 'IT & Systems Manager', office: 'Dubai HQ', group: 'hq' },
  { id: 'm15', name: 'Hannah Brooks', role: 'HQ Operations Coordinator', office: 'Dubai HQ', group: 'hq' },
  { id: 'm16', name: 'Lina Morales', role: 'Logistics & Fleet Lead', office: 'Dubai HQ', group: 'hq' },
  { id: 'm17', name: 'Vikram Singh', role: 'Country Manager - India', office: 'Dehradun', group: 'hq' },
  { id: 'm18', name: 'Prakash Gurung', role: 'Country Manager - Nepal', office: 'Lalitpur', group: 'hq' },
  { id: 'm19', name: 'Kyaw Min Thu', role: 'Country Manager - Myanmar', office: 'Yangon', group: 'hq' },
  { id: 'm20', name: 'Yusuf Karimi', role: 'Deputy Operations Lead', office: 'Dubai / Kabul', group: 'hq' },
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
      notes: 'Annual leave plotted in HRIS.',
    },
    {
      id: 'lv02',
      memberId: 'm11',
      start: todayIso,
      end: addDays(todayIso, 6),
      notes: 'Scheduled rotation leave.',
    },
    {
      id: 'lv03',
      memberId: 'm03',
      start: inMonth(4),
      end: inMonth(9),
      notes: 'Annual leave.',
    },
    {
      id: 'lv04',
      memberId: 'm13',
      start: inMonth(8),
      end: inMonth(12),
      notes: 'Annual leave.',
    },
    {
      id: 'lv05',
      memberId: 'm12',
      start: inMonth(14),
      end: inMonth(22),
      notes: 'Scheduled R&R break.',
    },
    {
      id: 'lv06',
      memberId: 'm01',
      start: inMonth(18),
      end: inMonth(27),
      notes: 'Executive annual leave.',
    },
    {
      id: 'lv07',
      memberId: 'm02',
      start: inMonth(21),
      end: inMonth(26),
      notes: 'Annual leave.',
    },
    {
      id: 'lv08',
      memberId: 'm08',
      start: inMonth(22),
      end: inMonth(29),
      notes: 'Family leave.',
    },
    {
      id: 'lv09',
      memberId: 'm15',
      start: inMonth(15),
      end: inMonth(17),
      notes: 'Personal leave.',
    },
    {
      id: 'lv10',
      memberId: 'm16',
      start: fmtUtc(nextMonthDate),
      end: fmtUtc(nextMonthEnd),
      notes: 'Next-month annual leave.',
    },
  ];
}
