import {
  Button,
  createDarkTheme,
  createLightTheme,
  FluentProvider,
  teamsHighContrastTheme,
  type BrandVariants,
} from '@fluentui/react-components';
import { useEffect, useState } from 'react';
import { formatLocalIso } from '../domain/dates';
import type {
  AuthSession,
  LeaveEntry,
  LeaveType,
  LeadershipGroup,
  PortalSnapshot,
  RosterMember,
  Screen,
  ThemeMode,
} from '../domain/models';
import { AdminPage } from '../features/admin/AdminPage';
import { LoginPage } from '../features/auth/LoginPage';
import { CalendarPage } from '../features/calendar/CalendarPage';
import { LeaveDetailDrawer } from '../features/leaves/LeaveDetailDrawer';
import { LeaveFormModal } from '../features/leaves/LeaveFormModal';
import { MemberFormModal } from '../features/roster/MemberFormModal';
import { RosterPage } from '../features/roster/RosterPage';
import { Shell } from '../layouts/Shell';
import { buildDefaultPortalLeaves, PORTAL_DEFAULT_ROSTER } from '../mocks/seed';
import {
  getAuthSession,
  getInitialTheme,
  getStoredPin,
  loadPortalData,
  saveAuthSession,
  savePortalData,
  saveThemePreference,
  setStoredPin,
  STORAGE_KEY,
} from '../services/portal-storage';

type Overlay =
  | { kind: 'detail'; leaveId: string }
  | { kind: 'leaveForm'; start: string; end: string; editing?: LeaveEntry }
  | { kind: 'memberForm'; editing?: RosterMember };

const THEME_SEQUENCE: ThemeMode[] = ['light', 'dark', 'contrast'];

const idgBrand: BrandVariants = {
  10: '#021222',
  20: '#041d36',
  30: '#052749',
  40: '#003057',
  50: '#0a4676',
  60: '#10578f',
  70: '#1969a8',
  80: '#247bc0',
  90: '#358fd6',
  100: '#4ea3e6',
  110: '#6bb6ef',
  120: '#8bc8f6',
  130: '#add9fa',
  140: '#cfe9fc',
  150: '#e8f4fe',
  160: '#f4faff',
};

const idgLightTheme = {
  ...createLightTheme(idgBrand),
  colorBrandBackground: '#003057',
  colorBrandBackgroundHover: '#0a4676',
  colorBrandBackgroundPressed: '#052749',
};

const idgDarkTheme = {
  ...createDarkTheme(idgBrand),
  colorBrandBackground: '#1d4ed8',
  colorBrandBackgroundHover: '#1e40af',
  colorBrandBackgroundPressed: '#1e3a8a',
  colorNeutralForegroundOnBrand: '#ffffff',
};

