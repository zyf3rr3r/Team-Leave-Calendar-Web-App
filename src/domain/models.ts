export type LeadershipGroup = 'exec' | 'directors' | 'hq';

export type ThemeMode = 'light' | 'dark' | 'contrast';

export type CalendarViewMode = 'month' | 'week' | 'timeline' | 'agenda';

export type Screen = 'calendar' | 'roster' | 'admin' | 'reports';

export type CsvDateFormat = 'DMY' | 'MDY' | 'AUTO';

export const GROUP_LABELS: Record<LeadershipGroup, string> = {
  exec: 'Executive Management',
  directors: 'Non-Executive Directors',
  hq: 'Key HQ Personnel',
};

export const GROUP_SHORT_LABELS: Record<LeadershipGroup, string> = {
  exec: 'Exec',
  directors: 'Directors',
  hq: 'Key HQ',
};

export const GROUP_ORDER: LeadershipGroup[] = ['exec', 'directors', 'hq'];

export interface RosterMember {
  id: string;
  name: string;
  role: string;
  office: string;
  group: LeadershipGroup;
}

export interface LeaveEntry {
  id: string;
  memberId: string;
  start: string;
  end: string;
  notes: string;
}

export interface PortalSnapshot {
  roster: RosterMember[];
  leaves: LeaveEntry[];
  lastSyncAt: string;
}
