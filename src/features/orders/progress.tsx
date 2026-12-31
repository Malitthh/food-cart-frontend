import type { Order } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { formatMoment } from '@/lib/dates';
import { ORDER_NAMES } from '@/lib/labels';
import { Icon } from '@/ui/icon';
import { STEPS, stepOf, WORDS } from './steps';

/** The state of an order at a glance: where it is, and for each step when and by whom. */
export function OrderProgress({ order }: { order: Order }) {
  const done = stepOf(order.status);
  const isCancelled = order.status === 'cancelled';
  const steps = isCancelled ? order.history.map((entry) => entry.status) : STEPS;

  return (
    <section aria-labelledby="progress" className="rounded-lg bg-surface-low p-6 sm:p-8">
      <h2 id="progress" className="text-title">
        {WORDS[order.status].title}
      </h2>
      <p className="mt-1.5 text-ink-soft">
        {WORDS[order.status].text}
        {order.vehicle && order.status === 'shipped' && ` It comes with ${order.vehicle.plate}.`}
      </p>
      <ol className="mt-7 grid sm:auto-cols-fr sm:grid-flow-col">
        {steps.map((step, index) => {
          const entry = order.history.find((change) => change.status === step);
          const isLast = index === steps.length - 1;
          return (
            <li key={step} className="relative flex gap-3 pb-6 last:pb-0 sm:block sm:pr-4 sm:pb-0">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={cx(
                    'absolute top-7 bottom-0 left-[0.8125rem] w-0.5 sm:top-[0.8125rem] sm:right-0 sm:bottom-auto sm:left-7 sm:h-0.5 sm:w-auto',
                    index < done - 1 || isCancelled ? 'bg-primary' : 'bg-outline',
                  )}
                />
              )}
              <span
                className={cx(
                  'grid size-7 shrink-0 place-items-center rounded-full',
                  entry ? 'bg-primary text-on-primary' : 'border-2 border-outline bg-surface-low',
                )}
              >
                {entry && <Icon name={step === 'cancelled' ? 'close' : 'check'} size={16} />}
              </span>
              <div className="sm:mt-2.5">
                <p className={entry ? 'font-semibold' : 'text-ink-soft'}>{ORDER_NAMES[step]}</p>
                <p className="text-[0.9375rem] text-ink-soft">
                  {entry ? (
                    <>
                      <time dateTime={entry.at}>{formatMoment(entry.at)}</time>
                      {entry.by.role !== 'customer' && <span className="block">by {entry.by.name}</span>}
                    </>
                  ) : (
                    'Not yet'
                  )}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