function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function App() {
  const [todayIso] = useState(() => formatLocalIso(new Date()));
  const [snapshot, setSnapshot] = useState<PortalSnapshot>(() => loadPortalData(todayIso));
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [session, setSession] = useState<AuthSession | null>(() => getAuthSession());
  const [screen, setScreen] = useState<Screen>('calendar');
  const [overlay, setOverlay] = useState<Overlay>();
  const [toast, setToast] = useState<{ message: string; undoSnapshot?: PortalSnapshot } | null>(
    null,
  );

  const isAdmin = session?.role === 'admin';
  const currentMemberId = session?.role === 'member' ? session.memberId : undefined;
  const canPlotLeave = Boolean(session);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== null && event.key !== STORAGE_KEY) return;
      const next = loadPortalData(todayIso);
      setSnapshot(next);
      setSession((current) => {
        if (current?.role === 'member' && !next.roster.some((m) => m.id === current.memberId)) {
          saveAuthSession(null);
          return null;
        }
        return current;
      });
      setOverlay((current) => {
        if (current?.kind === 'detail' && !next.leaves.some((l) => l.id === current.leaveId)) {
          return undefined;
        }
        return current;
      });
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [todayIso]);

  useEffect(() => {
    if (!toast) return;
    const ms = toast.undoSnapshot ? 6000 : 3400;
    const timer = window.setTimeout(() => setToast(null), ms);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function commitSnapshot(next: PortalSnapshot, message?: string, undoSnapshot?: PortalSnapshot) {
    setSnapshot(next);
    savePortalData(next);
    if (message) {
      setToast({ message, undoSnapshot });
    }
  }

  function cycleTheme() {
    const next = THEME_SEQUENCE[(THEME_SEQUENCE.indexOf(theme) + 1) % THEME_SEQUENCE.length];
    setTheme(next);
    saveThemePreference(next);
  }

  function handleLogin(nextSession: AuthSession) {
    setSession(nextSession);
    saveAuthSession(nextSession);
    setScreen('calendar');
    setOverlay(undefined);
    setToast({
      message:
        nextSession.role === 'admin'
          ? 'Signed in as HQ Admin.'
          : `Signed in as ${nextSession.label}.`,
    });
  }

  function handleSignOut() {
    setSession(null);
    saveAuthSession(null);
    setScreen('calendar');
    setOverlay(undefined);
    setToast(null);
  }

  function canEditLeave(leave: LeaveEntry): boolean {
    if (isAdmin) return true;
    return Boolean(currentMemberId && leave.memberId === currentMemberId);
  }

  function handleSaveLeave(payload: {
    id?: string;
    memberId: string;
    start: string;
    end: string;
    leaveType: LeaveType;
    notes: string;
  }) {
    const effectiveMemberId = !isAdmin && currentMemberId ? currentMemberId : payload.memberId;
    const member = snapshot.roster.find((m) => m.id === effectiveMemberId);
    const nextLeaves = payload.id
      ? snapshot.leaves.map((l) =>
          l.id === payload.id
            ? {
                id: l.id,
                memberId: effectiveMemberId,
                start: payload.start,
                end: payload.end,
                leaveType: payload.leaveType,
                notes: payload.notes,
              }
            : l,
        )
      : [
          ...snapshot.leaves,
          {
            id: generateId('lv'),
            memberId: effectiveMemberId,
            start: payload.start,
            end: payload.end,
            leaveType: payload.leaveType,
            notes: payload.notes,
          },
        ];

    commitSnapshot(
      { ...snapshot, leaves: nextLeaves },
      payload.id
        ? `Updated leave for ${member?.name ?? 'member'}.`
        : `Plotted leave for ${member?.name ?? 'member'}.`,
    );
    setOverlay(undefined);
  }

  function handleDeleteLeave(leave: LeaveEntry) {
    if (!canEditLeave(leave)) return;
    const prev = {
      roster: snapshot.roster.map((m) => ({ ...m })),
      leaves: snapshot.leaves.map((l) => ({ ...l })),
      lastSyncAt: snapshot.lastSyncAt,
    };
    const member = snapshot.roster.find((m) => m.id === leave.memberId);
    commitSnapshot(
      { ...snapshot, leaves: snapshot.leaves.filter((l) => l.id !== leave.id) },
      `Deleted leave${member ? ` for ${member.name}` : ''}.`,
      prev,
    );
    setOverlay(undefined);
  }

  function handleSaveMember(payload: {
    id?: string;
    name: string;
    initials: string;
    role: string;
    group: LeadershipGroup;
    office: string;
  }) {
    const nextRoster = payload.id
      ? snapshot.roster.map((m) =>
          m.id === payload.id
            ? {
                id: m.id,
                name: payload.name,
                initials: payload.initials,
                role: payload.role,
                group: payload.group,
                office: payload.office,
              }
            : m,
        )
      : [
          ...snapshot.roster,
          {
            id: generateId('m'),
            name: payload.name,
            initials: payload.initials,
            role: payload.role,
            group: payload.group,
            office: payload.office,
          },
        ];

    commitSnapshot(
      { ...snapshot, roster: nextRoster },
      payload.id ? `Updated ${payload.name} on the roster.` : `Added ${payload.name} to the roster.`,
    );
    setOverlay(undefined);
  }

  function handleRemoveMember(member: RosterMember) {
    const prev = {
      roster: snapshot.roster.map((m) => ({ ...m })),
      leaves: snapshot.leaves.map((l) => ({ ...l })),
      lastSyncAt: snapshot.lastSyncAt,
    };
    commitSnapshot(
      {
        ...snapshot,
        roster: snapshot.roster.filter((m) => m.id !== member.id),
        leaves: snapshot.leaves.filter((l) => l.memberId !== member.id),
      },
      `Removed ${member.name} from the roster.`,
      prev,
    );
  }

  const fluentTheme =
    theme === 'dark'
      ? idgDarkTheme
      : theme === 'contrast'
        ? teamsHighContrastTheme
        : idgLightTheme;

  if (!session) {
    return (
      <FluentProvider theme={fluentTheme} className="app-theme" data-theme={theme}>
        <LoginPage
          roster={snapshot.roster}
          expectedAdminPin={getStoredPin()}
          theme={theme}
          cycleTheme={cycleTheme}
          onLogin={handleLogin}
        />
      </FluentProvider>
    );
  }

  const activeScreen = screen === 'admin' && !isAdmin ? 'calendar' : screen;
  const detailLeave =
    overlay?.kind === 'detail'
      ? snapshot.leaves.find((l) => l.id === overlay.leaveId)
      : undefined;
  const detailMember = detailLeave
    ? snapshot.roster.find((m) => m.id === detailLeave.memberId)
    : undefined;

  return (
    <FluentProvider theme={fluentTheme} className="app-theme" data-theme={theme}>
      <Shell
        screen={activeScreen}
        navigate={(next) => {
          setScreen(next === 'admin' && !isAdmin ? 'calendar' : next);
          setOverlay(undefined);
        }}
        session={session}
        onSignOut={handleSignOut}
        rosterCount={snapshot.roster.length}
        theme={theme}
        cycleTheme={cycleTheme}
      >
        {activeScreen === 'calendar' && (
          <CalendarPage
            roster={snapshot.roster}
            leaves={snapshot.leaves}
            todayIso={todayIso}
            lastSyncAt={snapshot.lastSyncAt}
            canPlotLeave={canPlotLeave}
            currentMemberId={currentMemberId}
            modalOpen={Boolean(overlay)}
            openDetail={(leaveId) => setOverlay({ kind: 'detail', leaveId })}
            openPlot={(start = todayIso, end = start) => {
              if (canPlotLeave) setOverlay({ kind: 'leaveForm', start, end });
            }}
          />
        )}

        {activeScreen === 'roster' && (
          <RosterPage
            roster={snapshot.roster}
            leaves={snapshot.leaves}
            isAdmin={isAdmin}
            onAddMember={() => setOverlay({ kind: 'memberForm' })}
            onEditMember={(member) => setOverlay({ kind: 'memberForm', editing: member })}
            onRemoveMember={handleRemoveMember}
          />
        )}

        {activeScreen === 'admin' && isAdmin && (
          <AdminPage
            snapshot={snapshot}
            todayIso={todayIso}
            onConfirmImportCsv={(rows) => {
              const prev = {
                roster: snapshot.roster.map((m) => ({ ...m })),
                leaves: snapshot.leaves.map((l) => ({ ...l })),
                lastSyncAt: snapshot.lastSyncAt,
              };
              const imported = rows.map((row) => ({
                id: generateId('lv'),
                memberId: row.memberId,
                start: row.start,
                end: row.end,
                leaveType: row.leaveType,
                notes: row.notes,
              }));
              const syncStamp = new Date().toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });
              commitSnapshot(
                {
                  ...snapshot,
                  leaves: [...snapshot.leaves, ...imported],
                  lastSyncAt: syncStamp,
                },
                `Imported ${imported.length} leave ${imported.length === 1 ? 'entry' : 'entries'} from HRIS CSV.`,
                prev,
              );
            }}
            onRestoreBackup={(next) => {
              const prev = {
                roster: snapshot.roster.map((m) => ({ ...m })),
                leaves: snapshot.leaves.map((l) => ({ ...l })),
                lastSyncAt: snapshot.lastSyncAt,
              };
              commitSnapshot(
                next,
                `Restored ${next.roster.length} members and ${next.leaves.length} leaves.`,
                prev,
              );
            }}
            onUpdatePin={(nextPin) => {
              setStoredPin(nextPin);
              setToast({ message: 'HQ Admin PIN updated.' });
            }}
            onResetDemo={() => {
              const prev = {
                roster: snapshot.roster.map((m) => ({ ...m })),
                leaves: snapshot.leaves.map((l) => ({ ...l })),
                lastSyncAt: snapshot.lastSyncAt,
              };
              commitSnapshot(
                {
                  roster: PORTAL_DEFAULT_ROSTER.map((m) => ({ ...m })),
                  leaves: buildDefaultPortalLeaves(todayIso),
                  lastSyncAt: '',
                },
                'Demo roster and sample leaves restored.',
                prev,
              );
            }}
            onToast={(message) => setToast({ message })}
          />
        )}

        {overlay?.kind === 'detail' && detailLeave && detailMember && (
          <LeaveDetailDrawer
            leave={detailLeave}
            member={detailMember}
            canEdit={canEditLeave(detailLeave)}
            close={() => setOverlay(undefined)}
            onEdit={(leave) =>
              setOverlay({ kind: 'leaveForm', start: leave.start, end: leave.end, editing: leave })
            }
            onDelete={handleDeleteLeave}
          />
        )}

        {overlay?.kind === 'leaveForm' && canPlotLeave && (
          <LeaveFormModal
            roster={snapshot.roster}
            existingLeaves={snapshot.leaves}
            editing={overlay.editing}
            initialStart={overlay.start}
            initialEnd={overlay.end}
            lockedMemberId={isAdmin ? undefined : currentMemberId}
            close={() => setOverlay(undefined)}
            onSave={handleSaveLeave}
          />
        )}

        {overlay?.kind === 'memberForm' && isAdmin && (
          <MemberFormModal
            editing={overlay.editing}
            close={() => setOverlay(undefined)}
            onSave={handleSaveMember}
          />
        )}
      </Shell>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span>{toast.message}</span>
          {toast.undoSnapshot && (
            <Button
              size="small"
              className="toast-undo"
              onClick={() => {
                if (!toast.undoSnapshot) return;
                commitSnapshot(toast.undoSnapshot, 'Change undone.');
              }}
            >
              Undo
            </Button>
          )}
        </div>
      )}
    </FluentProvider>
  );
}
