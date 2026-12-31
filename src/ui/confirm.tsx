'use client';

import { type ReactNode, useState } from 'react';
import { Button } from './button';
import { Dialog } from './dialog';

type Props = {
  button: string;
  /** A longer name for screen readers, when several rows have the same button. */
  label?: string;
  title: string;
  yes: string;
  small?: boolean;
  /** Filled when it is a step forward, and not something to be careful with. */
  look?: 'line' | 'filled' | 'text';
  isBusy?: boolean;
  onYes: () => Promise<unknown>;
  children: ReactNode;
  className?: string;
};

/** Asks once before something that cannot be undone, and says what will happen. */
export function Confirm({
  button,
  label,
  title,
  yes,
  small,
  look = 'line',
  isBusy,
  onYes,
  children,
  className,
}: Props) {
  const [isOpen, setOpen] = useState(false);
  const confirm = async () => {
    await onYes();
    setOpen(false);
  };
  return (
    <>
      <Button
        look={look}
        small={small}
        aria-label={label}
        className={className}
        onClick={() => setOpen(true)}
      >
        {button}
      </Button>
      <Dialog open={isOpen} onClose={() => setOpen(false)} title={title}>
        <div className="grid gap-6 px-6 pb-6">
          <p>{children}</p>
          <div className="flex flex-wrap justify-end gap-3">
            <Button look="text" onClick={() => setOpen(false)}>
              No, go back
            </Button>
            <Button look={look === 'filled' ? 'filled' : 'danger'} busy={isBusy} onClick={confirm}>
              {yes}
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
