import type { RatingSummary } from '@/api/platform-schemas';
import { Icon } from '@/ui/icon';

/** The average in large digits, and how many gave five stars, four stars, down to one. */
export function Summary({ title, summary }: { title: string; summary: RatingSummary }) {
  const { average, count, byStars } = summary;
  const most = Math.max(...byStars, 1);
  return (
    <section data-testid="rating-summary" aria-label={title} className="rating-summary">
      <div>
        <h2 className="font-text text-base font-semibold text-ink-soft">{title}</h2>
        <p className="flex items-center gap-2 font-head text-display font-bold tabular-nums">
          {average === null ? '–' : average.toFixed(1)}
          <span className="text-honey-sign">
            <Icon name="star-full" size={32} />
          </span>
        </p>
        <p className="text-ink-soft">
          {count} {count === 1 ? 'review' : 'reviews'}
        </p>
      </div>
      <ol className="grid flex-1 gap-1">
        {byStars.toReversed().map((given, index) => {
          const stars = 5 - index;
          return (
            <li
              data-testid="rating-share"
              data-id={stars}
              key={stars}
              className="flex items-center gap-3 tabular-nums"
            >
              <span className="w-12 whitespace-nowrap text-ink-soft">
                {stars} <span className="text-[0.875rem]">{stars === 1 ? 'star' : 'stars'}</span>
              </span>
              <span aria-hidden="true" className="rating-bar">
                <span style={{ width: `${(given / most) * 100}%` }} />
              </span>
              <span className="w-8 text-right">{given}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
