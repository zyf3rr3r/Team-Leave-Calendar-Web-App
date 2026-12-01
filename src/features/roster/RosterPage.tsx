import { Button } from '@fluentui/react-components';
import { useEffect, useState } from 'react';
import { Empty, GroupTag, PageHeader, Person } from '../../components/ui';
import type { LeaveEntry, RosterMember } from '../../domain/models';

export function RosterPage({
  roster,
  leaves,
  isAdmin,
  onAddMember,
  onEditMember,
  onRemoveMember,
}: {
  roster: RosterMember[];
  leaves: LeaveEntry[];
  isAdmin: boolean;
  onAddMember: () => void;
  onEditMember: (member: RosterMember) => void;
  onRemoveMember: (member: RosterMember) => void;
}) {
  const [armedRemoveId, setArmedRemoveId] = useState<string | null>(null);

  useEffect(() => {
    if (!armedRemoveId) return;
    const timer = window.setTimeout(() => setArmedRemoveId(null), 4000);
    return () => window.clearTimeout(timer);
  }, [armedRemoveId]);

  return (
    <>
      <PageHeader
        title="Top 20 Roster"
        subtitle="Preselected Executive Management Team, Non-Executive Directors, and Key HQ Personnel."
        actionLabel={isAdmin ? 'Add Member' : undefined}
        onAction={isAdmin ? onAddMember : undefined}
      />

      <div className="table-panel">
        <div className="table-scroll">
          {roster.length ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Role / Title</th>
                  <th scope="col">Group</th>
                  <th scope="col">Office</th>
                  {isAdmin && <th scope="col">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {roster.map((member) => {
                  const isArmed = armedRemoveId === member.id;
                  const leaveCount = leaves.filter((l) => l.memberId === member.id).length;
                  const removeLabel = isArmed
                    ? `Confirm?${leaveCount ? ` (${leaveCount})` : ''}`
                    : 'Remove';

                  return (
                    <tr key={member.id}>
                      <td>
                        <Person member={member} />
                      </td>
                      <td>{member.role}</td>
                      <td>
                        <GroupTag group={member.group} />
                      </td>
                      <td>{member.office}</td>
                      {isAdmin && (
                        <td>
                          <div className="upload-row">
                            <Button size="small" onClick={() => onEditMember(member)}>
                              Edit
                            </Button>
                            <Button
                              size="small"
                              className={isArmed ? 'btn-danger-armed' : 'btn-danger-soft'}
                              onClick={() => {
                                if (!isArmed) {
                                  setArmedRemoveId(member.id);
                                  return;
                                }
                                setArmedRemoveId(null);
                                onRemoveMember(member);
                              }}
                            >
                              {removeLabel}
                            </Button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <Empty title="No roster members configured">
              Unlock HQ Admin and add members to track their leaves.
            </Empty>
          )}
        </div>
        <div className="table-footer">
          <span>{roster.length} preselected members</span>
          <span className="footer-right-note">
            {isAdmin
              ? 'HQ Admin unlocked: you can add, edit, or remove roster members'
              : 'Unlock HQ Admin to edit roster'}
          </span>
        </div>
      </div>
    </>
  );
}
