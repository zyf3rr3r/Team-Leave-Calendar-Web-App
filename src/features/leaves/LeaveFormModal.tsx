import { Button, Field, Input, Select, Textarea } from '@fluentui/react-components';
import { useState, type FormEvent } from 'react';
import { Modal, Notice } from '../../components/ui';
import { calendarDaysInclusive, countWeekdaysInclusive, isDate } from '../../domain/dates';
import {
  GROUP_LABELS,
  GROUP_ORDER,
  LEAVE_TYPE_LABELS,
  LEAVE_TYPE_ORDER,
  type LeaveEntry,
  type LeaveType,
  type RosterMember,
} from '../../domain/models';

export function LeaveFormModal({
  roster,
  existingLeaves,
  editing,
  initialStart,
  initialEnd,
  lockedMemberId,
  close,
  onSave,
}: {
  roster: RosterMember[];
  existingLeaves: LeaveEntry[];
  editing?: LeaveEntry;
  initialStart: string;
  initialEnd: string;
  lockedMemberId?: string;
  close: () => void;
  onSave: (entry: {
    id?: string;
    memberId: string;
    start: string;
    end: string;
    leaveType: LeaveType;
    notes: string;
  }) => void;
}) {
  const defaultMemberId = lockedMemberId ?? editing?.memberId ?? roster[0]?.id ?? '';
  const [memberId, setMemberId] = useState(defaultMemberId);
  const [leaveType, setLeaveType] = useState<LeaveType>(editing?.leaveType ?? 'annual');
  const [start, setStart] = useState(editing?.start ?? initialStart);
  const [end, setEnd] = useState(editing?.end ?? initialEnd);
  const [notes, setNotes] = useState(editing?.notes ?? '');
  const [errors, setErrors] = useState<{ member?: string; start?: string; end?: string }>({});

  const calDays = calendarDaysInclusive(start, end);
  const workDays = countWeekdaysInclusive(start, end);

  const selectedMember = roster.find((m) => m.id === memberId);
  const overlappingNames: string[] = [];
  let hasSameMemberOverlap = false;
  if (calDays > 0) {
    const seen = new Set<string>();
    for (const leave of existingLeaves) {
      if (leave.id === editing?.id) continue;
      if (leave.start <= end && leave.end >= start) {
        if (leave.memberId === memberId) {
          hasSameMemberOverlap = true;
          continue;
        }
        if (!seen.has(leave.memberId)) {
          const m = roster.find((r) => r.id === leave.memberId);
          if (m) {
            seen.add(m.id);
            overlappingNames.push(m.name);
          }
        }
      }
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: { member?: string; start?: string; end?: string } = {};

    if (!memberId || !roster.some((m) => m.id === memberId)) {
      nextErrors.member = 'Please select a roster member.';
    }
    if (!isDate(start)) {
      nextErrors.start = 'Please enter a valid start date.';
    }
    if (!isDate(end)) {
      nextErrors.end = 'Please enter a valid end date.';
    } else if (isDate(start) && end < start) {
      nextErrors.end = 'End date must be on or after the start date.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});

    onSave({
      id: editing?.id,
      memberId,
      start,
      end,
      leaveType,
      notes: notes.trim(),
    });
  }

  return (
    <Modal
      title={editing ? 'Edit Plotted Leave' : 'Plot Leave'}
      close={close}
      actions={
        <>
          <Button onClick={close}>Cancel</Button>
          <Button appearance="primary" type="submit" form="portal-leave-form">
            {editing ? 'Save Changes' : 'Save Leave'}
          </Button>
        </>
      }
    >
      <form id="portal-leave-form" className="stacked-form" onSubmit={handleSubmit} noValidate>
        <Field
          label="Roster Member"
          required
          validationState={errors.member ? 'error' : undefined}
          validationMessage={errors.member}
          hint={lockedMemberId ? 'Self-service mode: plotting for your own profile.' : undefined}
        >
          <Select
            value={memberId}
            disabled={Boolean(lockedMemberId)}
            onChange={(_, data) => setMemberId(data.value)}
          >
            {GROUP_ORDER.map((groupKey) => {
              const members = roster.filter((m) => m.group === groupKey);
              if (!members.length) return null;
              return (
                <optgroup key={groupKey} label={GROUP_LABELS[groupKey]}>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.initials} · {m.name} ({m.role})
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </Select>
        </Field>

        <Field label="Leave Classification" required>
          <Select
            value={leaveType}
            onChange={(_, data) => setLeaveType(data.value as LeaveType)}
          >
            {LEAVE_TYPE_ORDER.map((typeKey) => (
              <option key={typeKey} value={typeKey}>
                {LEAVE_TYPE_LABELS[typeKey]}
              </option>
            ))}
          </Select>
        </Field>

        <div className="form-columns">
          <Field
            label="Start Date"
            required
            validationState={errors.start ? 'error' : undefined}
            validationMessage={errors.start}
          >
            <Input
              type="date"
              value={start}
              onChange={(_, data) => {
                setStart(data.value);
                if (end && end < data.value) setEnd(data.value);
              }}
            />
          </Field>

          <Field
            label="End Date"
            required
            validationState={errors.end ? 'error' : undefined}
            validationMessage={errors.end}
          >
            <Input type="date" value={end} onChange={(_, data) => setEnd(data.value)} />
          </Field>
        </div>

        {calDays > 0 && (
          <div className="duration-summary">
            <strong>
              {calDays} calendar {calDays === 1 ? 'day' : 'days'} ({workDays}{' '}
              {workDays === 1 ? 'weekday' : 'weekdays'})
            </strong>
          </div>
        )}

        <Field label="Note (Optional)">
          <Textarea
            rows={2}
            value={notes}
            placeholder="Optional note (e.g. flight schedule, holiday cover)"
            onChange={(_, data) => setNotes(data.value)}
          />
        </Field>

        {hasSameMemberOverlap && (
          <div role="status">
            <Notice intent="warning">
              Heads-up: {selectedMember?.name ?? 'This member'} already has plotted leave
              overlapping these dates.
            </Notice>
          </div>
        )}

        {overlappingNames.length > 0 && (
          <div role="status">
            <Notice intent="warning">
              Heads-up: Also on leave during these dates: {overlappingNames.join(', ')}.
            </Notice>
          </div>
        )}
      </form>
    </Modal>
  );
}
