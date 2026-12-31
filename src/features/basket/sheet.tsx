'use client';

import { usePathname } from 'next/navigation';
import { formatMoney } from '@/lib/money';
import { Dialog } from '@/ui/dialog';
import { Icon } from '@/ui/icon';
import { BasketContents } from './contents';
import { useBasketState } from './provider';

const items = (count: number) => `${count} ${count === 1 ? 'item' : 'items'}`;

export function BasketButton() {
  const { count, checked, setOpen } = useBasketState();
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label={`Basket, ${items(count)}`}
      className="btn btn-filled state relative px-3.5"
    >
      <Icon name="basket" />
      <span className="min-w-4 tabular-nums">{count}</span>
      {checked && (
        <span className="hidden tabular-nums lg:inline">{formatMoney(checked.quote.goodsCents)}</span>
      )}
    </button>
  );
}

/** Pages where a basket bar would only be in the way. */
const QUIET = ['/basket', '/checkout'];

export function BasketSheet() {
  const { count, checked, isOpen, setOpen } = useBasketState();
  const isQuiet = QUIET.includes(usePathname());
  const close = () => setOpen(false);
  return (
    <>
      {count > 0 && !isQuiet && (
        <div className="sticky bottom-0 z-30 mt-auto border-t border-line bg-surface p-3 lg:hidden">
          <button type="button" className="btn btn-filled state w-full px-4" onClick={() => setOpen(true)}>
            <Icon name="basket" />
            <span className="flex-1 text-left">View basket, {items(count)}</span>
            <span className="tabular-nums">{checked && formatMoney(checked.quote.goodsCents)}</span>
          </button>
        </div>
      )}
      <Dialog open={isOpen} onClose={close} title="Your basket" sheet>
        <BasketContents onLeave={close} />
      </Dialog>
    </>
  );
}
