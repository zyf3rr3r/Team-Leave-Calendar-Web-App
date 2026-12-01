import { Button } from '@fluentui/react-components';
import { DismissRegular } from '@fluentui/react-icons';
import { useId, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react';

interface SurfaceProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  close: () => void;
  dismissOnBackdrop?: boolean;
}

function isBackdrop({ target, currentTarget, clientX, clientY }: MouseEvent<HTMLDialogElement>) {
  if (target !== currentTarget) return false;
  const { left, right, top, bottom } = currentTarget.getBoundingClientRect();
  return clientX < left || clientX >= right || clientY < top || clientY >= bottom;
}

function DialogSurface({
  title,
  subtitle,
  children,
  actions,
  close,
  drawer,
  dismissOnBackdrop = false,
}: SurfaceProps & {
  actions?: ReactNode;
  drawer?: boolean;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const startedOnBackdrop = useRef(false);

  useLayoutEffect(() => {
    const surface = dialog.current;
    if (!surface) return;
    const trigger = document.activeElement;
    if (!surface.open) surface.showModal();
    return () => {
      if (surface.open) surface.close();
      queueMicrotask(() => {
        if (trigger instanceof HTMLElement && trigger.isConnected) {
          trigger.focus({ preventScroll: true });
        } else {
          document.getElementById('main-content')?.focus({ preventScroll: true });
        }
      });
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className={drawer ? 'dialog-surface workspace-drawer' : 'dialog-surface modal'}
      aria-labelledby={id}
      onPointerDown={(event) => {
        startedOnBackdrop.current = dismissOnBackdrop && isBackdrop(event);
      }}
      onClick={(event) => {
        if (startedOnBackdrop.current && isBackdrop(event)) close();
        startedOnBackdrop.current = false;
      }}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <header className="dialog-header">
        <div>
          <h2 id={id}>{title}</h2>
          {subtitle && <p className="dialog-sub">{subtitle}</p>}
        </div>
        <Button
          appearance="subtle"
          icon={<DismissRegular />}
          aria-label={drawer ? 'Close panel' : 'Close dialog'}
          onClick={close}
        />
      </header>
      <div className="dialog-content">{children}</div>
      {actions && <footer className="dialog-actions">{actions}</footer>}
    </dialog>
  );
}

export function Panel({ footer, ...props }: SurfaceProps & { footer?: ReactNode }) {
  return <DialogSurface {...props} actions={footer} drawer dismissOnBackdrop />;
}

export function Modal(props: SurfaceProps & { actions?: ReactNode }) {
  return <DialogSurface {...props} dismissOnBackdrop />;
}
