import { Button, Field, Input, Select } from '@fluentui/react-components';
import { DarkThemeRegular, WeatherSunnyRegular } from '@fluentui/react-icons';
import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { BrandLogo } from '../../components/BrandLogo';
import {
  GROUP_LABELS,
  GROUP_ORDER,
  type AuthSession,
  type RosterMember,
  type ThemeMode,
} from '../../domain/models';
import { DEFAULT_MEMBER_PASSCODE, DEFAULT_PIN } from '../../services/portal-storage';

type LoginMode = 'member' | 'admin';

export function LoginPage({
  roster,
  expectedAdminPin,
  theme,
  cycleTheme,
  onLogin,
}: {
  roster: RosterMember[];
  expectedAdminPin: string;
  theme: ThemeMode;
  cycleTheme: () => void;
  onLogin: (session: AuthSession) => void;
}) {
  const [mode, setMode] = useState<LoginMode>('member');
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [passcode, setPasscode] = useState('');
  const [adminPin, setAdminPin] = useState('');
  const [errorField, setErrorField] = useState<'member' | 'passcode' | 'pin' | null>(null);
  const [error, setError] = useState('');

  const memberTabRef = useRef<HTMLButtonElement>(null);
  const adminTabRef = useRef<HTMLButtonElement>(null);

  const isDefaultPin = expectedAdminPin === DEFAULT_PIN;
  const nextThemeLabel =
    theme === 'light'
      ? 'Switch to dark theme'
      : theme === 'dark'
        ? 'Switch to high contrast theme'
        : 'Switch to light theme';

  function switchMode(next: LoginMode) {
    setMode(next);
    setError('');
    setErrorField(null);
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const next: LoginMode = mode === 'member' ? 'admin' : 'member';
      switchMode(next);
      if (next === 'admin') adminTabRef.current?.focus();
      else memberTabRef.current?.focus();
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setErrorField(null);

    if (mode === 'admin') {
      if (adminPin.trim() !== expectedAdminPin) {
        setErrorField('pin');
        setError(
          isDefaultPin
            ? 'Incorrect HQ Admin PIN. Try again (demo PIN: 1234).'
            : 'Incorrect HQ Admin PIN. Try again.',
        );
        return;
      }
      onLogin({ role: 'admin', label: 'HQ Admin' });
      return;
    }

    const member = roster.find((m) => m.id === selectedMemberId);
    if (!member) {
      setErrorField('member');
      setError('Please select your name from the Leadership Roster.');
      return;
    }
    if (passcode.trim().toLowerCase() !== DEFAULT_MEMBER_PASSCODE) {
      setErrorField('passcode');
      setError('Incorrect portal passcode. Try again (demo passcode: idg2026).');
      return;
    }
    onLogin({
      role: 'member',
      memberId: member.id,
      label: `${member.initials} · ${member.name}`,
    });
  }

  return (
    <div className="login-shell">
      <div className="login-top-action">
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

      <div className="login-stack">
        <main className="login-card" aria-labelledby="login-heading">
          <div className="login-brand">
            <BrandLogo size={54} />
            <div>
              <h1 id="login-heading">IDG Shared Calendar Portal</h1>
              <p>Leadership leave schedule for BOD, EMT, SMT, and HQ Key Personnel.</p>
            </div>
          </div>

          <div className="login-tabs" role="tablist" aria-label="Sign in role">
            <button
              ref={memberTabRef}
              id="tab-member"
              type="button"
              role="tab"
              className="login-tab"
              aria-selected={mode === 'member'}
              aria-controls="panel-login-form"
              tabIndex={mode === 'member' ? 0 : -1}
              onKeyDown={handleTabKeyDown}
              onClick={() => switchMode('member')}
            >
              Leadership Sign-In
            </button>
            <button
              ref={adminTabRef}
              id="tab-admin"
              type="button"
              role="tab"
              className="login-tab"
              aria-selected={mode === 'admin'}
              aria-controls="panel-login-form"
              tabIndex={mode === 'admin' ? 0 : -1}
              onKeyDown={handleTabKeyDown}
              onClick={() => switchMode('admin')}
            >
              HQ Admin
            </button>
          </div>

          <form
            id="panel-login-form"
            role="tabpanel"
            aria-labelledby={mode === 'member' ? 'tab-member' : 'tab-admin'}
            className="stacked-form"
            onSubmit={handleSubmit}
            noValidate
          >
            {mode === 'member' ? (
              <>
                <Field
                  label="Select Your Name"
                  required
                  validationState={errorField === 'member' ? 'error' : undefined}
                  validationMessage={errorField === 'member' ? error : undefined}
                >
                  <Select
                    value={selectedMemberId}
                    onChange={(_, data) => {
                      setSelectedMemberId(data.value);
                      if (error) {
                        setError('');
                        setErrorField(null);
                      }
                    }}
                  >
                    <option value="" disabled>
                      Select your name...
                    </option>
                    {GROUP_ORDER.map((groupKey) => {
                      const members = roster.filter((m) => m.group === groupKey);
                      if (!members.length) return null;
                      return (
                        <optgroup key={groupKey} label={GROUP_LABELS[groupKey]}>
                          {members.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.initials} · {m.name}
                            </option>
                          ))}
                        </optgroup>
                      );
                    })}
                  </Select>
                </Field>

                <Field
                  label="Portal Passcode"
                  required
                  validationState={errorField === 'passcode' ? 'error' : undefined}
                  validationMessage={errorField === 'passcode' ? error : undefined}
                  hint="Demo passcode: idg2026 (view everyone's calendar and plot your own leaves)"
                >
                  <Input
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter portal passcode"
                    value={passcode}
                    onChange={(_, data) => {
                      setPasscode(data.value);
                      if (error) {
                        setError('');
                        setErrorField(null);
                      }
                    }}
                  />
                </Field>
              </>
            ) : (
              <Field
                label="HQ Admin PIN"
                required
                validationState={errorField === 'pin' ? 'error' : undefined}
                validationMessage={errorField === 'pin' ? error : undefined}
                hint={
                  isDefaultPin
                    ? 'Demo PIN: 1234 (full access to plot any leave, edit roster, and import HRIS CSV)'
                    : 'Full access to plot any leave, edit roster, and import HRIS CSV'
                }
              >
                <Input
                  type="password"
                  autoComplete="off"
                  placeholder={isDefaultPin ? 'Enter PIN (demo: 1234)' : 'Enter HQ Admin PIN'}
                  value={adminPin}
                  autoFocus
                  onChange={(_, data) => {
                    setAdminPin(data.value);
                    if (error) {
                      setError('');
                      setErrorField(null);
                    }
                  }}
                />
              </Field>
            )}

            <Button appearance="primary" type="submit" className="login-submit">
              {mode === 'admin' ? 'Sign In as HQ Admin' : 'Sign In to Calendar'}
            </Button>
          </form>
        </main>

        <div className="prototype-banner prototype-banner-login" role="note">
          <span className="prototype-badge">Prototype</span>
          <span>
            Working preview for reviewing features and layout. Uses sample names stored in your
            browser; final design, real logins, and shared database come in production.
          </span>
        </div>
      </div>
    </div>
  );
}
