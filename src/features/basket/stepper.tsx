'use client';

import { cx } from '@/lib/cx';
import { Icon } from '@/ui/icon';
import { MAX_QUANTITY } from './store';

type Props = {
  name: string;
  quantity: number;
  max: number;
  onChange: (quantity: number) => void;
  className?: string;
};

/** One group with a spoken name per product, because "minus, 2, plus" alone says nothing. */
export function Stepper({ name, quantity, max, onChange, className }: Props) {
  const limit = Math.min(max, MAX_QUANTITY);
  const button = 'state grid size-10 place-items-center rounded-md disabled:opacity-40';
  return (
    <fieldset
      className={cx(
        'inline-flex w-fit items-center rounded-md border border-line bg-surface text-ink shadow-raised',
        className,
      )}
    >
      <legend className="sr-only">Quantity of {name}</legend>
      <button
        type="button"
        className={button}
        aria-label={quantity === 1 ? `Remove ${name}` : 'One less'}
        onClick={() => onChange(quantity - 1)}
      >
        <Icon name={quantity === 1 ? 'trash' : 'remove'} size={20} />
      </button>
      <output className="min-w-7 text-center font-bold tabular-nums">{quantity}</output>
      <button
        type="button"
        className={button}
        aria-label="One more"
        disabled={quantity >= limit}
        onClick={() => onChange(quantity + 1)}
      >
        <Icon name="add" size={20} />
      </button>
    </fieldset>
  );
}
