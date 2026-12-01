import { describe, expect, it } from 'vitest';
import { PORTAL_DEFAULT_ROSTER } from '../mocks/seed';
import { analyzeHrisCsv, buildMonthExportCsv, csvSafeCell } from './csv';

describe('domain/csv', () => {
  it('neutralizes CSV spreadsheet formula prefixes', () => {
    expect(csvSafeCell('=CMD()')).toBe('"\'=CMD()"');
    expect(csvSafeCell('+123')).toBe('"\'+123"');
    expect(csvSafeCell('Normal Note')).toBe('"Normal Note"');
  });

  it('matches normalized hyphenated names and reports unmatched names explicitly', () => {
    const csv = [
      'Name,Start Date,End Date,Notes',
      'Nadia Al Hashimi,10/12/2026,14/12/2026,HRIS Export',
      'John Unknown,10/12/2026,12/12/2026,Not in roster',
    ].join('\n');

    const res = analyzeHrisCsv(csv, PORTAL_DEFAULT_ROSTER, [], 'DMY');
    expect(res.matched).toHaveLength(1);
    expect(res.matched[0]?.memberId).toBe('m02');
    expect(res.matched[0]?.start).toBe('2026-12-10');
    expect(res.matched[0]?.end).toBe('2026-12-14');
    expect(res.unmatchedNames).toEqual(['John Unknown']);
    expect(res.skippedNotInRoster).toBe(1);
  });

  it('builds monthly CSV export with matching rows', () => {
    const { content, count } = buildMonthExportCsv(
      PORTAL_DEFAULT_ROSTER,
      [{ id: 'lv1', memberId: 'm01', start: '2026-12-18', end: '2026-12-22', notes: 'Annual' }],
      2026,
      11,
    );
    expect(count).toBe(1);
    expect(content).toContain('Marcus Vance');
    expect(content).toContain('Executive Management');
  });
});
