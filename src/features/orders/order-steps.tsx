import type { Order } from '@/api/schemas';
import { formatMoment } from '@/lib/dates';
import { ORDER_NAMES_FOR_CUSTOMERS } from '@/lib/labels';
import { Icon, type IconName } from '@/ui/icon';
import { STEPS, stepOf } from './steps';

type Entry = Order['history'][number];

const SIGNS: Record<Entry['status'], IconName> = {
  pending: 'receipt',
  processing: 'box',
  shipped: 'van',
  delivered: 'home',
  cancelled: 'close',
};

/** Somebody without a number plate walks or cycles, so a van would be the wrong picture. */
const signOf = (step: Entry['status'], trip: Order['trip']) =>
  step === 'shipped' && trip && !trip.plate ? 'pin' : SIGNS[step];

function stateOf(index: number, done: number) {
  if (index === done - 1) return 'now';
  return index < done ? 'done' : 'next';
}

/** Each step is a sign with its name and time below. The line between two signs fills when an order moves on. */
export function OrderSteps({ order: { status, history, trip } }: { order: Order }) {
  const isCancelled = status === 'cancelled';
  const steps = isCancelled ? history.map((entry) => entry.status) : STEPS;
  const done = isCancelled ? steps.length : stepOf(status);

  return (
    <ol
      data-testid="order-steps"
      className="order-steps"
      style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
    >
      {steps.map((step, index) => {
        const entry = history.find((change) => change.status === step);
        const state = stateOf(index, done);
        return (
          <li
            data-testid="order-step"
            data-id={step}
            key={step}
            data-state={state}
            aria-current={state === 'now' ? 'step' : undefined}
          >
            <span className="step-sign">
              <Icon name={signOf(step, trip)} size={24} />
            </span>
            <p className="step-name">{ORDER_NAMES_FOR_CUSTOMERS[step]}</p>
            <p className="mt-0.5 text-ink-soft">
              {entry ? <time dateTime={entry.at}>{formatMoment(entry.at)}</time> : 'Not yet'}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
