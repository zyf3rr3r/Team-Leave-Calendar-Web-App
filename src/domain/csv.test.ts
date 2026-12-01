import { describe, expect, it } from 'vitest';
import { PORTAL_DEFAULT_ROSTER } from '../mocks/seed';
import { analyzeHrisCsv, buildMonthExportCsv, csvSafeCell } from './csv';

describe('domain/csv', () => {
  it('neutralizes CSV spreadsheet formula prefixes', () => {
    expect(csvSafeCell('=CMD()')).toBe('"\'=CMD()"');
    expect(csvSafeCell('+123')).toBe('"\'+123"');
    expect(csvSafeCell('Normal Note')).toBe('"Normal Note"');
  });

  it('matches normalized hyphenated names, 2-letter codes, and leave classifications', () => {
    const csv = [
      'Name,Classification,Start Date,End Date,Notes',
      'Nadia Al Hashimi,Business Travel,10/12/2026,14/12/2026,HRIS Export',
      'MV,TOIL,15/12/2026,17/12/2026,Rotation',
      'John Unknown,Sick Leave,10/12/2026,12/12/2026,Not in roster',
    ].join('\n');

    const res = analyzeHrisCsv(csv, PORTAL_DEFAULT_ROSTER, [], 'DMY');
    expect(res.matched).toHaveLength(2);
    expect(res.matched[0]?.memberId).toBe('m02');
    expect(res.matched[0]?.leaveType).toBe('business_travel');
    expect(res.matched[0]?.start).toBe('2026-12-10');
    expect(res.matched[0]?.end).toBe('2026-12-14');
    expect(res.matched[1]?.memberId).toBe('m01');
    expect(res.matched[1]?.leaveType).toBe('toil');
    expect(res.unmatchedNames).toEqual(['John Unknown']);
    expect(res.skippedNotInRoster).toBe(1);
  });

  it('builds monthly CSV export with code, group, and classification columns', () => {
    const { content, count } = buildMonthExportCsv(
      PORTAL_DEFAULT_ROSTER,
      [
        {
          id: 'lv1',
          memberId: 'm01',
          start: '2026-12-18',
          end: '2026-12-22',
          leaveType: 'annual',
          notes: 'Annual',
        },
      ],
      2026,
      11,
    );
    expect(count).toBe(1);
    expect(content).toContain('"MV"');
    expect(content).toContain('Marcus Vance');
    expect(content).toContain('Executive Management Team (EMT)');
    expect(content).toContain('Annual Leave');
  });

  it('does not confuse HRIS columns like Director, Pending Status, Total Days, or Vendor with Start/End Date', () => {
    const csv = [
      'Employee Name,Director,Pending Status,Total Days,Vendor,Start Date,End Date',
      'Marcus Vance,Yes,Approved,5,Acme,10/12/2026,14/12/2026',
    ].join('\n');

    const res = analyzeHrisCsv(csv, PORTAL_DEFAULT_ROSTER, [], 'DMY');
    expect(res.error).toBeUndefined();
    expect(res.matched).toHaveLength(1);
    expect(res.matched[0]?.start).toBe('2026-12-10');
    expect(res.matched[0]?.end).toBe('2026-12-14');
  });
});
