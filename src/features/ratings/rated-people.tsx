import Link from 'next/link';
import type { RatedPerson, RatingSummary } from '@/api/platform-schemas';
import { Icon } from '@/ui/icon';

type Props = {
  title: string;
  summary: RatingSummary;
  people: RatedPerson[];
  chosen?: string | undefined;
  hrefOf: (person: RatedPerson) => string;
};

/** As many as fit without hiding the reviews themselves. */
const SHOWN = 4;

/** All stores, or all drivers: the average, and below it each one. The most unhappy buyers lately come first. */
export function RatedPeople({ title, summary, people, chosen, hrefOf }: Props) {
  const line = (person: RatedPerson) => (
    <li data-testid="rated-person" data-id={person.id} key={person.id}>
      <Link
        data-testid="rated-person-link"
        href={hrefOf(person)}
        aria-current={person.id === chosen ? 'true' : undefined}
        className="rated-line state"
      >
        <span className="truncate font-semibold">{person.name}</span>
        {person.lowNow > 0 && <span className="rated-low">{person.lowNow} not happy</span>}
        <span className="flex items-center justify-end gap-1 tabular-nums">
          <span className="text-honey-sign">
            <Icon name="star-full" size={16} />
          </span>
          {person.average.toFixed(1)}
        </span>
      </Link>
    </li>
  );
  const [first, rest] = [people.slice(0, SHOWN), people.slice(SHOWN)];
  return (
    <section data-testid="rated-people" aria-label={title} className="rated-card">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-heading">{title}</h2>
        <p className="text-ink-soft tabular-nums">
          <span className="font-semibold text-ink">{summary.average?.toFixed(1) ?? '–'}</span> from{' '}
          {summary.count}
        </p>
      </div>
      <ul className="mt-2">{first.map(line)}</ul>
      {rest.length > 0 && (
        <details data-testid="rated-more" open={rest.some(({ id }) => id === chosen)} className="rated-more">
          <summary data-testid="rated-more-toggle">{rest.length} more</summary>
          <ul>{rest.map(line)}</ul>
        </details>
      )}
    </section>
  );
}
