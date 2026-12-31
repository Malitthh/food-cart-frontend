'use client';

import { Icon } from '@/ui/icon';
import { RollingNumber } from '@/ui/rolling-number';
import { MAX_QUANTITY } from './store';

type Props = { name: string; quantity: number; max: number; onChange: (quantity: number) => void };

/** One group with a spoken name per product, because "minus, 2, plus" alone says nothing. */
export function Stepper({ name, quantity, max, onChange }: Props) {
  const limit = Math.min(max, MAX_QUANTITY);
  const isFull = quantity >= limit;
  const button = 'state grid size-11 shrink-0 place-items-center rounded-md aria-disabled:opacity-40';
  return (
    <fieldset className="flex items-center justify-between rounded-md bg-primary-soft text-on-primary-soft">
      <legend className="sr-only">Quantity of {name}</legend>
      <button
        type="button"
        className={button}
        aria-label={quantity === 1 ? `Remove ${name}` : 'One less'}
        onClick={() => onChange(quantity - 1)}
      >
        <Icon name={quantity === 1 ? 'trash' : 'remove'} size={20} />
      </button>
      <output className="min-w-7 overflow-hidden text-center font-bold tabular-nums">
        <RollingNumber value={quantity} />
      </output>
      {/* Not `disabled`: that would drop the keyboard focus right when the last item is added. */}
      <button
        type="button"
        className={button}
        data-next-focus
        aria-label={isFull ? `One more. There are no more than ${limit}` : 'One more'}
        aria-disabled={isFull}
        onClick={() => !isFull && onChange(quantity + 1)}
      >
        <Icon name="add" size={20} />
      </button>
    </fieldset>
  );
}
