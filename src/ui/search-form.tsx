import Form from 'next/form';
import Link from 'next/link';
import { toQuery } from '@/api/client';
import { Icon } from './icon';

export type Keep = Record<string, string | undefined>;
export type SearchProps = { action: string; label: string; value: string; keep?: Keep };

/** Carries the other filters along, or a search would silently drop them. */
export function HiddenFields({ keep }: { keep: Keep }) {
  return Object.entries(keep).map(
    ([name, kept]) => kept && <input key={name} type="hidden" name={name} value={kept} />,
  );
}

/** One field. The glass is the button, and the cross shows the whole list again. */
export function SearchBox({ action, label, value, keep = {} }: SearchProps) {
  return (
    <div className="search-box">
      <HiddenFields keep={keep} />
      <button type="submit" data-testid="list-search-submit" aria-label="Search" className="icon-btn state">
        <Icon name="search" size={20} />
      </button>
      <input
        key={value}
        id="list-search"
        data-testid="list-search-input"
        name="q"
        type="search"
        aria-label={label}
        maxLength={60}
        defaultValue={value}
        placeholder={label}
        className="control"
      />
      {value && (
        <Link
          href={action + toQuery(keep)}
          aria-label="Clear the search"
          data-testid="list-search-clear"
          className="icon-btn state"
        >
          <Icon name="close" size={18} />
        </Link>
      )}
    </div>
  );
}

/** Searches products. The word is in the address, so the list can be shared and "back" works. */
export function SearchForm(props: SearchProps) {
  return (
    <Form action={props.action} role="search" data-testid="list-search-form" className="list-search">
      <SearchBox {...props} />
    </Form>
  );
}
