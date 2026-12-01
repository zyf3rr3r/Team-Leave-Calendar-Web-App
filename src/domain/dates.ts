import type { CsvDateFormat } from './models';

const DAY = 86_400_000;

function utcDate(value: string) {
  return new Date(`${value}T00:00:00.000Z`);
}

export function formatLocalIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const date = utcDate(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function addDays(value: string, amount: number): string {
  return new Date(utcDate(value).getTime() + amount * DAY).toISOString().slice(0, 10);
}

export function calendarDaysInclusive(start: string, end: string): number {
  if (!isDate(start) || !isDate(end) || end < start) return 0;
  return Math.round((utcDate(end).getTime() - utcDate(start).getTime()) / DAY) + 1;
}

export function countWeekdaysInclusive(start: string, end: string): number {
  if (!isDate(start) || !isDate(end) || end < start) return 0;
  let count = 0;
  const total = calendarDaysInclusive(start, end);
  for (let i = 0; i < total; i += 1) {
    const dow = weekday(addDays(start, i));
    if (dow !== 0 && dow !== 6) count += 1;
  }
  return count;
}

export function weekday(value: string): number {
  return utcDate(value).getUTCDay();
}

export function weekStart(value: string): string {
  return addDays(value, -((weekday(value) + 6) % 7));
}

export function isoWeekNumber(value: string): number {
  const dt = utcDate(value);
  const dayNum = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
  return Math.ceil(((dt.getTime() - yearStart.getTime()) / DAY + 1) / 7);
}

export function formatDate(value: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(utcDate(value));
}

export function shortDate(value: string): string {
  return formatDate(value, { month: 'short', day: 'numeric' });
}

export function dateRange(start: string, end: string): string {
  if (start === end) return shortDate(start);
  if (start.slice(0, 7) === end.slice(0, 7)) {
    const mon = formatDate(start, { month: 'short' });
    return `${mon} ${Number(start.slice(8, 10))} - ${Number(end.slice(8, 10))}`;
  }
  return start.slice(0, 4) === end.slice(0, 4)
    ? `${shortDate(start)} - ${shortDate(end)}`
    : `${shortDate(start)}, ${start.slice(0, 4)} - ${shortDate(end)}, ${end.slice(0, 4)}`;
}

export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

export function parseFlexibleDate(raw: string, formatPref: CsvDateFormat = 'DMY'): string | null {
  const str = String(raw || '').trim();
  if (!str) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return isDate(str) ? str : null;
  }
  const ymdSlash = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(str);
  if (ymdSlash) {
    const iso = `${ymdSlash[1]}-${ymdSlash[2].padStart(2, '0')}-${ymdSlash[3].padStart(2, '0')}`;
    return isDate(iso) ? iso : null;
  }
  const slash = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(str);
  if (slash) {
    const p1 = Number(slash[1]);
    const p2 = Number(slash[2]);
    const y = Number(slash[3]);
    let day: number;
    let month: number;
    if (formatPref === 'MDY') {
      month = p1;
      day = p2;
      if (p1 > 12 && p2 <= 12) {
        day = p1;
        month = p2;
      }
    } else {
      day = p1;
      month = p2;
      if (p2 > 12 && p1 <= 12) {
        month = p1;
        day = p2;
      }
    }
    const iso = `${y}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return isDate(iso) ? iso : null;
  }
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    return formatLocalIso(parsed);
  }
  return null;
}

export function getShortName(name: string): string {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length <= 1) return parts[0] ?? '';
  return `${parts[0][0]}. ${parts[parts.length - 1]}`;
}
