import { Button, Field, Input, Select } from '@fluentui/react-components';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Notice, PageHeader } from '../../components/ui';
import {
  analyzeHrisCsv,
  buildMonthExportCsv,
  csvSafeCell,
  type CsvImportAnalysis,
} from '../../domain/csv';
import { dateRange } from '../../domain/dates';
import {
  LEAVE_TYPE_SHORT_LABELS,
  type CsvDateFormat,
  type LeaveEntry,
  type LeaveType,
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

type AdminTab = 'hris' | 'prototype';

export function AdminPage({
  snapshot,
  todayIso,
  onConfirmImportCsv,
  onRestoreBackup,
  onUpdatePin,
  onResetDemo,
  onToast,
}: {
  snapshot: PortalSnapshot;
  todayIso: string;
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

  return (
    <>
      <PageHeader
        title="HRIS & Admin"
        subtitle="Upload plotted leaves exported from HRIS, export schedules, or manage browser prototype settings."
      />

      <div className="admin-tabs" role="tablist" aria-label="Administration sections">
        <button
          type="button"
          role="tab"
          id="admin-tab-hris"
          aria-selected={activeTab === 'hris'}
          aria-controls="admin-panel-hris"
          className="admin-tab"
          onClick={() => setActiveTab('hris')}
        >
          HRIS Import &amp; Backup
        </button>
        <button
          type="button"
          role="tab"
          id="admin-tab-prototype"
          aria-selected={activeTab === 'prototype'}
          aria-controls="admin-panel-prototype"
          className="admin-tab"
          onClick={() => setActiveTab('prototype')}
        >
          Prototype PIN &amp; Reset
        </button>
      </div>

      {activeTab === 'hris' && (
        <div
          id="admin-panel-hris"
          role="tabpanel"
          aria-labelledby="admin-tab-hris"
          className="admin-tab-panel admin-tab-panel-two"
        >
          <section className="table-panel admin-card">
            <div className="admin-card-head">
              <h2>1-Click HRIS CSV Import</h2>
              <p>
                Upload a CSV exported from HRIS with columns like <code>Name</code>,{' '}
                <code>Classification</code>, <code>Start Date</code>, and <code>End Date</code>. Only
                Leadership Roster matches are imported.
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
                Export any month to Excel (CSV) or save and restore a full JSON backup of the
                prototype roster and plotted leaves.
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
      )}

      {activeTab === 'prototype' && (
        <div
          id="admin-panel-prototype"
          role="tabpanel"
          aria-labelledby="admin-tab-prototype"
          className="admin-tab-panel"
        >
          <section className="table-panel admin-card">
            <div className="admin-card-head">
              <h2>HQ Admin Demo PIN &amp; Prototype Reset</h2>
              <p>
                Changes in this prototype save locally in your browser. Update the demo PIN or
                restore the sample roster and leaves below.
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
                  </div>
                </Field>
              </form>
              <div className="admin-divider" />
              <div className="upload-row">
                <Button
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
                  {resetArmed ? 'Confirm Reset?' : 'Reset Demo Data'}
                </Button>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
