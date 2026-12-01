import { describe, expect, it } from 'vitest';
import {
  addDays,
  calendarDaysInclusive,
  countWeekdaysInclusive,
  dateRange,
  getShortName,
  isDate,
  isoWeekNumber,
  parseFlexibleDate,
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

  it('computes ISO week numbers and readable ranges', () => {
    expect(isoWeekNumber('2026-11-30')).toBe(49);
    expect(dateRange('2026-12-04', '2026-12-09')).toBe('Dec 4 - 9');
    expect(dateRange('2026-11-30', '2026-12-05')).toBe('Nov 30 - Dec 5');
  });

  it('parses international DMY slash dates by default and MDY when requested', () => {
    expect(parseFlexibleDate('05/12/2026', 'DMY')).toBe('2026-12-05');
    expect(parseFlexibleDate('05/12/2026', 'MDY')).toBe('2026-05-12');
    expect(parseFlexibleDate('2026-12-18', 'DMY')).toBe('2026-12-18');
  });

  it('formats compact names cleanly', () => {
    expect(getShortName('Karim Al-Jabouri')).toBe('K. Al-Jabouri');
    expect(getShortName('Marcus Vance')).toBe('M. Vance');
  });
});
