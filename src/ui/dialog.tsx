'use client';

import { type MouseEvent, type ReactNode, useEffect, useId, useRef } from 'react';
import { cx } from '@/lib/cx';
import { IconButton } from './button';

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** A sheet comes from the side on a wide screen and from below on a phone. */
  sheet?: boolean;
  children: ReactNode;
};

/** The browser's own modal dialog: it traps the focus, closes on Escape and gives the focus back. */
export function Dialog({ open, onClose, title, sheet, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open === open) return;
    if (open) dialog.showModal();
    else dialog.close();
  }, [open]);

  const closeFromBackdrop = (event: MouseEvent) => {
    if (event.target === event.currentTarget) onClose();
  };

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes a modal dialog
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={closeFromBackdrop}
      className={sheet ? 'sheet' : 'dialog'}
    >
      {open && (
        <div className={cx('flex flex-col', sheet && 'max-h-[90dvh] sm:h-dvh sm:max-h-none')}>
          <div className="flex items-center justify-between gap-4 py-3 pr-3 pl-6">
            <h2 id={titleId} className="text-heading">
              {title}
            </h2>
            <IconButton icon="close" label="Close" onClick={onClose} />
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
