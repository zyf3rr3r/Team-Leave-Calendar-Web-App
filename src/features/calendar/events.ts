import type { EventInput } from '@fullcalendar/core';
import { addDays, dateRange } from '../../domain/dates';
import {
  LEAVE_TYPE_LABELS,
  type LeaveEntry,
  type RosterMember,
} from '../../domain/models';

export function portalCalendarEvents(leaves: LeaveEntry[], roster: RosterMember[]): EventInput[] {
  const memberMap = new Map(roster.map((m) => [m.id, m]));
  return leaves.flatMap((leave) => {
    const member = memberMap.get(leave.memberId);
    if (!member) return [];
    const typeSlug = leave.leaveType.replace('_', '-');
    return [
      {
        id: leave.id,
        start: leave.start,
        end: addDays(leave.end, 1),
        allDay: true,
        interactive: true,
        title: `${member.initials} · ${member.name}`,
        className: `event-leave-${typeSlug}`,
        extendedProps: {
          leaveId: leave.id,
          leaveType: leave.leaveType,
          leaveTypeLabel: LEAVE_TYPE_LABELS[leave.leaveType],
          memberName: member.name,
          memberInitials: member.initials,
          memberRole: member.role,
          rangeLabel: dateRange(leave.start, leave.end),
        },
      },
    ];
  });
}
