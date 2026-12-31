'use client';

import { useState } from 'react';
import { cx } from '@/lib/cx';
import { Icon } from '@/ui/icon';
import { AreaDialog } from './area-dialog';
import type { Area } from './place';

function wordsFor(area: Area | null): [string, string] {
  if (!area) return ['Where do you live?', 'Choose your suburb'];
  if (!area.delivers) return ['Too far for us', area.to.city];
  return ['Delivering to', `${area.to.city} · from ${area.warehouse.name}`];
}

/** Two lines beside the logo on a wide screen, one line under the search on a small one. */
export function AreaButton({ area, className }: { area: Area | null; className?: string }) {
  const [isOpen, setOpen] = useState(false);
  const [above, below] = wordsFor(area);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={cx('head-link state min-w-0 text-left', className)}
      >
        <span className="text-primary">
          <Icon name="pin" size={24} />
        </span>
        <span className="flex min-w-0 items-baseline gap-x-1.5 lg:block lg:leading-tight">
          <span className="font-normal text-ink-soft max-[22.5rem]:hidden lg:block lg:text-[0.875rem]">
            {above}
          </span>{' '}
          <span className="block truncate">{below}</span>
        </span>
      </button>
      <AreaDialog area={area} open={isOpen} onClose={() => setOpen(false)} />
    </>
  );
}
