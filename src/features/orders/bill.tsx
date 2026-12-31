import type { Order } from '@/api/schemas';
import { Totals } from '@/features/basket/totals';
import { timeName } from '@/lib/delivery';
import { formatMoney } from '@/lib/money';
import { Photo } from '@/ui/photo';

/** What was bought, at the prices of that day, and where it goes. */
export function Bill({ order, now }: { order: Order; now: Date }) {
  const { address } = order;
  return (
    <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[1.6fr_1fr]">
      <section aria-labelledby="bill-items">
        <h2 id="bill-items" className="text-heading">
          What you ordered
        </h2>
        <ul className="divide-y divide-line">
          {order.items.map((line) => (
            <li key={line.productId} className="flex items-center gap-4 py-3">
              <Photo image={line.image} sizes="56px" className="size-14 rounded-md" />
              <p className="flex-1">
                <span className="font-semibold">{line.name}</span>
                <span className="block text-[0.9375rem] text-ink-soft tabular-nums">
                  {line.quantity} × {line.unit}, {formatMoney(line.priceCents)} each
                </span>
              </p>
              <p className="font-semibold tabular-nums">{formatMoney(line.lineCents)}</p>
            </li>
          ))}
        </ul>
        <div className="border-t border-line pt-4">
          <Totals amounts={order} />
        </div>
      </section>
      <section aria-labelledby="bill-address">
        <h2 id="bill-address" className="text-heading">
          Delivery
        </h2>
        <p className="mt-2 font-semibold">{timeName(order.delivery, now)}</p>
        <address className="mt-2 leading-relaxed not-italic">
          {[
            address.name,
            address.line1,
            address.line2,
            `${address.city} ${address.postalCode}`,
            address.phone,
          ]
            .filter(Boolean)
            .map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
        </address>
        <h2 className="mt-7 text-heading">Payment</h2>
        <p className="mt-1">{formatMoney(order.totalCents)} in cash at the door</p>
      </section>
    </div>
  );
}
