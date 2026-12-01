import { describe, expect, it } from 'vitest';
import { sanitizeSnapshot } from '../services/portal-storage';
import { deriveInitials, parseLeaveType } from './models';
import {
  addDays,
  calendarDaysInclusive,
  countWeekdaysInclusive,
  dateRange,
  getShortName,
  isDate,
  isoWeekNumber,
  parseFlexibleDate,
  weekStart,
} from './dates';

describe('domain/dates', () => {
  it('validates ISO dates accurately', () => {
    expect(isDate('2026-12-01')).toBe(true);
    expect(isDate('2026-02-29')).toBe(false);
    expect(isDate('2026-13-01')).toBe(false);
  });

  it('adds days and calculates inclusive durations', () => {
    expect(addDays('2026-12-01', 4)).toBe('2026-12-05');
    expect(calendarDaysInclusive('2026-11-30', '2026-12-05')).toBe(6);
    expect(countWeekdaysInclusive('2026-11-30', '2026-12-05')).toBe(5);
  });

  it('computes Sunday weekStart, ISO week numbers, and readable ranges', () => {
    expect(weekStart('2026-12-01')).toBe('2026-11-29');
    expect(weekStart('2026-11-29')).toBe('2026-11-29');
    expect(isoWeekNumber('2026-11-30')).toBe(49);
    expect(dateRange('2026-12-04', '2026-12-09')).toBe('Dec 4 - 9');
    expect(dateRange('2026-11-30', '2026-12-05')).toBe('Nov 30 - Dec 5');
  });

  it('parses international DMY slash dates by default and MDY when requested', () => {
    expect(parseFlexibleDate('05/12/2026', 'DMY')).toBe('2026-12-05');
    expect(parseFlexibleDate('05/12/2026', 'MDY')).toBe('2026-05-12');
    expect(parseFlexibleDate('2026-12-18', 'DMY')).toBe('2026-12-18');
  });

  it('formats compact names, 2-letter initials, and leave classifications cleanly', () => {
    expect(getShortName('Karim Al-Jabouri')).toBe('K. Al-Jabouri');
    expect(getShortName('Marcus Vance')).toBe('M. Vance');
    expect(deriveInitials('Marcus Vance')).toBe('MV');
    expect(deriveInitials('Nadia Al-Hashimi')).toBe('NH');
    expect(deriveInitials('Élodie Lefèvre')).toBe('EL');
    expect(deriveInitials('José García')).toBe('JG');
    expect(deriveInitials('Øystein Lind')).toBe('OL');
    expect(parseLeaveType('Sick Leave')).toBe('sick');
    expect(parseLeaveType('Business Travel')).toBe('business_travel');
    expect(parseLeaveType('Time Off in Lieu (TOIL)')).toBe('toil');
    expect(parseLeaveType('Public Holiday / Holiday Cover')).toBe('public_holiday');
    expect(parseLeaveType('')).toBe('annual');
  });

  it('sanitizes whitespace-only roster names and duplicate member IDs', () => {
    const clean = sanitizeSnapshot({
      roster: [
        { id: 'm1', name: '   ', role: 'CEO', office: 'Dubai HQ', group: 'emt' },
        { id: 'm2', name: 'Marcus Vance', role: 'CEO', office: 'Dubai HQ', group: 'emt' },
        { id: 'm2', name: 'Duplicate ID', role: 'CFO', office: 'Dubai HQ', group: 'emt' },
      ],
      leaves: [],
    });
    expect(clean?.roster).toHaveLength(1);
    expect(clean?.roster[0]?.name).toBe('Marcus Vance');
  });
});
