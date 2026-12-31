import Form from 'next/form';
import { Button } from './button';

type Props = { action: string; label: string; value: string; keep?: Record<string, string | undefined> };

/** Searches a list. `keep` carries the other filters along, or a search would silently drop them. */
export function SearchForm({ action, label, value, keep = {} }: Props) {
  return (
    <Form action={action} role="search" className="flex w-full max-w-sm items-end gap-2">
      {Object.entries(keep).map(
        ([name, kept]) => kept && <input key={name} type="hidden" name={name} value={kept} />,
      )}
      <label className="flex-1">
        <span className="sr-only">{label}</span>
        <input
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
    </Form>
  );
}
