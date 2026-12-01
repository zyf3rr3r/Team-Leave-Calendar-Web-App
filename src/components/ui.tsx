import { Avatar, Button, MessageBar, MessageBarBody } from '@fluentui/react-components';
import { AddRegular } from '@fluentui/react-icons';
import type { ReactNode } from 'react';
import { GROUP_LABELS, type LeadershipGroup, type RosterMember } from '../domain/models';

export { Modal, Panel } from './Panel';

export function tierClass(group: LeadershipGroup): string {
  if (group === 'exec') return 'tier-exec';
  if (group === 'directors') return 'tier-directors';
  return 'tier-hq';
}

export function Person({
  member,
  secondary,
}: {
  member?: RosterMember;
  secondary?: string;
}) {
  const name = member?.name ?? 'Unknown member';
  const tier = member ? tierClass(member.group) : 'tier-hq';
  return (
    <span className="person">
      <Avatar name={name} className={`tier-avatar ${tier}`} size={32} aria-hidden />
      <span>
        <strong>{name}</strong>
        {secondary && <small>{secondary}</small>}
      </span>
    </span>
  );
}

export function GroupTag({ group }: { group: LeadershipGroup }) {
  return <span className={`group-tag ${tierClass(group)}`}>{GROUP_LABELS[group]}</span>;
}

export function PageHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actionLabel && onAction && (
        <Button appearance="primary" icon={<AddRegular />} onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </header>
  );
}

export function Empty({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty">
      <strong>{title}</strong>
      {children && <p>{children}</p>}
    </div>
  );
}

export function Notice({
  children,
  intent = 'error',
}: {
  children: ReactNode;
  intent?: 'error' | 'warning' | 'success' | 'info';
}) {
  return (
    <MessageBar intent={intent}>
      <MessageBarBody>{children}</MessageBarBody>
    </MessageBar>
  );
}
