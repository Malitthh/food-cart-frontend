import type { Order } from '@/api/schemas';
import { timeName } from '@/lib/delivery';
import { withPlate } from '@/lib/rides';
import { OrderSteps } from './order-steps';
import { WORDS } from './steps';

function tripText(trip: NonNullable<Order['trip']>) {
  const { driver, stopsBefore } = trip;
  if (stopsBefore === 0) return `${driver} comes to you next${withPlate(trip)}.`;
  const stops = `${stopsBefore} ${stopsBefore === 1 ? 'stop is' : 'stops are'} before you.`;
  return `${driver} comes to you${withPlate(trip)}. ${stops}`;
}

/** The state of an order at a glance: where it is, and when each step was. */
export function OrderProgress({ order, now }: { order: Order; now: Date }) {
  const { status, trip } = order;
  const isOpen = status !== 'cancelled' && status !== 'delivered';

  return (
    <section
      data-testid="order-progress"
      data-status={order.status}
      aria-labelledby="progress"
      className="rounded-lg bg-surface-low px-4 py-6 sm:p-8"
    >
      <h2 data-testid="order-progress-title" id="progress" className="text-title">
        {WORDS[status].title}
      </h2>
      {isOpen && <p className="mt-2 text-heading font-bold">{timeName(order.delivery, now)}</p>}
      <p className="mt-1.5 text-ink-soft">
        {WORDS[status].text}
        {trip && ` ${tripText(trip)}`}
      </p>
      <OrderSteps order={order} />
    </section>
  );
}
