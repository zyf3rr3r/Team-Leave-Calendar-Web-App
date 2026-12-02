import { Button } from '@fluentui/react-components';
import {
  ArrowUploadRegular,
  CalendarLtrRegular,
  PeopleTeamRegular,
  SignOutRegular,
} from '@fluentui/react-icons';
import type { ReactNode } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import type { AuthSession, Screen } from '../domain/models';

const navigation = [
  { id: 'calendar', label: 'Leave Calendar', mobileLabel: 'Calendar', Icon: CalendarLtrRegular },
  { id: 'roster', label: 'Leadership Roster', mobileLabel: 'Roster', Icon: PeopleTeamRegular },
  { id: 'admin', label: 'HRIS & Admin', mobileLabel: 'Admin', Icon: ArrowUploadRegular },
] as const;

export function Shell({
  screen,
  navigate,
  session,
  onSignOut,
  rosterCount,
  children,
}: {
  screen: Screen;
  navigate: (screen: Screen) => void;
  session: AuthSession;
  onSignOut: () => void;
  rosterCount: number;
  children: ReactNode;
}) {
  const isAdmin = session.role === 'admin';
  const allowed = navigation.filter((item) => item.id !== 'admin' || isAdmin);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="top-bar">
        <div className="wordmark">
          <BrandLogo size={36} onDark />
          <div className="wordmark-text">
            <span className="wordmark-title">IDG Shared Calendar Portal</span>
            <small className="wordmark-sub">Leadership Operations</small>
          </div>
        </div>
        <div className="top-controls">
          <span className={`access-pill${isAdmin ? ' is-admin' : ''}`}>
            {isAdmin ? 'HQ Admin' : session.label}
          </span>
          <Button
            size="small"
            className="top-bar-btn"
            icon={<SignOutRegular />}
            aria-label="Sign Out"
            onClick={onSignOut}
          >
            <span className="signout-label">Sign Out</span>
          </Button>
        </div>
      </header>

      <nav className="side-nav" aria-label="Portal workspace">
        <div className="side-nav-label">Workspace</div>
        {allowed.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className="nav-item"
            aria-current={screen === id ? 'page' : undefined}
            onClick={() => navigate(id)}
          >
            <Icon aria-hidden />
            <span>{label}</span>
            {id === 'roster' && <span className="nav-count">{rosterCount}</span>}
          </button>
        ))}
        <div className="side-nav-footer">
          <span>IDG Security</span>
          <small>Dubai HQ · Global</small>
        </div>
      </nav>

      <nav className="mobile-nav" aria-label="Portal workspace">
        {allowed.map(({ id, mobileLabel }) => (
          <button
            key={id}
            type="button"
            className="mobile-tab"
            aria-current={screen === id ? 'page' : undefined}
            onClick={() => navigate(id)}
          >
            {mobileLabel}
          </button>
        ))}
      </nav>

      <main className="workspace" id="main-content" tabIndex={-1}>
        {children}
        <div className="prototype-banner" role="note">
          <span className="prototype-badge">Prototype</span>
          <span>
            Interactive browser preview using sample names saved locally in your browser. No
            backend database or credentials are connected.
          </span>
        </div>
      </main>
    </div>
  );
}
