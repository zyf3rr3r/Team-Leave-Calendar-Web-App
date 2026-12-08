import { Button } from '@fluentui/react-components';
import { ArrowClockwise20Regular, Wrench20Regular } from '@fluentui/react-icons';
import { useState } from 'react';
import { BrandLogo } from '../../components/BrandLogo';

const OPERATING_REGIONS = [
  'Dubai HQ',
  'London',
  'Americas',
  'Iraq',
  'Afghanistan',
  'India',
  'Nepal',
  'Myanmar',
];

function formatCheckTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function MaintenancePage({
  message,
  eta,
  contact,
  isPreview = false,
}: {
  message?: string;
  eta?: string;
  contact?: string;
  isPreview?: boolean;
}) {
  const [checking, setChecking] = useState(false);
  const [checkedAt] = useState(() => formatCheckTime(new Date()));

  const displayMessage =
    message?.trim() ||
    'We are applying a brief update to the IDG Shared Calendar Portal. All plotted leaves, leadership roster profiles, and audit records remain safely preserved.';

  const displayEta = eta?.trim() || 'Short maintenance window (typically 5 to 15 minutes)';
  const displayContact = contact?.trim() || 'Dubai HQ HRD or IDG IT Operations';

  function handleCheckAvailability() {
    setChecking(true);
    if (isPreview) {
      const url = new URL(window.location.href);
      url.searchParams.delete('maintenance');
      window.location.assign(url.toString());
      return;
    }
    window.location.reload();
  }

  return (
    <div className="maintenance-shell">
      <img
        src="https://idg-security.com/my_uploads/2024/08/World-Map-Banner.webp"
        alt=""
        aria-hidden="true"
        className="login-earth-backdrop"
      />
      <div className="login-earth-scrim" aria-hidden="true" />

      <main className="maintenance-card" aria-labelledby="maintenance-heading">
        <div className="maintenance-top-row">
          <div className="login-crest-row">
            <BrandLogo size={56} onDark />
            <div className="login-crest-meta">
              <span className="login-eyebrow">IDG Security</span>
              <span className="login-iso-tag">IDG Shared Calendar Portal · Leadership Operations</span>
            </div>
          </div>

          <span className="maintenance-badge" role="status">
            <Wrench20Regular aria-hidden="true" />
            <span>{isPreview ? 'Maintenance Preview' : 'Scheduled Update'}</span>
          </span>
        </div>

        <div className="maintenance-hero">
          <h1 id="maintenance-heading">
            <span>System Update in Progress.</span>{' '}
            <span className="login-hero-accent">We&apos;ll be back soon.</span>
          </h1>
          <p>{displayMessage}</p>
        </div>

        <dl className="maintenance-facts" aria-label="Maintenance details">
          <div className="maintenance-fact">
            <dt>Portal Status</dt>
            <dd>Temporarily paused for maintenance</dd>
          </div>
          <div className="maintenance-fact">
            <dt>Estimated Return</dt>
            <dd>{displayEta}</dd>
          </div>
          <div className="maintenance-fact">
            <dt>Schedule Data</dt>
            <dd>All leave entries and roster profiles are intact</dd>
          </div>
          <div className="maintenance-fact">
            <dt>Urgent Assistance</dt>
            <dd>{displayContact}</dd>
          </div>
        </dl>

        <div className="maintenance-actions">
          <Button
            appearance="primary"
            icon={<ArrowClockwise20Regular />}
            disabled={checking}
            onClick={handleCheckAvailability}
          >
            {checking
              ? 'Checking portal...'
              : isPreview
                ? 'Exit Maintenance Preview'
                : 'Check Availability'}
          </Button>
          <span className="maintenance-checked-time">Last checked at {checkedAt}</span>
        </div>

        <p className="maintenance-regions" aria-label="Operating offices">
          {OPERATING_REGIONS.join(' · ')}
        </p>
      </main>
    </div>
  );
}
