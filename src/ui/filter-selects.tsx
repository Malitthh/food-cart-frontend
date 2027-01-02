'use client';

import { useRouter } from 'next/navigation';
import { toQuery } from '@/api/client';
import { kebab } from '@/lib/kebab';
import { type DayChoice, DayFilter } from './day-filter';
import { HiddenFields, type Keep } from './search-form';

export type Filter = {
  name: string;
  label: string;
  value: string | undefined;
  /** Value and words. The first one shows everything, so its value is empty. */
  options: [string, string][];
};
type Props = {
  /** The page of the list. */
  action: string;
  /** The other choices on this page, which stay. */
  keep: Keep;
  filters: Filter[];
  day?: DayChoice;
};

/** Small choices beside the tabs. A choice counts at once; without scripts there is a button. */
export function FilterSelects({ action, keep, filters, day }: Props) {
  const router = useRouter();
  const choose = (name: string, value: string) => {
    const all = day ? [...filters, day] : filters;
    const now = Object.fromEntries(all.map((filter) => [filter.name, filter.value]));
    router.push(action + toQuery({ ...keep, ...now, [name]: value }));
  };
  if (filters.length === 0 && !day) return null;
  return (
    <form
      action={action}
      id="list-filters"
      name="list-filters"
      data-testid="list-filters"
      className="filter-selects"
    >
      <HiddenFields keep={keep} />
      {filters.map(({ name, label, value, options }) => (
        <select
          key={name}
          id={`filter-${name}`}
          name={name}
          data-testid={`filter-${kebab(name)}`}
          aria-label={label}
          value={value ?? ''}
          onChange={(event) => choose(name, event.target.value)}
          className="control"
        >
          {options.map(([option, words]) => (
            <option key={option} value={option}>
              {words}
            </option>
          ))}
        </select>
      ))}
      {day && <DayFilter {...day} onChoose={(value) => choose(day.name, value)} />}
      <noscript>
        <button type="submit" data-testid="filter-submit" className="btn btn-line">
          Show
        </button>
      </noscript>
    </form>
  );
}
