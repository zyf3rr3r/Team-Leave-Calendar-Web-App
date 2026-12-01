import type { EventInput } from '@fullcalendar/core';
import { addDays, dateRange } from '../../domain/dates';
import type { LeaveEntry, RosterMember } from '../../domain/models';

export function portalCalendarEvents(leaves: LeaveEntry[], roster: RosterMember[]): EventInput[] {
  const memberMap = new Map(roster.map((m) => [m.id, m]));
  return leaves.flatMap((leave) => {
    const member = memberMap.get(leave.memberId);
    if (!member) return [];
    return [
      {
        id: leave.id,
        start: leave.start,
        end: addDays(leave.end, 1),
        allDay: true,
        interactive: true,
        title: member.name,
        className: `event-tier-${member.group}`,
        extendedProps: {
          leaveId: leave.id,
          memberName: member.name,
          memberRole: member.role,
          rangeLabel: dateRange(leave.start, leave.end),
        },
      },
    ];
  });
}
