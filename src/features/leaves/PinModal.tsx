import { Button, Field, Input } from '@fluentui/react-components';
import { useState, type FormEvent } from 'react';
import { Modal } from '../../components/ui';
import { DEFAULT_PIN } from '../../services/portal-storage';

export function PinModal({
  expectedPin,
  close,
  onUnlock,
}: {
  expectedPin: string;
  close: () => void;
  onUnlock: () => void;
}) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const isDefaultPin = expectedPin === DEFAULT_PIN;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (pin.trim() !== expectedPin) {
      setError(
        isDefaultPin
          ? 'Incorrect PIN. Try again (demo PIN: 1234).'
          : 'Incorrect PIN. Try again.',
      );
      return;
    }
    onUnlock();
  }

  return (
    <Modal
      title="Unlock HQ Admin Mode"
      close={close}
      actions={
        <>
          <Button onClick={close}>Cancel</Button>
          <Button appearance="primary" type="submit" form="portal-pin-form">
            Unlock
          </Button>
        </>
      }
    >
      <form id="portal-pin-form" className="stacked-form" onSubmit={handleSubmit} noValidate>
        <p className="muted">
          Enter the HQ Admin PIN to plot or edit leaves, manage the leadership roster, and upload
          HRIS CSV exports.
        </p>
        <Field
          label="HQ Admin PIN"
          required
          validationState={error ? 'error' : undefined}
          validationMessage={error || undefined}
        >
          <Input
            type="password"
            autoComplete="off"
            placeholder={isDefaultPin ? 'Enter PIN (demo: 1234)' : 'Enter HQ Admin PIN'}
            value={pin}
            autoFocus
            onChange={(_, data) => {
              setPin(data.value);
              if (error) setError('');
            }}
          />
        </Field>
      </form>
    </Modal>
  );
}
