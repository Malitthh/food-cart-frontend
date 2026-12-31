'use client';

import { useRouter } from 'next/navigation';
import { toQuery } from '@/api/client';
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
};

/** Small choices beside the tabs. A choice counts at once; without scripts there is a button. */
export function FilterSelects({ action, keep, filters }: Props) {
  const router = useRouter();
  const choose = (name: string, value: string) => {
    const now = Object.fromEntries(filters.map((filter) => [filter.name, filter.value]));
    router.push(action + toQuery({ ...keep, ...now, [name]: value }));
  };
  return (
    <form action={action} className="filter-selects">
      <HiddenFields keep={keep} />
      {filters.map(({ name, label, value, options }) => (
        <select
          key={name}
          name={name}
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
      <noscript>
        <button type="submit" className="btn btn-line">
          Show
        </button>
      </noscript>
    </form>
  );
}
