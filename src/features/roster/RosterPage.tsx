import { Button, Input, Select } from '@fluentui/react-components';
import { useEffect, useState } from 'react';
import { Empty, GroupTag, PageHeader, Person } from '../../components/ui';
import {
  GROUP_LABELS,
  GROUP_ORDER,
  type LeadershipGroup,
  type LeaveEntry,
  type RosterMember,
} from '../../domain/models';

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
      const hay = `${member.name} ${member.initials} ${member.role} ${member.office}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const hasFilters = filterGroup !== 'all' || searchQuery.trim() !== '';

  return (
    <>
      <PageHeader
        title="Leadership Roster"
        subtitle="Board of Directors (BOD), Executive Management Team (EMT), Senior Management Team (SMT), and HQ Key Personnel (HKP)."
        actionLabel={isAdmin ? 'Add Member' : undefined}
        onAction={isAdmin ? onAddMember : undefined}
      />

      <div className="table-panel">
        {roster.length > 0 && (
          <div className="roster-filters">
            <div className="filter-controls">
              <Select
                size="small"
                aria-label="Filter roster by leadership group"
                value={filterGroup}
                onChange={(_, data) => setFilterGroup(data.value as 'all' | LeadershipGroup)}
              >
                <option value="all">All Leadership</option>
                {GROUP_ORDER.map((groupKey) => (
                  <option key={groupKey} value={groupKey}>
                    {GROUP_LABELS[groupKey]}
                  </option>
                ))}
              </Select>

              <Input
                size="small"
                type="search"
                aria-label="Search roster name, code, role, or office"
                placeholder="Search name, code, role, or office..."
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

        <div className="table-scroll" tabIndex={0} role="region" aria-label="Leadership roster table">
          {filteredRoster.length ? (
            <table className="data-table mobile-cards">
              <thead>
                <tr>
                  <th scope="col">Code</th>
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
                      <td data-label="Code">
                        <span className="code-badge">{member.initials}</span>
                      </td>
                      <td data-label="Name" className="roster-name-cell mobile-card-primary">
                        <Person member={member} />
                      </td>
                      <td data-label="Role">{member.role}</td>
                      <td data-label="Group">
                        <GroupTag group={member.group} />
                      </td>
                      <td data-label="Office">{member.office}</td>
                      {isAdmin && (
                        <td className="mobile-card-actions">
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
                : 'Sign in as HQ Admin and add members to track their leaves.'}
              {hasFilters && (
                <div className="empty-actions">
                  <Button
                    size="small"
                    onClick={() => {
                      setFilterGroup('all');
                      setSearchQuery('');
                    }}
                  >
                    Clear filters
                  </Button>
                </div>
              )}
            </Empty>
          )}
        </div>
        <div className="table-footer">
          <span>{roster.length} leadership members</span>
          <span className="footer-right-note">
            {isAdmin
              ? 'HQ Admin active: you can add, edit, or remove roster members'
              : 'Sign in as HQ Admin to edit the roster'}
          </span>
        </div>
      </div>
    </>
  );
}
