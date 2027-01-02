'use client';

import { type MouseEvent, type ReactNode, type SyntheticEvent, useEffect, useRef } from 'react';
import { cx } from '@/lib/cx';
import { IconButton } from './button';

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** The dialog is "<testId>-dialog", and its parts start with it too. A closed one has no id. */
  testId: string;
  /** A sheet comes from the side on a wide screen and from below on a phone. */
  sheet?: boolean;
  children: ReactNode;
};

/** The browser's own modal dialog: it traps the focus, closes on Escape and gives the focus back. */
export function Dialog({ open, onClose, title, testId, sheet, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = `${testId}-title`;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open === open) return;
    if (open) dialog.showModal();
    else dialog.close();
  }, [open]);

  // The end of a dialog inside this one arrives here too, and must not close both.
  const closeItself = (event: SyntheticEvent) => {
    if (event.target === event.currentTarget) onClose();
  };
  const closeFromBackdrop = (event: MouseEvent) => {
    if (event.target === event.currentTarget) onClose();
  };

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes a modal dialog
    <dialog
      ref={ref}
      id={open ? `${testId}-dialog` : undefined}
      data-testid={open ? `${testId}-dialog` : undefined}
      aria-labelledby={open ? titleId : undefined}
      onClose={closeItself}
      onClick={closeFromBackdrop}
      className={sheet ? 'sheet' : 'dialog'}
    >
      {open && (
        <div className={cx('flex flex-col', sheet && 'max-h-[90dvh] sm:h-dvh sm:max-h-none')}>
          <div className="flex items-center justify-between gap-4 py-3 pr-3 pl-6">
            <h2 id={titleId} data-testid={titleId} className="text-heading">
              {title}
            </h2>
            <IconButton icon="close" label="Close" data-testid={`${testId}-close`} onClick={onClose} />
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
