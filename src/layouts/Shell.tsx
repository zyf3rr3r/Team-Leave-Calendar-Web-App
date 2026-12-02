import { Button } from '@fluentui/react-components';
import {
  ArrowUploadRegular,
  CalendarLtrRegular,
  DismissRegular,
  NavigationRegular,
  PeopleTeamRegular,
  SignOutRegular,
} from '@fluentui/react-icons';
import { useEffect, useState, type ReactNode } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import type { AuthSession, Screen } from '../domain/models';

const navigation = [
  { id: 'calendar', label: 'Leave Calendar', Icon: CalendarLtrRegular },
  { id: 'roster', label: 'Leadership Roster', Icon: PeopleTeamRegular },
  { id: 'admin', label: 'HRIS & Admin', Icon: ArrowUploadRegular },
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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const isAdmin = session.role === 'admin';
  const allowed = navigation.filter((item) => item.id !== 'admin' || isAdmin);
  const identityLabel = isAdmin ? 'HQ Admin' : session.label;

  useEffect(() => {
    if (!mobileNavOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMobileNavOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileNavOpen]);

  function handleNavigate(next: Screen) {
    navigate(next);
    setMobileNavOpen(false);
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="top-bar">
        <div className="top-bar-left">
          <Button
            size="small"
            className="top-bar-btn mobile-menu-btn"
            icon={<NavigationRegular />}
            aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileNavOpen}
            aria-controls="portal-side-nav"
            onClick={() => setMobileNavOpen((open) => !open)}
          />
          <div className="wordmark">
            <BrandLogo size={36} onDark />
            <div className="wordmark-text">
              <span className="wordmark-title">IDG Shared Calendar Portal</span>
              <small className="wordmark-sub">Leadership Operations</small>
            </div>
          </div>
        </div>
        <div className="top-controls">
          <span className={`access-pill${isAdmin ? ' is-admin' : ''}`}>{identityLabel}</span>
        </div>
      </header>

      {mobileNavOpen && (
        <div
          className="mobile-nav-backdrop"
          aria-hidden="true"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <nav
        id="portal-side-nav"
        className={`side-nav${mobileNavOpen ? ' is-open' : ''}`}
        aria-label="Portal workspace"
      >
        <div className="side-nav-mobile-head">
          <div className="side-nav-mobile-brand">
            <BrandLogo size={30} onDark />
            <div>
              <strong>IDG Security</strong>
              <small>{identityLabel}</small>
            </div>
          </div>
          <Button
            size="small"
            className="top-bar-btn side-nav-close-btn"
            icon={<DismissRegular />}
            aria-label="Close navigation menu"
            onClick={() => setMobileNavOpen(false)}
          />
        </div>

        <div className="side-nav-label">Workspace</div>
        {allowed.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className="nav-item"
            aria-current={screen === id ? 'page' : undefined}
            onClick={() => handleNavigate(id)}
          >
            <Icon aria-hidden />
            <span>{label}</span>
            {id === 'roster' && <span className="nav-count">{rosterCount}</span>}
          </button>
        ))}
        <div className="side-nav-footer">
          <button
            type="button"
            className="side-nav-signout"
            onClick={() => {
              setMobileNavOpen(false);
              onSignOut();
            }}
          >
            <SignOutRegular aria-hidden />
            <span>Sign Out</span>
          </button>
          <div className="side-nav-brand-meta">
            <span>IDG Security</span>
            <small>Dubai HQ · Global</small>
          </div>
        </div>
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
