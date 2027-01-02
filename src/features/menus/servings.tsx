'use client';

import type { ReactNode } from 'react';
import { PORTIONS, type Portion } from '@/api/schemas';
import { MAX_PEOPLE, PORTION_NAMES, peopleText } from '@/lib/amounts';
import { Icon } from '@/ui/icon';

type Servings = { people: number; portion: Portion };
type Props = Servings & { onChange: (change: Partial<Servings>) => void; children?: ReactNode };

/** For how many, and how hungry they are. What else belongs in this row comes first, as children. */
export function ServingsField({ people, portion, onChange, children }: Props) {
  const button = 'state grid size-11 place-items-center rounded-md aria-disabled:opacity-40';
  const step = (by: number) => {
    const next = people + by;
    if (next >= 1 && next <= MAX_PEOPLE) onChange({ people: next });
  };
  return (
    <div className="flex flex-wrap gap-x-8 gap-y-4">
      {children}
      <fieldset data-testid="people">
        <legend className="mb-1.5 font-semibold">Who eats?</legend>
        <div className="flex items-center rounded-md bg-primary-soft text-on-primary-soft">
          <button
            data-testid="people-less"
            type="button"
            className={button}
            aria-label="One person less"
            aria-disabled={people === 1}
            onClick={() => step(-1)}
          >
            <Icon name="remove" size={20} />
          </button>
          <output data-testid="people-value" className="min-w-24 text-center font-bold tabular-nums">
            {peopleText(people)}
          </output>
          <button
            data-testid="people-more"
            type="button"
            className={button}
            aria-label="One person more"
            aria-disabled={people === MAX_PEOPLE}
            onClick={() => step(1)}
          >
            <Icon name="add" size={20} />
          </button>
        </div>
      </fieldset>
      <fieldset data-testid="portion">
        <legend className="mb-1.5 font-semibold">How large is a portion?</legend>
        <div className="segments">
          {PORTIONS.map((value) => (
            <label key={value} className="segment">
              <input
                data-testid="portion-input"
                type="radio"
                name="portion"
                value={value}
                checked={value === portion}
                onChange={() => onChange({ portion: value })}
              />
              {PORTION_NAMES[value]}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
