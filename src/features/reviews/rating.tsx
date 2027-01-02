import type { Product, Review } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { Icon } from '@/ui/icon';

const FIVE = [1, 2, 3, 4, 5];

const reviews = (count: number) => `${count} ${count === 1 ? 'review' : 'reviews'}`;

/** The average as a number, because half a star says less than "4.5". Nothing at all without a review. */
export function Rating({ rating, long }: { rating: Product['rating']; long?: boolean }) {
  const { average, count } = rating;
  if (average === null) return null;
  return (
    <span data-testid="rating-average" className="flex items-center gap-1 whitespace-nowrap tabular-nums">
      <span className="text-honey-sign">
        <Icon name="star-full" size={long ? 20 : 16} />
      </span>
      <span className="font-semibold">{average.toFixed(1)}</span>
      <span className="sr-only">of 5 stars, </span>
      <span className="text-ink-soft">
        {long ? reviews(count) : <span aria-hidden="true">({count})</span>}
        {!long && <span className="sr-only">{reviews(count)}</span>}
      </span>
    </span>
  );
}

export function Stars({ stars }: Pick<Review, 'stars'>) {
  return (
    <span role="img" data-testid="stars" aria-label={`${stars} of 5 stars`} className="flex gap-0.5">
      {FIVE.map((value) => (
        <span key={value} className={cx(value <= stars ? 'text-honey-sign' : 'text-outline')}>
          <Icon name={value <= stars ? 'star-full' : 'star'} size={18} />
        </span>
      ))}
    </span>
  );
}
