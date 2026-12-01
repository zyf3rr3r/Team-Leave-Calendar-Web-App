import { Button, Field, Input, Select } from '@fluentui/react-components';
import { useState, type FormEvent } from 'react';
import { Modal } from '../../components/ui';
import {
  deriveInitials,
  GROUP_LABELS,
  GROUP_ORDER,
  normalizeInitials,
  type LeadershipGroup,
  type RosterMember,
} from '../../domain/models';

export function MemberFormModal({
  editing,
  close,
  onSave,
}: {
  editing?: RosterMember;
  close: () => void;
  onSave: (member: {
    id?: string;
    name: string;
    initials: string;
    role: string;
    group: LeadershipGroup;
    office: string;
  }) => void;
}) {
  const [name, setName] = useState(editing?.name ?? '');
  const [initials, setInitials] = useState(editing?.initials ?? '');
  const [initialsTouched, setInitialsTouched] = useState(Boolean(editing?.initials));
  const [role, setRole] = useState(editing?.role ?? '');
  const [group, setGroup] = useState<LeadershipGroup>(editing?.group ?? 'hkp');
  const [office, setOffice] = useState(editing?.office ?? 'Dubai HQ');
  const [errorField, setErrorField] = useState<'name' | 'role' | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  function handleNameChange(value: string) {
    setName(value);
    if (!initialsTouched) {
      setInitials(value.trim() ? deriveInitials(value) : '');
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrorField(null);
    setErrorMessage('');
    if (!name.trim()) {
      setErrorField('name');
      setErrorMessage('Full name is required.');
      return;
    }
    if (!role.trim()) {
      setErrorField('role');
      setErrorMessage('Role / Title is required.');
      return;
    }
    const cleanName = name.trim();
    onSave({
      id: editing?.id,
      name: cleanName,
      initials: normalizeInitials(initials, cleanName),
      role: role.trim(),
      group,
      office: office.trim() || 'Dubai HQ',
    });
  }

  return (
    <Modal
      title={editing ? 'Edit Roster Member' : 'Add Roster Member'}
      close={close}
      actions={
        <>
          <Button onClick={close}>Cancel</Button>
          <Button appearance="primary" type="submit" form="portal-member-form">
            {editing ? 'Save Changes' : 'Add Member'}
          </Button>
        </>
      }
    >
      <form id="portal-member-form" className="stacked-form" onSubmit={handleSubmit} noValidate>
        <div className="form-columns-name">
          <Field
            label="Full Name"
            required
            validationState={errorField === 'name' ? 'error' : undefined}
            validationMessage={errorField === 'name' ? errorMessage : undefined}
          >
            <Input
              value={name}
              placeholder="e.g. Marcus Vance"
              autoFocus
              onChange={(_, data) => handleNameChange(data.value)}
            />
          </Field>

          <Field label="2-Letter Code" hint="Shown on calendar bars">
            <Input
              value={initials}
              maxLength={2}
              placeholder="MV"
              onChange={(_, data) => {
                setInitialsTouched(true);
                setInitials(data.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 2));
              }}
            />
          </Field>
        </div>

        <Field
          label="Role / Title"
          required
          validationState={errorField === 'role' ? 'error' : undefined}
          validationMessage={errorField === 'role' ? errorMessage : undefined}
        >
          <Input
            value={role}
            placeholder="e.g. Non-Executive Director"
            onChange={(_, data) => setRole(data.value)}
          />
        </Field>

        <div className="form-columns">
          <Field label="Group">
            <Select
              value={group}
              onChange={(_, data) => setGroup(data.value as LeadershipGroup)}
            >
              {GROUP_ORDER.map((key) => (
                <option key={key} value={key}>
                  {GROUP_LABELS[key]}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Office / Location">
            <Input
              value={office}
              placeholder="e.g. Dubai HQ"
              onChange={(_, data) => setOffice(data.value)}
            />
          </Field>
        </div>
      </form>
    </Modal>
  );
}
