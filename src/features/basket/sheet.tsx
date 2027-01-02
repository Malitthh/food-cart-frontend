'use client';

import { Dialog } from '@/ui/dialog';
import { BasketContents } from './contents';
import { useBasketState } from './provider';

export function BasketSheet() {
  const { isOpen, setOpen } = useBasketState();
  const close = () => setOpen(false);
  return (
    <Dialog testId="basket" open={isOpen} onClose={close} title="Your basket" sheet>
      <BasketContents onLeave={close} />
    </Dialog>
  );
}
