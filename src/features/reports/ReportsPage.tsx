import { PageHeader } from '../../components/ui';

export function ReportsPage() {
  return (
    <>
      <PageHeader
        title="Operational Reports (Phase 2)"
        subtitle="Planned portal module for submitting and reviewing structured reports without Microsoft 365 licenses."
      />

      <div className="reports-grid">
        <article className="table-panel report-card">
          <h2>Weekly Reports</h2>
          <p>
            Site and department leads log in with IT-issued portal credentials to submit weekly
            operational summaries through a standardized web form.
          </p>
          <span className="phase-pill">Scheduled for Phase 2</span>
        </article>

        <article className="table-panel report-card">
          <h2>Monthly Reports</h2>
          <p>
            Consolidated monthly country and HQ performance reports stored securely on IDG&apos;s own
            server for CEO, HRD, and CFO review.
          </p>
          <span className="phase-pill">Scheduled for Phase 2</span>
        </article>

        <article className="table-panel report-card">
          <h2>Quarterly Reports</h2>
          <p>
            Executive quarterly reviews with structured metrics, archive history, and one-click
            export without relying on emailed attachments.
          </p>
          <span className="phase-pill">Scheduled for Phase 2</span>
        </article>
      </div>
    </>
  );
}
