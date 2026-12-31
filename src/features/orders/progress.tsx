import type { Order } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { formatMoment } from '@/lib/dates';
import { timeName } from '@/lib/delivery';
import { ORDER_NAMES_FOR_CUSTOMERS } from '@/lib/labels';
import { STEPS, stepOf, WORDS } from './steps';
import { Track } from './track';

const tripText = ({ driver, plate, stopsBefore }: NonNullable<Order['trip']>) =>
  stopsBefore === 0
    ? `${driver} comes to you next, with ${plate}.`
    : `${driver} comes with ${plate}. ${stopsBefore} ${stopsBefore === 1 ? 'stop is' : 'stops are'} before you.`;

/** The state of an order at a glance: where it is, and when each step was. */
export function OrderProgress({ order, now }: { order: Order; now: Date }) {
  const { status, history, trip } = order;
  const isCancelled = status === 'cancelled';
  const isOpen = !isCancelled && status !== 'delivered';
  const steps: Order['history'][number]['status'][] = isCancelled
    ? history.map((entry) => entry.status)
    : [...STEPS];

  return (
    <section aria-labelledby="progress" className="rounded-lg bg-surface-low px-4 py-6 sm:p-8">
      <h2 id="progress" className="text-title">
        {WORDS[status].title}
      </h2>
      {isOpen && <p className="mt-2 text-heading font-bold">{timeName(order.delivery, now)}</p>}
      <p className="mt-1.5 text-ink-soft">
        {WORDS[status].text}
        {trip && ` ${tripText(trip)}`}
      </p>
      {!isCancelled && <Track done={stepOf(status)} />}
      <ol className={cx('mt-4 grid grid-cols-4 gap-1 text-center', isCancelled && 'max-w-md grid-cols-2')}>
        {steps.map((step) => {
          const entry = history.find((change) => change.status === step);
          return (
            <li key={step} className="text-[0.8125rem] leading-snug sm:text-[0.9375rem]">
              <p className={cx('sm:text-base', entry ? 'font-semibold' : 'text-ink-soft')}>
                {ORDER_NAMES_FOR_CUSTOMERS[step]}
              </p>
              <p className="mt-0.5 text-ink-soft">
                {entry ? <time dateTime={entry.at}>{formatMoment(entry.at)}</time> : 'Not yet'}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
