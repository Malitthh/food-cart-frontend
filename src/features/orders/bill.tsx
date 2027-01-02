import Link from 'next/link';
import { Fragment } from 'react';
import type { Order } from '@/api/schemas';
import { Totals } from '@/features/basket/totals';
import { timeName } from '@/lib/delivery';
import { formatMoney } from '@/lib/money';
import { sourceText } from '@/lib/ways';
import { Photo } from '@/ui/photo';

/** What was bought, at the prices of that day, and where it goes. */
export function Bill({ order, now }: { order: Order; now: Date }) {
  const { address } = order;
  return (
    <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[1fr_22rem] xl:grid-cols-[1fr_25rem]">
      <section data-testid="bill-items-section" aria-labelledby="bill-items">
        <h2 id="bill-items" className="text-heading">
          What is in it
        </h2>
        <ul data-testid="bill-lines" className="divide-y divide-line">
          {order.items.map((line) => (
            <li
              data-testid="bill-line"
              data-id={line.productId}
              key={line.productId}
              className="bill-line flex items-center gap-4 py-3"
            >
              <Photo image={line.image} photoId={line.photoId} sizes="56px" className="size-14 rounded-md" />
              <p className="flex-1 wrap-anywhere">
                <span className="font-semibold">{line.name}</span>
                <span className="block text-[0.9375rem] text-ink-soft tabular-nums">
                  {line.quantity} × {line.unit}, {formatMoney(line.priceCents)} each
                </span>
              </p>
              <p data-testid="bill-line-total" className="font-semibold tabular-nums">
                {formatMoney(line.lineCents)}
              </p>
            </li>
          ))}
        </ul>
        {order.meals.length > 0 && (
          <p className="border-t border-line py-4">
            Recipes for it:{' '}
            {order.meals.map(({ recipeId, name, people, portion }, index) => (
              <Fragment key={recipeId}>
                {index > 0 && ', '}
                <Link
                  data-testid="bill-recipe"
                  href={`/menus/${recipeId}?people=${people}&portion=${portion}`}
                  className="font-semibold text-primary underline"
                >
                  {name}
                </Link>
              </Fragment>
            ))}
          </p>
        )}
        <div className="border-t border-line pt-4">
          <Totals amounts={order} />
        </div>
      </section>
      <section data-testid="bill-address-section" aria-labelledby="bill-address">
        <h2 id="bill-address" className="text-heading">
          Delivery
        </h2>
        <p data-testid="bill-time" className="mt-2 font-semibold">
          {timeName(order.delivery, now)}
        </p>
        <address data-testid="bill-address" className="mt-2 leading-relaxed not-italic wrap-anywhere">
          {[
            order.business?.name,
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
        <p className="mt-3 text-ink-soft">{sourceText(order)}</p>
        {order.reference && <p className="mt-3">Your reference: {order.reference}</p>}
        <h2 className="mt-7 text-heading">Payment</h2>
        <p className="mt-1">{formatMoney(order.totalCents)} in cash at the door</p>
      </section>
    </div>
  );
}
