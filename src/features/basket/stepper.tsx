'use client';

import { Icon } from '@/ui/icon';
import { RollingNumber } from '@/ui/rolling-number';
import { maxPerLine } from './store';

const HOME_LIMIT = maxPerLine('customer');

type Props = { name: string; quantity: number; max: number; onChange: (quantity: number) => void };

/** Nobody presses "plus" two hundred times. The number counts when the field is left, or with Enter. */
function TypedQuantity({ name, quantity, max, onChange }: Props) {
  const save = (text: string) => {
    const typed = Number.parseInt(text, 10);
    if (typed > 0 && typed !== quantity) onChange(Math.min(typed, max));
  };
  return (
    <input
      type="text"
      inputMode="numeric"
      aria-label={`Quantity of ${name}`}
      defaultValue={quantity}
      maxLength={3}
      className="h-9 w-13 rounded-sm border border-outline bg-surface text-center font-bold text-ink tabular-nums"
      onBlur={(event) => save(event.target.value)}
      onKeyDown={(event) => event.key === 'Enter' && save(event.currentTarget.value)}
    />
  );
}

/** One group with a spoken name per product, because "minus, 2, plus" alone says nothing. */
export function Stepper({ name, quantity, max, onChange }: Props) {
  const isFull = quantity >= max;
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
      {max > HOME_LIMIT ? (
        <TypedQuantity key={quantity} name={name} quantity={quantity} max={max} onChange={onChange} />
      ) : (
        <output className="min-w-7 overflow-hidden text-center font-bold tabular-nums">
          <RollingNumber value={quantity} />
        </output>
      )}
      {/* Not `disabled`: that would drop the keyboard focus right when the last item is added. */}
      <button
        type="button"
        className={button}
        data-next-focus
        aria-label={isFull ? `One more. There are no more than ${max}` : 'One more'}
        aria-disabled={isFull}
        onClick={() => !isFull && onChange(quantity + 1)}
      >
        <Icon name="add" size={20} />
      </button>
    </fieldset>
  );
}
