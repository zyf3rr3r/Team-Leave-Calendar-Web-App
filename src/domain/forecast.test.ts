import { describe, expect, it } from 'vitest';
import { buildUpcomingLeaveForecast } from './forecast';
import type { LeaveEntry, RosterMember } from './models';

const roster: RosterMember[] = [
  {
    id: 'm1',
    name: 'Graham Whitfield',
    initials: 'GW',
    role: 'Chairman of the Board',
    office: 'London / Dubai',
    group: 'bod',
  },
  {
    id: 'm2',
    name: 'Marcus Vance',
    initials: 'MV',
    role: 'Chief Executive Officer (CEO)',
    office: 'Dubai HQ',
    group: 'emt',
  },
  {
    id: 'm3',
    name: 'Nadia Al-Hashimi',
    initials: 'NH',
    role: 'HR Director (HRD)',
    office: 'Dubai HQ',
    group: 'emt',
  },
];

describe('buildUpcomingLeaveForecast', () => {
  it('returns leaves starting 1 to 7 days after the reference date and excludes ongoing or day-8 leaves', () => {
    const leaves: LeaveEntry[] = [
      // Already active on reference day (should be excluded from upcoming forecast)
      {
        id: 'l-active',
        memberId: 'm1',
        start: '2026-12-01',
        end: '2026-12-05',
        leaveType: 'annual',
        notes: '',
      },
      // Starts on reference day (already in On Leave, excluded from forecast)
      {
        id: 'l-today',
        memberId: 'm2',
        start: '2026-12-02',
        end: '2026-12-04',
        leaveType: 'sick',
        notes: '',
      },
      // Starts tomorrow (+1 day -> included)
      {
        id: 'l-plus1',
        memberId: 'm3',
        start: '2026-12-03',
        end: '2026-12-06',
        leaveType: 'business_travel',
        notes: '',
      },
      // Starts in 7 days (+7 days -> included)
      {
        id: 'l-plus7',
        memberId: 'm1',
        start: '2026-12-09',
        end: '2026-12-12',
        leaveType: 'annual',
        notes: '',
      },
      // Starts in 8 days (+8 days -> excluded)
      {
        id: 'l-plus8',
        memberId: 'm2',
        start: '2026-12-10',
        end: '2026-12-14',
        leaveType: 'toil',
        notes: '',
      },
    ];

    const result = buildUpcomingLeaveForecast(leaves, roster, '2026-12-02', 7);
    expect(result.map((item) => item.leave.id)).toEqual(['l-plus1', 'l-plus7']);
    expect(result[0].daysUntilStart).toBe(1);
    expect(result[1].daysUntilStart).toBe(7);
  });

  it('handles year rollover cleanly and sorts ties alphabetically by member name', () => {
    const leaves: LeaveEntry[] = [
      {
        id: 'l-marcus',
        memberId: 'm2',
        start: '2027-01-02',
        end: '2027-01-05',
        leaveType: 'annual',
        notes: '',
      },
      {
        id: 'l-graham',
        memberId: 'm1',
        start: '2027-01-02',
        end: '2027-01-04',
        leaveType: 'public_holiday',
        notes: '',
      },
    ];

    const result = buildUpcomingLeaveForecast(leaves, roster, '2026-12-28', 7);
    expect(result.map((item) => item.member.initials)).toEqual(['GW', 'MV']);
    expect(result[0].daysUntilStart).toBe(5);
  });
});
