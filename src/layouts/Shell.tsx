import { Button } from '@fluentui/react-components';
import {
  ArrowUploadRegular,
  CalendarLtrRegular,
  DarkThemeRegular,
  DocumentTextRegular,
  PeopleTeamRegular,
  ShieldCheckmarkRegular,
  WeatherSunnyRegular,
} from '@fluentui/react-icons';
import type { ReactNode } from 'react';
import type { Screen, ThemeMode } from '../domain/models';

const navigation = [
  { id: 'calendar', label: 'Leave Calendar', mobileLabel: 'Calendar', Icon: CalendarLtrRegular },
  { id: 'roster', label: 'Leadership Roster', mobileLabel: 'Roster', Icon: PeopleTeamRegular },
  { id: 'admin', label: 'HRIS Import', mobileLabel: 'HRIS Import', Icon: ArrowUploadRegular },
  { id: 'reports', label: 'Reports', mobileLabel: 'Reports', Icon: DocumentTextRegular },
] as const;

export function Shell({
  screen,
  navigate,
  isAdmin,
  toggleAdmin,
  rosterCount,
  theme,
  cycleTheme,
  children,
}: {
  screen: Screen;
  navigate: (screen: Screen) => void;
  isAdmin: boolean;
  toggleAdmin: () => void;
  rosterCount: number;
  theme: ThemeMode;
  cycleTheme: () => void;
  children: ReactNode;
}) {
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
          <span className="brand-mark" aria-hidden>
            <ShieldCheckmarkRegular />
          </span>
          <span>IDG Employee Portal</span>
        </div>
        <div className="top-controls">
          <span className={`access-pill${isAdmin ? ' is-admin' : ''}`}>
            {isAdmin ? 'HQ Admin' : 'View-Only (SMT)'}
          </span>
          <Button size="small" onClick={toggleAdmin}>
            {isAdmin ? 'Lock Admin' : 'HQ Admin'}
          </Button>
          <Button
            size="small"
            appearance="subtle"
            icon={theme === 'dark' ? <WeatherSunnyRegular /> : <DarkThemeRegular />}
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
            {id === 'reports' && <span className="nav-tag">Phase 2</span>}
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
        {children}
      </main>
    </div>
  );
}
