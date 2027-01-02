'use client';

import { digitsFor, numberError } from '@/lib/limits';
import { Icon } from '@/ui/icon';
import { RollingNumber } from '@/ui/rolling-number';
import { useToast } from '@/ui/toast';
import { maxPerLine } from './store';

const HOME_LIMIT = maxPerLine(false);

type Props = { name: string; quantity: number; max: number; onChange: (quantity: number) => void };

/** Nobody presses "plus" two hundred times. The number counts when the field is left, or with Enter. */
function TypedQuantity({ name, quantity, max, onChange }: Props) {
  const toast = useToast();
  const save = (field: HTMLInputElement) => {
    const text = field.value.trim();
    const typed = /^\d+$/.test(text) ? Number(text) : 0;
    if (typed === quantity) return;
    if (typed >= 1 && typed <= max) return onChange(typed);
    // The old number comes back, so what stands there is always what will be ordered.
    field.value = String(quantity);
    toast(numberError({ min: 1, max }), true);
  };
  return (
    <input
      data-testid="quantity-input"
      type="text"
      inputMode="numeric"
      aria-label={`Quantity of ${name}`}
      defaultValue={quantity}
      maxLength={digitsFor({ min: 1, max })}
      className="h-9 w-13 rounded-sm border border-outline bg-surface text-center font-bold text-ink tabular-nums"
      onBlur={(event) => save(event.currentTarget)}
      onKeyDown={(event) => event.key === 'Enter' && save(event.currentTarget)}
    />
  );
}

/** One group with a spoken name per product, because "minus, 2, plus" alone says nothing. */
export function Stepper({ name, quantity, max, onChange }: Props) {
  const isFull = quantity >= max;
  const button = 'state grid size-11 shrink-0 place-items-center rounded-md aria-disabled:opacity-40';
  return (
    <fieldset
      data-testid="quantity"
      className="flex items-center justify-between rounded-md bg-primary-soft text-on-primary-soft"
    >
      <legend className="sr-only">Quantity of {name}</legend>
      <button
        data-testid="quantity-less"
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
        <output
          data-testid="quantity-value"
          className="min-w-7 overflow-hidden text-center font-bold tabular-nums"
        >
          <RollingNumber value={quantity} />
        </output>
      )}
      {/* Not `disabled`: that would drop the keyboard focus right when the last item is added. */}
      <button
        data-testid="quantity-more"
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
