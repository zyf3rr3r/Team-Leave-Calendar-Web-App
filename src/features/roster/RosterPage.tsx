import { Button, Input, Select } from '@fluentui/react-components';
import { useEffect, useState } from 'react';
import { Empty, GroupTag, PageHeader, Person } from '../../components/ui';
import type { LeadershipGroup, LeaveEntry, RosterMember } from '../../domain/models';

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
  const [filterGroup, setFilterGroup] = useState<'all' | LeadershipGroup>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!armedRemoveId) return;
    const timer = window.setTimeout(() => setArmedRemoveId(null), 4000);
    return () => window.clearTimeout(timer);
  }, [armedRemoveId]);

  const filteredRoster = roster.filter((member) => {
    if (filterGroup !== 'all' && member.group !== filterGroup) return false;
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const hay = `${member.name} ${member.role} ${member.office}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const hasFilters = filterGroup !== 'all' || searchQuery.trim() !== '';

  return (
    <>
      <PageHeader
        title="Leadership Roster"
        subtitle="Executive Management Team, Non-Executive Directors, and Key HQ Personnel."
        actionLabel={isAdmin ? 'Add Member' : undefined}
        onAction={isAdmin ? onAddMember : undefined}
      />

      <div className="table-panel">
        {roster.length > 0 && (
          <div className="calendar-filters">
            <div className="filter-controls">
              <Select
                size="small"
                aria-label="Filter roster by leadership group"
                value={filterGroup}
                onChange={(_, data) => setFilterGroup(data.value as 'all' | LeadershipGroup)}
              >
                <option value="all">All Leadership</option>
                <option value="exec">Executive Management</option>
                <option value="directors">Non-Executive Directors</option>
                <option value="hq">Key HQ Personnel</option>
              </Select>

              <Input
                size="small"
                type="search"
                aria-label="Search roster name, role, or office"
                placeholder="Search name, role, or office..."
                value={searchQuery}
                onChange={(_, data) => setSearchQuery(data.value)}
              />

              {hasFilters && (
                <Button
                  size="small"
                  onClick={() => {
                    setFilterGroup('all');
                    setSearchQuery('');
                  }}
                >
                  Clear
                </Button>
              )}
            </div>
            <span className="muted">
              Showing {filteredRoster.length} of {roster.length}
            </span>
          </div>
        )}

        <div className="table-scroll">
          {filteredRoster.length ? (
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
                {filteredRoster.map((member) => {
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
            <Empty title={hasFilters ? 'No matching members' : 'No roster members configured'}>
              {hasFilters
                ? 'Try clearing the leadership group filter or search query.'
                : 'Unlock HQ Admin and add members to track their leaves.'}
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
