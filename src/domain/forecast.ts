import { addDays, calendarDaysInclusive, isDate } from './dates';
import type { LeaveEntry, RosterMember } from './models';

export interface UpcomingLeaveForecastItem {
  leave: LeaveEntry;
  member: RosterMember;
  daysUntilStart: number;
}

/**
 * Returns leaves starting within the next `windowDays` after `referenceIso`
 * (exclusive of `referenceIso` itself so members already listed under "On Leave"
 * are not duplicated in the Upcoming Leave Forecast section).
 */
export function buildUpcomingLeaveForecast(
  leaves: LeaveEntry[],
  roster: RosterMember[],
  referenceIso: string,
  windowDays = 7,
): UpcomingLeaveForecastItem[] {
  if (!isDate(referenceIso) || windowDays < 1) return [];

  const windowStart = addDays(referenceIso, 1);
  const windowEnd = addDays(referenceIso, windowDays);
  const memberMap = new Map(roster.map((m) => [m.id, m]));

  const upcoming: UpcomingLeaveForecastItem[] = [];

  for (const leave of leaves) {
    if (leave.start < windowStart || leave.start > windowEnd) continue;
    const member = memberMap.get(leave.memberId);
    if (!member) continue;
    const daysUntilStart = Math.max(1, calendarDaysInclusive(referenceIso, leave.start) - 1);
    upcoming.push({ leave, member, daysUntilStart });
  }

  upcoming.sort((a, b) => {
    const startCmp = a.leave.start.localeCompare(b.leave.start);
    if (startCmp !== 0) return startCmp;
    return a.member.name.localeCompare(b.member.name);
  });

  return upcoming;
}
