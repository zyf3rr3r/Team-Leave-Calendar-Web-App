import { Button } from '@fluentui/react-components';
import {
  ArrowUploadRegular,
  CalendarLtrRegular,
  DarkThemeRegular,
  PeopleTeamRegular,
  SignOutRegular,
  WeatherSunnyRegular,
} from '@fluentui/react-icons';
import type { ReactNode } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import type { AuthSession, Screen, ThemeMode } from '../domain/models';

const navigation = [
  { id: 'calendar', label: 'Leave Calendar', mobileLabel: 'Calendar', Icon: CalendarLtrRegular },
  { id: 'roster', label: 'Leadership Roster', mobileLabel: 'Roster', Icon: PeopleTeamRegular },
  { id: 'admin', label: 'HRIS Import', mobileLabel: 'HRIS Import', Icon: ArrowUploadRegular },
] as const;

export function Shell({
  screen,
  navigate,
  session,
  onSignOut,
  rosterCount,
  theme,
  cycleTheme,
  children,
}: {
  screen: Screen;
  navigate: (screen: Screen) => void;
  session: AuthSession;
  onSignOut: () => void;
  rosterCount: number;
  theme: ThemeMode;
  cycleTheme: () => void;
  children: ReactNode;
}) {
  const isAdmin = session.role === 'admin';
  const allowed = navigation.filter((item) => item.id !== 'admin' || isAdmin);
  const nextThemeLabel =
    theme === 'light'
      ? 'Switch to dark theme'
      : theme === 'dark'
        ? 'Switch to high contrast theme'
        : 'Switch to light theme';

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="top-bar">
        <div className="wordmark">
          <BrandLogo size={38} />
          <span>IDG Shared Calendar Portal</span>
        </div>
        <div className="top-controls">
          <span className={`access-pill${isAdmin ? ' is-admin' : ''}`}>
            {isAdmin ? 'HQ Admin' : session.label}
          </span>
          <Button
            size="small"
            icon={<SignOutRegular />}
            onClick={onSignOut}
          >
            Sign Out
          </Button>
          <Button
            size="small"
            appearance="secondary"
            className="theme-toggle-btn"
            style={{ color: theme === 'dark' ? '#ffffff' : 'var(--ink)' }}
            icon={
              theme === 'dark' ? (
                <WeatherSunnyRegular style={{ color: '#ffffff' }} />
              ) : (
                <DarkThemeRegular />
              )
            }
            aria-label={nextThemeLabel}
            title="Cycle theme (Light / Dark / High Contrast)"
            onClick={cycleTheme}
          />
        </div>
      </header>

      <nav className="side-nav" aria-label="Portal workspace">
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
        <div className="prototype-banner" role="note">
          <span className="prototype-badge">Prototype</span>
          <span>
            Early preview for reviewing layout, leadership groups, and leave plotting. Data here
            uses sample names saved in your browser; the final visual design, real logins, and
            shared database will be built for production.
          </span>
        </div>
        {children}
      </main>
    </div>
  );
}
