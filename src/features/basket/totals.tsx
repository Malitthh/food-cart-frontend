import { cx } from '@/lib/cx';
import { FREE_DELIVERY_FROM_CENTS, formatMoney } from '@/lib/money';

type Amounts = { goodsCents: number; deliveryCents: number; totalCents: number };

/** How far it is to a free delivery. The bar says the same as the words, for the eye. */
export function FreeDelivery({ goodsCents }: { goodsCents: number }) {
  const missing = FREE_DELIVERY_FROM_CENTS - goodsCents;
  const share = Math.min(1, goodsCents / FREE_DELIVERY_FROM_CENTS);
  return (
    <div className="grid gap-2 text-[0.9375rem]">
      <p className="tabular-nums">
        {missing > 0 ? `${formatMoney(missing)} more for free delivery` : 'Your delivery is free'}
      </p>
      <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-surface-high">
        <div
          className="h-full origin-left bg-turmeric transition-transform duration-(--time-move) ease-out"
          style={{ transform: `scaleX(${share})` }}
        />
      </div>
    </div>
  );
}

/** The sums as the back end worked them out. The browser only prints them. */
export function Totals({ amounts, isOld }: { amounts: Amounts; isOld?: boolean }) {
  const { goodsCents, deliveryCents, totalCents } = amounts;
  return (
    <dl
      aria-busy={isOld || undefined}
      className={cx('grid grid-cols-[1fr_auto] gap-y-1.5 tabular-nums', isOld && 'opacity-60')}
    >
      <dt>Goods</dt>
      <dd className="text-right">{formatMoney(goodsCents)}</dd>
      <dt>Delivery</dt>
      <dd className="text-right">{deliveryCents === 0 ? 'Free' : formatMoney(deliveryCents)}</dd>
      <dt className="mt-2 border-t border-line pt-3 text-heading font-bold">Total</dt>
      <dd className="mt-2 border-t border-line pt-3 text-right text-heading font-bold">
        {formatMoney(totalCents)}
      </dd>
    </dl>
  );
}
