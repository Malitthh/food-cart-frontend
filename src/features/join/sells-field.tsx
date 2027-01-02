'use client';

import { CATEGORIES, type Category } from '@/api/schemas';
import { CATEGORY_NAMES } from '@/lib/labels';
import { ErrorText } from '@/ui/field';
import { Icon } from '@/ui/icon';
import { useNames } from '@/ui/named-form';

type Props = {
  label: string;
  hint: string;
  chosen: Category[];
  onChange: (chosen: Category[]) => void;
  error?: string;
};

/** What a farm or a store sells. It decides which documents we ask for. */
export function SellsField({ label, hint, chosen, onChange, error }: Props) {
  const { id, testId } = useNames('sells');
  const turn = (category: Category) =>
    onChange(CATEGORIES.filter((one) => (one === category ? !chosen.includes(one) : chosen.includes(one))));
  return (
    <fieldset
      data-testid={testId}
      tabIndex={-1}
      aria-invalid={error ? true : undefined}
      aria-describedby={`${id}-hint ${id}-error`}
      className="grid gap-2"
    >
      <legend className="mb-1 font-semibold">{label}</legend>
      <p id={`${id}-hint`} className="text-[0.9375rem] text-ink-soft">
        {hint}
      </p>
      <input type="hidden" name="sells" value={chosen.join()} />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {CATEGORIES.map((category) => (
          <label key={category} className="choice">
            <input
              data-testid={`${testId}-input`}
              value={category}
              type="checkbox"
              checked={chosen.includes(category)}
              onChange={() => turn(category)}
            />
            <span className="flex items-center gap-2 leading-tight font-semibold">
              <span className="max-sm:hidden">
                <Icon name={category} />
              </span>
              {CATEGORY_NAMES[category]}
            </span>
          </label>
        ))}
      </div>
      <ErrorText id={`${id}-error`} testId={`${testId}-error`}>
        {error}
      </ErrorText>
    </fieldset>
  );
}
