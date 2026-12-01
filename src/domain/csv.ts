import { calendarDaysInclusive, parseFlexibleDate } from './dates';
import { GROUP_LABELS, type CsvDateFormat, type LeaveEntry, type RosterMember } from './models';

export interface ParsedCsvRow {
  memberId: string;
  memberName: string;
  start: string;
  end: string;
  notes: string;
}

export interface CsvImportAnalysis {
  matched: ParsedCsvRow[];
  unmatchedNames: string[];
  skippedNotInRoster: number;
  skippedInvalid: number;
  skippedDuplicate: number;
  error?: string;
}

export function parseCsvText(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r') {
      // Skip CR
    } else if (ch === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((cell) => cell !== '')) rows.push(row);
  return rows;
}

export function normalizeName(name: string): string {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[-_.,]+/g, ' ')
    .replace(/\s+/g, ' ');
}

export function matchRosterMember(rawName: string, roster: RosterMember[]): RosterMember | null {
  const clean = normalizeName(rawName);
  if (!clean) return null;
  const exact = roster.find((m) => normalizeName(m.name) === clean);
  if (exact) return exact;
  const partial = roster.filter((m) => {
    const n = normalizeName(m.name);
    return n.includes(clean) || clean.includes(n);
  });
  return partial.length === 1 ? partial[0] : null;
}

export function analyzeHrisCsv(
  rawText: string,
  roster: RosterMember[],
  existingLeaves: LeaveEntry[],
  dateFormat: CsvDateFormat,
): CsvImportAnalysis {
  const text = rawText.replace(/^\uFEFF/, '');
  const rows = parseCsvText(text);
  if (rows.length < 2) {
    return {
      matched: [],
      unmatchedNames: [],
      skippedNotInRoster: 0,
      skippedInvalid: 0,
      skippedDuplicate: 0,
      error: 'Could not read CSV. Make sure it has a header row and at least one leave row.',
    };
  }

  const headers = rows[0].map((h) => h.toLowerCase());
  const nameIdx = headers.findIndex(
    (h) => h.includes('name') || h.includes('employee') || h.includes('staff'),
  );
  const startIdx = headers.findIndex((h) => h.includes('start') || h.includes('from'));
  const endIdx = headers.findIndex((h) => h.includes('end') || h.includes('to'));
  const noteIdx = headers.findIndex(
    (h) => h.includes('note') || h.includes('remark') || h.includes('reason'),
  );

  if (nameIdx === -1 || startIdx === -1 || endIdx === -1) {
    return {
      matched: [],
      unmatchedNames: [],
      skippedNotInRoster: 0,
      skippedInvalid: 0,
      skippedDuplicate: 0,
      error: 'Missing required columns. Expected headers including Name, Start Date, and End Date.',
    };
  }

  const matched: ParsedCsvRow[] = [];
  const unmatchedNames: string[] = [];
  const unmatchedSet = new Set<string>();
  let skippedNotInRoster = 0;
  let skippedInvalid = 0;
  let skippedDuplicate = 0;

  const existingKeys = new Set(existingLeaves.map((l) => `${l.memberId}|${l.start}|${l.end}`));

  for (let i = 1; i < rows.length; i += 1) {
    const cols = rows[i];
    const rawName = String(cols[nameIdx] ?? '').trim();
    const member = matchRosterMember(rawName, roster);
    if (!member) {
      skippedNotInRoster += 1;
      if (rawName && !unmatchedSet.has(rawName)) {
        unmatchedSet.add(rawName);
        unmatchedNames.push(rawName);
      }
      continue;
    }
    const start = parseFlexibleDate(cols[startIdx] ?? '', dateFormat);
    const end = parseFlexibleDate(cols[endIdx] ?? '', dateFormat);
    if (!start || !end || end < start) {
      skippedInvalid += 1;
      continue;
    }
    const key = `${member.id}|${start}|${end}`;
    if (existingKeys.has(key)) {
      skippedDuplicate += 1;
      continue;
    }
    existingKeys.add(key);
    matched.push({
      memberId: member.id,
      memberName: member.name,
      start,
      end,
      notes: noteIdx !== -1 ? String(cols[noteIdx] ?? '').trim() : '',
    });
  }

  return {
    matched,
    unmatchedNames,
    skippedNotInRoster,
    skippedInvalid,
    skippedDuplicate,
  };
}

export function csvSafeCell(value: string | number): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function buildMonthExportCsv(
  roster: RosterMember[],
  leaves: LeaveEntry[],
  year: number,
  monthIndex: number,
): { content: string; count: number } {
  const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
  const monthStartIso = `${monthPrefix}-01`;
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const monthEndIso = `${monthPrefix}-${String(lastDay).padStart(2, '0')}`;
  const memberMap = new Map(roster.map((m) => [m.id, m]));

  const rows = leaves
    .filter((l) => l.end >= monthStartIso && l.start <= monthEndIso)
    .sort((a, b) => a.start.localeCompare(b.start));

  const header = ['Name', 'Role', 'Group', 'Start Date', 'End Date', 'Calendar Days', 'Notes'];
  const lines = [header.map(csvSafeCell).join(',')];

  for (const leave of rows) {
    const member = memberMap.get(leave.memberId);
    if (!member) continue;
    lines.push(
      [
        member.name,
        member.role,
        GROUP_LABELS[member.group],
        leave.start,
        leave.end,
        calendarDaysInclusive(leave.start, leave.end),
        leave.notes,
      ]
        .map(csvSafeCell)
        .join(','),
    );
  }

  return { content: '\uFEFF' + lines.join('\r\n'), count: rows.length };
}
