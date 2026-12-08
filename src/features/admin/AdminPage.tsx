import { Button, Checkbox, Field, Input, Select } from '@fluentui/react-components';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Empty, Notice, PageHeader } from '../../components/ui';
import {
  analyzeHrisCsv,
  buildMonthExportCsv,
  csvSafeCell,
  type CsvImportAnalysis,
} from '../../domain/csv';
import { dateRange } from '../../domain/dates';
import {
  LEAVE_TYPE_SHORT_LABELS,
  type AuditLogEntry,
  type CsvDateFormat,
  type LeaveEntry,
  type LeaveType,
  type ManagedUserSummary,
  type PortalSettings,
  type PortalSnapshot,
  type RosterMember,
} from '../../domain/models';
import { sanitizeSnapshot } from '../../services/portal-storage';

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function formatAuditTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

type AdminTab = 'hris' | 'accounts' | 'notify' | 'audit';

export function AdminPage({
  snapshot,
  todayIso,
  currentAdminEmail = 'hrd.admin@idg-security.example',
  managedUsers,
  portalSettings,
  auditLogs,
  onUpdateUsers,
  onUpdateSettings,
  onRecordAudit,
  onClearAuditLogs,
  onConfirmImportCsv,
  onRestoreBackup,
  onUpdatePin,
  onResetDemo,
  onToast,
}: {
  snapshot: PortalSnapshot;
  todayIso: string;
  currentAdminEmail?: string;
  managedUsers: ManagedUserSummary[];
  portalSettings: PortalSettings;
  auditLogs: AuditLogEntry[];
  onUpdateUsers: (nextUsers: ManagedUserSummary[], auditMessage?: string) => void;
  onUpdateSettings: (nextSettings: PortalSettings) => void;
  onRecordAudit: (summary: string) => void;
  onClearAuditLogs: () => void;
  onConfirmImportCsv: (
    rows: {
      memberId: string;
      start: string;
      end: string;
      leaveType: LeaveType;
      notes: string;
    }[],
  ) => void;
  onRestoreBackup: (next: PortalSnapshot) => void;
  onUpdatePin: (nextPin: string) => void;
  onResetDemo: () => void;
  onToast: (message: string) => void;
}) {
  const csvInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('hris');
  const [dateFormat, setDateFormat] = useState<CsvDateFormat>('DMY');
  const [exportMonth, setExportMonth] = useState(todayIso.slice(0, 7));
  const [exportMonthError, setExportMonthError] = useState('');
  const [analysis, setAnalysis] = useState<CsvImportAnalysis | null>(null);
  const [isReadingCsv, setIsReadingCsv] = useState(false);
  const [isReadingJson, setIsReadingJson] = useState(false);
  const [pendingRestore, setPendingRestore] = useState<{
    fileName: string;
    snapshot: PortalSnapshot;
  } | null>(null);
  const [armedRestore, setArmedRestore] = useState(false);
  const [jsonError, setJsonError] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [resetArmed, setResetArmed] = useState(false);
  const [clearAuditArmed, setClearAuditArmed] = useState(false);

  // Auto-Notify state (prototype local)
  const [hrdEmailsText, setHrdEmailsText] = useState(() =>
    portalSettings.hrdNotificationEmails.join(', '),
  );
  const [notifyOnCreate, setNotifyOnCreate] = useState(portalSettings.notifyOnCreate);
  const [notifyOnUpdate, setNotifyOnUpdate] = useState(portalSettings.notifyOnUpdate);
  const [notifyOnDelete, setNotifyOnDelete] = useState(portalSettings.notifyOnDelete);
  const [notifyOnAdminPlot, setNotifyOnAdminPlot] = useState(portalSettings.notifyOnAdminPlot);
  const [notifyOnHrisImport, setNotifyOnHrisImport] = useState(portalSettings.notifyOnHrisImport);
  const [settingsFeedback, setSettingsFeedback] = useState<{
    intent: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);

  // Portal Accounts state (prototype local)
  const [inviteMemberId, setInviteMemberId] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'member' | 'admin'>('member');
  const [accountError, setAccountError] = useState('');
  const [armedAccountAction, setArmedAccountAction] = useState<{
    userId: string;
    kind: 'deactivate' | 'demote' | 'delete';
  } | null>(null);
  const [generatedLinkInfo, setGeneratedLinkInfo] = useState<{
    email: string;
    link: string;
    note: string;
  } | null>(null);

  useEffect(() => {
    setHrdEmailsText(portalSettings.hrdNotificationEmails.join(', '));
    setNotifyOnCreate(portalSettings.notifyOnCreate);
    setNotifyOnUpdate(portalSettings.notifyOnUpdate);
    setNotifyOnDelete(portalSettings.notifyOnDelete);
    setNotifyOnAdminPlot(portalSettings.notifyOnAdminPlot);
    setNotifyOnHrisImport(portalSettings.notifyOnHrisImport);
  }, [portalSettings]);

  useEffect(() => {
    if (!resetArmed) return;
    const timer = window.setTimeout(() => setResetArmed(false), 4000);
    return () => window.clearTimeout(timer);
  }, [resetArmed]);

  useEffect(() => {
    if (!armedRestore) return;
    const timer = window.setTimeout(() => setArmedRestore(false), 4000);
    return () => window.clearTimeout(timer);
  }, [armedRestore]);

  useEffect(() => {
    if (!armedAccountAction) return;
    const timer = window.setTimeout(() => setArmedAccountAction(null), 4000);
    return () => window.clearTimeout(timer);
  }, [armedAccountAction]);

  useEffect(() => {
    if (!clearAuditArmed) return;
    const timer = window.setTimeout(() => setClearAuditArmed(false), 4000);
    return () => window.clearTimeout(timer);
  }, [clearAuditArmed]);

  function selectTab(nextTab: AdminTab) {
    setActiveTab(nextTab);
    setClearAuditArmed(false);
  }

  function handleCsvFile(file?: File) {
    if (!file) return;
    setIsReadingCsv(true);
    const reader = new FileReader();
    reader.onload = () => {
      setIsReadingCsv(false);
      const text = String(reader.result ?? '');
      setAnalysis(analyzeHrisCsv(text, snapshot.roster, snapshot.leaves, dateFormat));
    };
    reader.onerror = () => {
      setIsReadingCsv(false);
      setAnalysis({
        matched: [],
        unmatchedNames: [],
        skippedNotInRoster: 0,
        skippedInvalid: 0,
        skippedDuplicate: 0,
        error: 'Could not read the selected CSV file. Check file permissions and try again.',
      });
    };
    reader.readAsText(file);
  }

  function handleDownloadTemplate() {
    const y = Number(todayIso.slice(0, 4));
    const m = Number(todayIso.slice(5, 7)) - 1;
    const fmtDmy = (day: number) =>
      `${String(day).padStart(2, '0')}/${String(m + 1).padStart(2, '0')}/${y}`;
    const sampleNames = snapshot.roster.slice(0, 2).map((r) => r.name);
    const lines = [
      ['Name', 'Classification', 'Start Date', 'End Date', 'Notes'].map(csvSafeCell).join(','),
      [
        sampleNames[0] ?? 'Example Leader 1',
        'Annual Leave',
        fmtDmy(10),
        fmtDmy(13),
        'HRIS Self-Service Export',
      ]
        .map(csvSafeCell)
        .join(','),
      [
        sampleNames[1] ?? 'Example Leader 2',
        'Business Travel',
        fmtDmy(19),
        fmtDmy(24),
        'Regional review',
      ]
        .map(csvSafeCell)
        .join(','),
      [
        'Non-Roster Staff Example',
        'Sick Leave',
        fmtDmy(10),
        fmtDmy(12),
        'Skipped automatically',
      ]
        .map(csvSafeCell)
        .join(','),
    ];
    triggerDownload(
      'hris-leave-template.csv',
      '\uFEFF' + lines.join('\r\n'),
      'text/csv;charset=utf-8',
    );
    onToast('Downloaded sample HRIS CSV template.');
  }

  function handleExportMonthCsv() {
    if (!/^\d{4}-\d{2}$/.test(exportMonth)) {
      setExportMonthError('Please enter a valid month in YYYY-MM format.');
      return;
    }
    setExportMonthError('');
    const y = Number(exportMonth.slice(0, 4));
    const m = Number(exportMonth.slice(5, 7)) - 1;
    const { content, count } = buildMonthExportCsv(snapshot.roster, snapshot.leaves, y, m);
    triggerDownload(`idg-shared-calendar-${exportMonth}.csv`, content, 'text/csv;charset=utf-8');
    onToast(`Exported ${count} leave entries for ${exportMonth}.`);
  }

  function handleExportJson() {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        lastSyncAt: snapshot.lastSyncAt,
        roster: snapshot.roster as RosterMember[],
        leaves: snapshot.leaves as LeaveEntry[],
      },
      null,
      2,
    );
    triggerDownload(
      `idg-shared-calendar-backup-${todayIso}.json`,
      payload,
      'application/json;charset=utf-8',
    );
    onToast('Exported JSON backup.');
  }

  function handleJsonFile(file?: File) {
    if (!file) return;
    setJsonError('');
    setPendingRestore(null);
    setArmedRestore(false);
    setIsReadingJson(true);
    const reader = new FileReader();
    reader.onload = () => {
      setIsReadingJson(false);
      try {
        const clean = sanitizeSnapshot(JSON.parse(String(reader.result ?? '')));
        if (!clean) {
          setJsonError('Invalid JSON backup format. Expected roster and leaves arrays.');
          return;
        }
        setPendingRestore({ fileName: file.name, snapshot: clean });
      } catch {
        setJsonError('Could not parse JSON backup file.');
      }
    };
    reader.onerror = () => {
      setIsReadingJson(false);
      setJsonError('Could not read the selected backup file. Please try again.');
    };
    reader.readAsText(file);
  }

  function handlePinSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = newPin.trim();
    if (trimmed.length < 4) {
      setPinError('PIN must be at least 4 characters.');
      return;
    }
    setPinError('');
    onUpdatePin(trimmed);
    setNewPin('');
  }

  function handleInviteSubmit(event: FormEvent) {
    event.preventDefault();
    setAccountError('');
    setGeneratedLinkInfo(null);

    const cleanEmail = inviteEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAccountError('Enter a valid sample work email address.');
      return;
    }

    const existingIndex = managedUsers.findIndex((u) => u.email.toLowerCase() === cleanEmail);
    const nextUser: ManagedUserSummary = {
      userId:
        existingIndex >= 0
          ? managedUsers[existingIndex].userId
          : `demo-u-${Date.now().toString(36)}`,
      email: cleanEmail,
      role: inviteRole,
      memberId: inviteMemberId || null,
      isActive: true,
    };
    const nextUsers =
      existingIndex >= 0
        ? managedUsers.map((u, idx) => (idx === existingIndex ? nextUser : u))
        : [nextUser, ...managedUsers];

    onUpdateUsers(
      nextUsers,
      `Created prototype login for ${cleanEmail} (${inviteRole === 'admin' ? 'HQ Admin' : 'Leadership'})`,
    );
    setGeneratedLinkInfo({
      email: cleanEmail,
      link: `https://calendar-preview.idg-security.example/#type=invite&demo=${encodeURIComponent(cleanEmail)}`,
      note: 'Prototype preview only: no real email or backend account was created.',
    });
    setInviteEmail('');
    setInviteMemberId('');
    onToast(`Added sample portal account for ${cleanEmail}.`);
  }

  function handleResetPassword(user: ManagedUserSummary) {
    setAccountError('');
    setGeneratedLinkInfo({
      email: user.email,
      link: `https://calendar-preview.idg-security.example/#type=recovery&demo=${encodeURIComponent(user.email)}`,
      note: 'Prototype preview only: simulated password reset link.',
    });
    onRecordAudit(`Generated prototype password reset preview for ${user.email}`);
    onToast(`Simulated password reset for ${user.email}.`);
  }

  const activeAdminCount = managedUsers.filter((u) => u.role === 'admin' && u.isActive).length;

  function handleToggleRole(user: ManagedUserSummary) {
    setAccountError('');
    const nextRole: 'admin' | 'member' = user.role === 'admin' ? 'member' : 'admin';
    if (user.role === 'admin' && user.isActive && nextRole === 'member' && activeAdminCount <= 1) {
      setAccountError('Cannot disable, demote, or delete the last active HQ Admin account.');
      return;
    }
    const nextUsers = managedUsers.map((u) =>
      u.userId === user.userId ? { ...u, role: nextRole } : u,
    );
    onUpdateUsers(
      nextUsers,
      `Updated ${user.email} to ${nextRole === 'admin' ? 'HQ Admin' : 'Leadership'} (prototype)`,
    );
    onToast(
      `${user.email} updated to ${nextRole === 'admin' ? 'HQ Admin' : 'Leadership member'}.`,
    );
  }

  function handleToggleActive(user: ManagedUserSummary) {
    setAccountError('');
    const nextActive = !user.isActive;
    if (user.role === 'admin' && user.isActive && !nextActive && activeAdminCount <= 1) {
      setAccountError('Cannot disable, demote, or delete the last active HQ Admin account.');
      return;
    }
    const nextUsers = managedUsers.map((u) =>
      u.userId === user.userId ? { ...u, isActive: nextActive } : u,
    );
    onUpdateUsers(
      nextUsers,
      `${nextActive ? 'Reactivated' : 'Deactivated'} prototype account ${user.email}`,
    );
    onToast(`${user.email} ${nextActive ? 'reactivated' : 'deactivated'}.`);
  }

  function handleDeleteAccount(user: ManagedUserSummary) {
    setAccountError('');
    if (user.email.toLowerCase() === currentAdminEmail.toLowerCase()) {
      setAccountError('You cannot delete your own signed-in account.');
      return;
    }
    if (user.role === 'admin' && user.isActive && activeAdminCount <= 1) {
      setAccountError('Cannot disable, demote, or delete the last active HQ Admin account.');
      return;
    }
    const nextUsers = managedUsers.filter((u) => u.userId !== user.userId);
    setGeneratedLinkInfo((prev) =>
      prev?.email.toLowerCase() === user.email.toLowerCase() ? null : prev,
    );
    onUpdateUsers(
      nextUsers,
      `Deleted prototype account ${user.email} (${user.role === 'admin' ? 'HQ Admin' : 'Leadership member'})`,
    );
    onToast(`Deleted sample portal account for ${user.email}.`);
  }

  function handleSaveNotificationSettings(event: FormEvent) {
    event.preventDefault();
    setSettingsFeedback(null);

    const parsedEmails = Array.from(
      new Set(
        hrdEmailsText
          .split(/[\s,;]+/)
          .map((e) => e.trim().toLowerCase())
          .filter(Boolean),
      ),
    );
    const invalid = parsedEmails.find((e) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
    if (invalid) {
      setSettingsFeedback({ intent: 'error', text: `Invalid email address: ${invalid}` });
      return;
    }

    onUpdateSettings({
      hrdNotificationEmails: parsedEmails,
      notifyOnCreate,
      notifyOnUpdate,
      notifyOnDelete,
      notifyOnAdminPlot,
      notifyOnHrisImport,
    });
    setHrdEmailsText(parsedEmails.join(', '));
    setSettingsFeedback({
      intent: 'success',
      text: 'Auto-notify preferences saved locally in this browser prototype.',
    });
    onToast('Prototype alert settings saved.');
  }

  function handleSendTestAlert() {
    const recipients = hrdEmailsText
      .split(/[\s,;]+/)
      .map((e) => e.trim())
      .filter(Boolean);
    const targetText = recipients.length ? recipients.join(', ') : 'hrd.demo@idg-security.example';
    setSettingsFeedback({
      intent: 'success',
      text: `Prototype simulation: alert preview queued for ${targetText}. (Live email delivery runs in production.)`,
    });
    onRecordAudit(`Triggered prototype test alert preview for ${targetText}`);
  }

  const memberNameMap = new Map(snapshot.roster.map((m) => [m.id, `${m.initials} · ${m.name}`]));
  const canClearAudit = auditLogs.length > 0;
  const isClearAuditArmed = clearAuditArmed && canClearAudit;

  return (
    <>
      <PageHeader
        title="HRIS & Admin"
        subtitle="Import HRIS schedules, manage sample portal logins, preview auto-notify alerts, and review local audit history."
      />

      <div className="admin-tabs" role="tablist" aria-label="Administration sections">
        <button
          type="button"
          role="tab"
          id="admin-tab-hris"
          aria-selected={activeTab === 'hris'}
          aria-controls="admin-panel-hris"
          className="admin-tab"
          onClick={() => selectTab('hris')}
        >
          HRIS Import &amp; Backup
        </button>
        <button
          type="button"
          role="tab"
          id="admin-tab-accounts"
          aria-selected={activeTab === 'accounts'}
          aria-controls="admin-panel-accounts"
          className="admin-tab"
          onClick={() => selectTab('accounts')}
        >
          <span>Portal Accounts</span>
          <span className="admin-tab-count">{managedUsers.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          id="admin-tab-notify"
          aria-selected={activeTab === 'notify'}
          aria-controls="admin-panel-notify"
          className="admin-tab"
          onClick={() => selectTab('notify')}
        >
          Auto-Notify
        </button>
        <button
          type="button"
          role="tab"
          id="admin-tab-audit"
          aria-selected={activeTab === 'audit'}
          aria-controls="admin-panel-audit"
          className="admin-tab"
          onClick={() => selectTab('audit')}
        >
          <span>Audit Log</span>
          <span className="admin-tab-count">{auditLogs.length}</span>
        </button>
      </div>

      {activeTab === 'hris' && (
        <div
          id="admin-panel-hris"
          role="tabpanel"
          aria-labelledby="admin-tab-hris"
          className="admin-tab-panel"
        >
          <div className="admin-tab-panel admin-tab-panel-two">
            <section className="table-panel admin-card">
              <div className="admin-card-head">
                <h2>1-Click HRIS CSV Import</h2>
                <p>
                  Upload a CSV exported from HRIS with columns like <code>Name</code>,{' '}
                  <code>Classification</code>, <code>Start Date</code>, and <code>End Date</code>.
                  Only Leadership Roster matches are imported.
                </p>
              </div>
              <div className="admin-card-body">
                <Field label="CSV Date Format" className="inline-field">
                  <Select
                    value={dateFormat}
                    onChange={(_, data) => setDateFormat(data.value as CsvDateFormat)}
                  >
                    <option value="DMY">DD/MM/YYYY (Dubai / UK / Intl)</option>
                    <option value="MDY">MM/DD/YYYY (US)</option>
                    <option value="AUTO">ISO / Auto (YYYY-MM-DD)</option>
                  </Select>
                </Field>

                <div className="upload-row">
                  <input
                    ref={csvInputRef}
                    type="file"
                    accept=".csv,text/csv"
                    className="is-hidden"
                    onChange={(event) => {
                      handleCsvFile(event.target.files?.[0]);
                      event.target.value = '';
                    }}
                  />
                  <Button
                    appearance="primary"
                    disabled={isReadingCsv}
                    onClick={() => csvInputRef.current?.click()}
                  >
                    {isReadingCsv ? 'Reading CSV...' : 'Choose HRIS CSV File'}
                  </Button>
                  <Button onClick={handleDownloadTemplate}>Download Sample CSV</Button>
                </div>

                {analysis && (
                  <div className="import-preview" aria-live="polite">
                    {analysis.error ? (
                      <Notice intent="error">{analysis.error}</Notice>
                    ) : (
                      <>
                        <div>
                          <strong>{analysis.matched.length}</strong> new leave{' '}
                          {analysis.matched.length === 1 ? 'entry' : 'entries'} ready ({dateFormat})
                          {analysis.skippedNotInRoster
                            ? ` · ${analysis.skippedNotInRoster} non-roster skipped`
                            : ''}
                          {analysis.skippedDuplicate
                            ? ` · ${analysis.skippedDuplicate} duplicates skipped`
                            : ''}
                          {analysis.skippedInvalid
                            ? ` · ${analysis.skippedInvalid} invalid dates skipped`
                            : ''}
                        </div>
                        {analysis.matched.slice(0, 6).map((row, idx) => (
                          <div key={`${row.memberId}-${row.start}-${idx}`}>
                            {row.memberName} ({LEAVE_TYPE_SHORT_LABELS[row.leaveType]}):{' '}
                            <strong>{dateRange(row.start, row.end)}</strong>
                          </div>
                        ))}
                        {analysis.matched.length > 6 && (
                          <div className="muted">...and {analysis.matched.length - 6} more</div>
                        )}
                        {analysis.unmatchedNames.length > 0 && (
                          <Notice intent="warning">
                            Skipped names not matched to roster:{' '}
                            {analysis.unmatchedNames.slice(0, 8).join(', ')}
                            {analysis.unmatchedNames.length > 8
                              ? ` (+${analysis.unmatchedNames.length - 8} more)`
                              : ''}
                          </Notice>
                        )}
                        <div className="upload-row">
                          {analysis.matched.length > 0 && (
                            <Button
                              appearance="primary"
                              size="small"
                              onClick={() => {
                                onConfirmImportCsv(analysis.matched);
                                setAnalysis(null);
                              }}
                            >
                              Confirm Import ({analysis.matched.length})
                            </Button>
                          )}
                          <Button size="small" onClick={() => setAnalysis(null)}>
                            Dismiss
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </section>

            <section className="table-panel admin-card">
              <div className="admin-card-head">
                <h2>Export &amp; Backup</h2>
                <p>
                  Export any month to Excel (CSV) or download and restore a full JSON snapshot of
                  the Leadership Roster and plotted leaves.
                </p>
              </div>
              <div className="admin-card-body">
                <Field
                  label="Month to Export"
                  className="inline-field"
                  validationState={exportMonthError ? 'error' : undefined}
                  validationMessage={exportMonthError || undefined}
                >
                  <Input
                    type="month"
                    value={exportMonth}
                    onChange={(_, data) => {
                      setExportMonth(data.value);
                      if (exportMonthError) setExportMonthError('');
                    }}
                  />
                </Field>
                <div className="upload-row">
                  <Button onClick={handleExportMonthCsv}>Export Month CSV</Button>
                  <Button onClick={handleExportJson}>Export JSON Backup</Button>
                  <Button disabled={isReadingJson} onClick={() => jsonInputRef.current?.click()}>
                    {isReadingJson ? 'Reading Backup...' : 'Restore JSON'}
                  </Button>
                  <input
                    ref={jsonInputRef}
                    type="file"
                    accept="application/json,.json"
                    className="is-hidden"
                    onChange={(event) => {
                      handleJsonFile(event.target.files?.[0]);
                      event.target.value = '';
                    }}
                  />
                </div>

                {pendingRestore && (
                  <div className="restore-preview" role="region" aria-live="polite">
                    <div>
                      <strong>Ready to restore {pendingRestore.fileName}</strong>
                    </div>
                    <div>
                      This replaces current browser data ({snapshot.roster.length} roster members,{' '}
                      {snapshot.leaves.length} leaves) with{' '}
                      <strong>{pendingRestore.snapshot.roster.length} roster members</strong> and{' '}
                      <strong>{pendingRestore.snapshot.leaves.length} leaves</strong>.
                    </div>
                    <div className="upload-row">
                      <Button
                        size="small"
                        className={armedRestore ? 'btn-danger-armed' : 'btn-danger-soft'}
                        onClick={() => {
                          if (!armedRestore) {
                            setArmedRestore(true);
                            return;
                          }
                          onRestoreBackup(pendingRestore.snapshot);
                          setPendingRestore(null);
                          setArmedRestore(false);
                        }}
                      >
                        {armedRestore ? 'Click Again to Overwrite Data' : 'Confirm Full Restore'}
                      </Button>
                      <Button
                        size="small"
                        onClick={() => {
                          setPendingRestore(null);
                          setArmedRestore(false);
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                {jsonError && <Notice intent="error">{jsonError}</Notice>}
              </div>
            </section>
          </div>

          <section className="table-panel admin-card">
            <div className="admin-card-head">
              <h2>Prototype Demo PIN &amp; Sample Data Reset</h2>
              <p>
                Changes in this preview save locally in your browser. Update the demo HQ Admin PIN
                or reset all sample data back to defaults.
              </p>
            </div>
            <div className="admin-card-body">
              <form onSubmit={handlePinSubmit} noValidate>
                <Field
                  label="Update Demo HQ Admin PIN"
                  validationState={pinError ? 'error' : undefined}
                  validationMessage={pinError || undefined}
                >
                  <div className="upload-row">
                    <Input
                      type="password"
                      maxLength={12}
                      placeholder="New 4+ digit PIN"
                      value={newPin}
                      onChange={(_, data) => {
                        setNewPin(data.value);
                        if (pinError) setPinError('');
                      }}
                    />
                    <Button type="submit">Save PIN</Button>
                    <Button
                      type="button"
                      className={resetArmed ? 'btn-danger-armed' : 'btn-danger-soft'}
                      onClick={() => {
                        if (!resetArmed) {
                          setResetArmed(true);
                          return;
                        }
                        setResetArmed(false);
                        onResetDemo();
                      }}
                    >
                      {resetArmed ? 'Confirm Reset?' : 'Reset Sample Data'}
                    </Button>
                  </div>
                </Field>
              </form>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'accounts' && (
        <div
          id="admin-panel-accounts"
          role="tabpanel"
          aria-labelledby="admin-tab-accounts"
          className="admin-tab-panel"
        >
          <section className="table-panel admin-card">
            <div className="admin-card-head">
              <h2>Portal Accounts &amp; Access (Prototype Sample)</h2>
              <p>
                Preview how HQ Admin invites executives, directors, or backup admins and manages
                access. Actions below update sample data in your browser only.
              </p>
            </div>
            <div className="admin-card-body">
              <form className="invite-form-row" onSubmit={handleInviteSubmit} noValidate>
                <Field label="Link Roster Profile (Optional)">
                  <Select
                    value={inviteMemberId}
                    onChange={(_, data) => {
                      const nextId = data.value;
                      setInviteMemberId(nextId);
                      const member = snapshot.roster.find((m) => m.id === nextId);
                      if (member && !inviteEmail.trim()) {
                        const slug = member.name
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '.')
                          .replace(/^\.|\.$/g, '');
                        setInviteEmail(`${slug}@idg-security.example`);
                      }
                    }}
                  >
                    <option value="">Standalone HQ Admin (no roster link)</option>
                    {snapshot.roster.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.initials} · {m.name}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field label="Sample Work Email" required>
                  <Input
                    type="email"
                    placeholder="executive@idg-security.example"
                    value={inviteEmail}
                    onChange={(_, data) => setInviteEmail(data.value)}
                  />
                </Field>

                <Field label="Access Role">
                  <Select
                    value={inviteRole}
                    onChange={(_, data) => setInviteRole(data.value as 'member' | 'admin')}
                  >
                    <option value="member">Leadership Self-Service</option>
                    <option value="admin">HQ Admin / HRD</option>
                  </Select>
                </Field>

                <div className="invite-submit-cell">
                  <Button appearance="primary" type="submit">
                    Invite / Create Login
                  </Button>
                </div>
              </form>

              {accountError && <Notice intent="error">{accountError}</Notice>}

              {generatedLinkInfo && (
                <div className="invite-link-box" role="status">
                  <div>
                    <strong>Sample setup link preview for {generatedLinkInfo.email}:</strong>{' '}
                    <span className="muted">({generatedLinkInfo.note})</span>
                  </div>
                  <div className="upload-row">
                    <Input readOnly value={generatedLinkInfo.link} className="invite-link-input" />
                    <Button
                      size="small"
                      onClick={() => {
                        void navigator.clipboard?.writeText(generatedLinkInfo.link);
                        onToast('Copied sample link preview to clipboard.');
                      }}
                    >
                      Copy Link
                    </Button>
                  </div>
                </div>
              )}

              <div
                className="table-scroll"
                tabIndex={0}
                role="region"
                aria-label="Sample portal user accounts"
              >
                <table className="data-table mobile-cards">
                  <thead>
                    <tr>
                      <th scope="col">Email</th>
                      <th scope="col">Linked Roster Profile</th>
                      <th scope="col">Role</th>
                      <th scope="col">Status</th>
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {managedUsers.map((user) => {
                      const isSelf = user.email.toLowerCase() === currentAdminEmail.toLowerCase();
                      const isLastActiveAdmin =
                        user.role === 'admin' && user.isActive && activeAdminCount <= 1;
                      const canDelete = !isSelf && !isLastActiveAdmin;
                      const deleteBlockedReason = isSelf
                        ? 'You cannot delete your own signed-in account.'
                        : isLastActiveAdmin
                          ? 'Cannot delete the last active HQ Admin account.'
                          : undefined;
                      const isDeactivateArmed =
                        armedAccountAction?.userId === user.userId &&
                        armedAccountAction.kind === 'deactivate';
                      const isDemoteArmed =
                        armedAccountAction?.userId === user.userId &&
                        armedAccountAction.kind === 'demote';
                      const isDeleteArmed =
                        armedAccountAction?.userId === user.userId &&
                        armedAccountAction.kind === 'delete';

                      return (
                        <tr key={user.userId}>
                          <td data-label="Email" className="mobile-card-primary">
                            {user.email}
                            {isSelf && <span className="muted"> (You)</span>}
                          </td>
                          <td data-label="Roster Profile">
                            {user.memberId
                              ? (memberNameMap.get(user.memberId) ?? 'Linked member')
                              : 'Standalone Admin'}
                          </td>
                          <td data-label="Role">{user.role === 'admin' ? 'HQ Admin' : 'Leadership'}</td>
                          <td data-label="Status">
                            <span
                              className={`status-chip ${user.isActive ? 'status-active' : 'status-disabled'}`}
                            >
                              {user.isActive ? 'Active' : 'Disabled'}
                            </span>
                          </td>
                          <td className="mobile-card-actions">
                            <div className="account-actions-row">
                              <Button size="small" onClick={() => handleResetPassword(user)}>
                                Reset Password
                              </Button>
                              <Button
                                size="small"
                                className={isDemoteArmed ? 'btn-danger-armed' : undefined}
                                onClick={() => {
                                  if (user.role === 'admin' && !isDemoteArmed) {
                                    setArmedAccountAction({ userId: user.userId, kind: 'demote' });
                                    return;
                                  }
                                  setArmedAccountAction(null);
                                  handleToggleRole(user);
                                }}
                              >
                                {user.role === 'admin'
                                  ? isDemoteArmed
                                    ? 'Confirm Demote?'
                                    : 'Set Leadership'
                                  : 'Make Admin'}
                              </Button>
                              <Button
                                size="small"
                                className={
                                  user.isActive
                                    ? isDeactivateArmed
                                      ? 'btn-danger-armed'
                                      : 'btn-danger-soft'
                                    : undefined
                                }
                                onClick={() => {
                                  if (user.isActive && !isDeactivateArmed) {
                                    setArmedAccountAction({
                                      userId: user.userId,
                                      kind: 'deactivate',
                                    });
                                    return;
                                  }
                                  setArmedAccountAction(null);
                                  handleToggleActive(user);
                                }}
                              >
                                {user.isActive
                                  ? isDeactivateArmed
                                    ? 'Confirm Deactivate?'
                                    : 'Deactivate'
                                  : 'Reactivate'}
                              </Button>
                              <Button
                                size="small"
                                className={
                                  canDelete
                                    ? isDeleteArmed
                                      ? 'btn-danger-armed'
                                      : 'btn-danger-soft'
                                    : undefined
                                }
                                disabled={!canDelete}
                                title={deleteBlockedReason}
                                onClick={() => {
                                  if (!canDelete) return;
                                  if (!isDeleteArmed) {
                                    setArmedAccountAction({
                                      userId: user.userId,
                                      kind: 'delete',
                                    });
                                    return;
                                  }
                                  setArmedAccountAction(null);
                                  handleDeleteAccount(user);
                                }}
                              >
                                {isDeleteArmed ? 'Confirm Delete?' : 'Delete'}
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'notify' && (
        <div
          id="admin-panel-notify"
          role="tabpanel"
          aria-labelledby="admin-tab-notify"
          className="admin-tab-panel"
        >
          <section className="table-panel admin-card">
            <div className="admin-card-head">
              <h2>Auto-Notify Email Alerts (Prototype Preview)</h2>
              <p>
                Configure which events trigger automatic email alerts to HRD and each leader&apos;s
                Line Manager. Preferences save locally in your browser without sending real emails.
              </p>
            </div>
            <div className="admin-card-body">
              <form className="stacked-form" onSubmit={handleSaveNotificationSettings} noValidate>
                <Field
                  label="HRD Alert Recipient Emails"
                  hint="Separate multiple emails with commas (Line Manager email is added automatically per roster member in production)"
                >
                  <Input
                    value={hrdEmailsText}
                    placeholder="hrd.demo@idg-security.example, hr-ops.demo@idg-security.example"
                    onChange={(_, data) => setHrdEmailsText(data.value)}
                  />
                </Field>

                <div className="admin-checkbox-list">
                  <Checkbox
                    label="Email when a leader plots a new leave"
                    checked={notifyOnCreate}
                    onChange={(_, data) => setNotifyOnCreate(Boolean(data.checked))}
                  />
                  <Checkbox
                    label="Email when a plotted leave is updated"
                    checked={notifyOnUpdate}
                    onChange={(_, data) => setNotifyOnUpdate(Boolean(data.checked))}
                  />
                  <Checkbox
                    label="Email when a plotted leave is cancelled"
                    checked={notifyOnDelete}
                    onChange={(_, data) => setNotifyOnDelete(Boolean(data.checked))}
                  />
                  <Checkbox
                    label="Also alert when HQ Admin manually plots or edits a leave"
                    checked={notifyOnAdminPlot}
                    onChange={(_, data) => setNotifyOnAdminPlot(Boolean(data.checked))}
                  />
                  <Checkbox
                    label="Send 1 summary email after a bulk HRIS CSV import"
                    checked={notifyOnHrisImport}
                    onChange={(_, data) => setNotifyOnHrisImport(Boolean(data.checked))}
                  />
                </div>

                <div className="upload-row">
                  <Button appearance="primary" type="submit">
                    Save Alert Settings
                  </Button>
                  <Button type="button" onClick={handleSendTestAlert}>
                    Send Test Alert
                  </Button>
                </div>
                {settingsFeedback && (
                  <Notice intent={settingsFeedback.intent}>{settingsFeedback.text}</Notice>
                )}
              </form>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'audit' && (
        <div
          id="admin-panel-audit"
          role="tabpanel"
          aria-labelledby="admin-tab-audit"
          className="admin-tab-panel"
        >
          <section className="table-panel admin-card">
            <div className="admin-card-head admin-card-head-row">
              <div>
                <h2>Recent Audit Log (Prototype Sample)</h2>
                <p>
                  Timestamped record of leave edits, HRIS imports, roster changes, and alert
                  previews recorded locally in this browser.
                </p>
              </div>
              <Button
                type="button"
                className={
                  canClearAudit
                    ? isClearAuditArmed
                      ? 'btn-danger-armed'
                      : 'btn-danger-soft'
                    : undefined
                }
                disabled={!canClearAudit}
                title={!canClearAudit ? 'Audit log is already empty.' : undefined}
                onClick={() => {
                  if (!canClearAudit) return;
                  if (!isClearAuditArmed) {
                    setClearAuditArmed(true);
                    return;
                  }
                  setClearAuditArmed(false);
                  onClearAuditLogs();
                }}
              >
                {isClearAuditArmed ? 'Confirm Clear?' : 'Clear Audit Log'}
              </Button>
            </div>
            <div className="admin-card-body">
              {auditLogs.length > 0 ? (
                <div
                  className="table-scroll audit-scroll"
                  tabIndex={0}
                  role="region"
                  aria-label="Sample audit log"
                >
                  <table className="data-table audit-table mobile-cards">
                    <thead>
                      <tr>
                        <th scope="col">Time</th>
                        <th scope="col">Actor</th>
                        <th scope="col">Summary</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLogs.map((log) => (
                        <tr key={log.id}>
                          <td data-label="Time" className="audit-time">
                            {formatAuditTime(log.createdAt)}
                          </td>
                          <td data-label="Actor" className="mobile-card-primary">
                            {log.actorEmail}
                          </td>
                          <td data-label="Summary" className="mobile-card-summary">
                            {log.summary}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <Empty title="No audit log entries">
                  Leave edits, HRIS imports, roster changes, and alert previews recorded in this
                  browser will appear here.
                </Empty>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
