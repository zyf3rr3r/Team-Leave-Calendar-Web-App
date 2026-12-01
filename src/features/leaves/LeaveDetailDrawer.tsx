import { Button } from '@fluentui/react-components';
import { useEffect, useState } from 'react';
import { LeaveTypeTag, Panel } from '../../components/ui';
import { calendarDaysInclusive, countWeekdaysInclusive, dateRange } from '../../domain/dates';
import { GROUP_LABELS, type LeaveEntry, type RosterMember } from '../../domain/models';

export function LeaveDetailDrawer({
  leave,
  member,
  canEdit,
  close,
  onEdit,
  onDelete,
}: {
  leave: LeaveEntry;
  member: RosterMember;
  canEdit: boolean;
  close: () => void;
  onEdit: (leave: LeaveEntry) => void;
  onDelete: (leave: LeaveEntry) => void;
}) {
  const [armedDelete, setArmedDelete] = useState(false);

  useEffect(() => {
    if (!armedDelete) return;
    const timer = window.setTimeout(() => setArmedDelete(false), 4000);
    return () => window.clearTimeout(timer);
  }, [armedDelete]);

  const calDays = calendarDaysInclusive(leave.start, leave.end);
  const workDays = countWeekdaysInclusive(leave.start, leave.end);

  return (
    <Panel
      title={`${member.initials} · ${member.name}`}
      subtitle={`${member.role} · ${member.office}`}
      close={close}
      footer={
        canEdit ? (
          <>
            <Button appearance="primary" onClick={() => onEdit(leave)}>
              Edit Leave
            </Button>
            <Button
              appearance="secondary"
              className={armedDelete ? 'btn-danger-armed' : 'btn-danger-soft'}
              onClick={() => {
                if (!armedDelete) {
                  setArmedDelete(true);
                  return;
                }
                onDelete(leave);
              }}
            >
              {armedDelete ? 'Confirm Delete' : 'Delete'}
            </Button>
          </>
        ) : undefined
      }
    >
      <dl className="request-facts">
        <div>
          <dt>Member</dt>
          <dd>
            {member.name} ({member.initials})
          </dd>
        </div>
        <div>
          <dt>Group</dt>
          <dd>{GROUP_LABELS[member.group]}</dd>
        </div>
        <div>
          <dt>Classification</dt>
          <dd>
            <LeaveTypeTag leaveType={leave.leaveType} />
          </dd>
        </div>
        <div>
          <dt>Dates</dt>
          <dd>{dateRange(leave.start, leave.end)}</dd>
        </div>
        <div>
          <dt>Duration</dt>
          <dd>
            {calDays} calendar {calDays === 1 ? 'day' : 'days'} ({workDays}{' '}
            {workDays === 1 ? 'weekday' : 'weekdays'})
          </dd>
        </div>
        {leave.notes && (
          <div>
            <dt>Note</dt>
            <dd>{leave.notes}</dd>
          </div>
        )}
      </dl>
    </Panel>
  );
}
