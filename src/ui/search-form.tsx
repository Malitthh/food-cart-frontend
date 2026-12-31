import Form from 'next/form';
import type { ReactNode } from 'react';
import { Button } from './button';

type Keep = Record<string, string | undefined>;
export type SearchProps = { label: string; value: string; keep?: Keep };

export const SEARCH_LOOK = 'flex w-full max-w-sm items-end gap-2';

/** `keep` carries the other filters along, or a search would silently drop them. */
export function SearchFields({ label, value, keep = {} }: SearchProps): ReactNode {
  return (
    <>
      {Object.entries(keep).map(
        ([name, kept]) => kept && <input key={name} type="hidden" name={name} value={kept} />,
      )}
      <label className="flex-1">
        <span className="sr-only">{label}</span>
        <input
          key={value}
          name="q"
          type="search"
          maxLength={60}
          defaultValue={value}
          placeholder={label}
          className="control"
        />
      </label>
      <Button type="submit" look="line">
        Search
      </Button>
    </>
  );
}

/** Searches products. The word is in the address, so the list can be shared and "back" works. */
export function SearchForm({ action, ...fields }: SearchProps & { action: string }) {
  return (
    <Form action={action} role="search" className={SEARCH_LOOK}>
      <SearchFields {...fields} />
    </Form>
  );
}
