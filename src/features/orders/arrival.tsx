import type { Order } from '@/api/schemas';
import { Icon } from '@/ui/icon';

type Props = { order: Pick<Order, 'number'>; name: string };

/** Says that the order is in. */
export function OrderArrival({ order, name }: Props) {
  return (
    <section
      data-testid="arrived-section"
      aria-labelledby="arrived"
      className="mb-6 flex items-center gap-x-5 rounded-lg bg-leaf-soft px-5 py-6 text-on-leaf-soft sm:px-8"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-leaf text-surface">
        <Icon name="check" size={26} />
      </span>
      <div role="status">
        <h2 id="arrived" className="text-title">
          Thank you, {name.split(' ')[0]}
        </h2>
        <p className="mt-1 text-lg">
          Your order is in. Its number is{' '}
          <strong data-testid="order-number" className="tabular-nums">
            {order.number}
          </strong>
          .
        </p>
      </div>
    </section>
  );
}
