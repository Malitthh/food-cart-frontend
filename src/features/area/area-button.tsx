'use client';

import { useState } from 'react';
import { cx } from '@/lib/cx';
import { Icon } from '@/ui/icon';
import { AreaDialog } from './area-dialog';
import { type Area, storeFor } from './place';

/** What it is, the suburb, and where the food comes from. The last one only stands where it has room. */
function wordsFor(area: Area | null): [above: string, below: string, from?: string] {
  if (!area) return ['Where do you live?', 'Choose your suburb'];
  if (!storeFor(area)) return ['Too far for us', area.to.city];
  return [
    area.delivers ? 'Delivering to' : 'Large orders to',
    area.to.city,
    ` · from ${area.warehouse.name}`,
  ];
}

/** Two lines beside the logo on a wide screen, one line under the search on a small one. */
export function AreaButton({ area, className }: { area: Area | null; className?: string }) {
  const [isOpen, setOpen] = useState(false);
  const [above, below, from] = wordsFor(area);
  return (
    <>
      <button
        data-testid="area-button"
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={cx('head-link state min-w-0 text-left', className)}
      >
        <span className="text-primary">
          <Icon name="pin" size={24} />
        </span>
        <span className="flex min-w-0 items-baseline gap-x-1.5 xl:block xl:leading-tight">
          <span
            className={cx(
              'font-normal text-ink-soft xl:block xl:text-[0.875rem]',
              area ? 'max-[22.5rem]:hidden' : 'max-sm:hidden',
            )}
          >
            {above}
          </span>{' '}
          <span className="block truncate">
            {below}
            {from && <span className="max-md:hidden xl:hidden">{from}</span>}
          </span>
        </span>
      </button>
      <AreaDialog area={area} open={isOpen} onClose={() => setOpen(false)} />
    </>
  );
}
