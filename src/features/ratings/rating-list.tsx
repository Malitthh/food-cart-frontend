import Link from 'next/link';
import type { GivenRating } from '@/api/platform-schemas';
import { Stars } from '@/features/reviews/rating';
import { formatLongDay, plainDay } from '@/lib/dates';

const KIND = { store: 'Store', driver: 'Driver' };
const LOW = 2;

type Props = {
  ratings: GivenRating[];
  now: Date;
  /** Only where more than one is rated. */ withName?: boolean;
};

function dayName(day: string, now: Date) {
  if (day === plainDay(now)) return 'Today';
  return day === plainDay(now, -1) ? 'Yesterday' : formatLongDay(day);
}

/** What buyers wrote, day by day, without their names: a store or a driver gets the words and not the person. */
export function RatingList({ ratings, now, withName = false }: Props) {
  const days = new Map<string, GivenRating[]>();
  for (const rating of ratings) {
    const day = plainDay(new Date(rating.at));
    days.set(day, [...(days.get(day) ?? []), rating]);
  }
  return (
    <div className="grid gap-7">
      {[...days].map(([day, given]) => (
        <section key={day} aria-label={dayName(day, now)}>
          <h3 className="border-b border-line pb-2 font-text text-base font-semibold text-ink-soft">
            {dayName(day, now)}
          </h3>
          <ul className="divide-y divide-line">
            {given.map((rating) => (
              <li key={rating.id} className="rating-row">
                <Stars stars={rating.stars} />
                <div className="min-w-0">
                  {withName && (
                    <p>
                      <span className="font-semibold">{rating.name}</span>{' '}
                      <span className="text-ink-soft">{KIND[rating.about]}</span>
                    </p>
                  )}
                  <p className={rating.text ? 'max-w-prose' : 'text-ink-soft'}>
                    {rating.text || 'Only stars, no words'}
                  </p>
                </div>
                {rating.orderId && (
                  <Link href={`/store/orders/${rating.orderId}`} className="rating-order">
                    {rating.stars <= LOW ? 'Look at the order' : 'Order'}
                    <span className="sr-only"> {rating.number}</span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
