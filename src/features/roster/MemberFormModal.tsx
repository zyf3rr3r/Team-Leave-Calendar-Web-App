import { Button, Field, Input, Select } from '@fluentui/react-components';
import { useState, type FormEvent } from 'react';
import { Modal } from '../../components/ui';
import { GROUP_LABELS, GROUP_ORDER, type LeadershipGroup, type RosterMember } from '../../domain/models';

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
    role: string;
    group: LeadershipGroup;
    office: string;
  }) => void;
}) {
  const [name, setName] = useState(editing?.name ?? '');
  const [role, setRole] = useState(editing?.role ?? '');
  const [group, setGroup] = useState<LeadershipGroup>(editing?.group ?? 'hq');
  const [office, setOffice] = useState(editing?.office ?? 'Dubai HQ');
  const [errorField, setErrorField] = useState<'name' | 'role' | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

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
    onSave({
      id: editing?.id,
      name: name.trim(),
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
            onChange={(_, data) => setName(data.value)}
          />
        </Field>

        <Field
          label="Role / Title"
          required
          validationState={errorField === 'role' ? 'error' : undefined}
          validationMessage={errorField === 'role' ? errorMessage : undefined}
        >
          <Input
            value={role}
            placeholder="e.g. Chief Executive Officer"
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
