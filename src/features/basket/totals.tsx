import { cx } from '@/lib/cx';
import { FREE_DELIVERY_FROM_CENTS, formatMoney } from '@/lib/money';

type Amounts = { goodsCents: number; deliveryCents: number; totalCents: number };

/** The sums as the back end worked them out. The browser only prints them. */
export function Totals({ amounts, isOld }: { amounts: Amounts; isOld?: boolean }) {
  const { goodsCents, deliveryCents, totalCents } = amounts;
  const missing = FREE_DELIVERY_FROM_CENTS - goodsCents;
  return (
    <dl
      aria-busy={isOld || undefined}
      className={cx('grid grid-cols-[1fr_auto] gap-y-1.5 tabular-nums', isOld && 'opacity-60')}
    >
      <dt>Goods</dt>
      <dd className="text-right">{formatMoney(goodsCents)}</dd>
      <dt>Delivery</dt>
      <dd className="text-right">{deliveryCents === 0 ? 'Free' : formatMoney(deliveryCents)}</dd>
      {deliveryCents > 0 && missing > 0 && (
        <dd className="col-span-2 text-[0.9375rem] text-ink-soft">
          Add {formatMoney(missing)} more and delivery is free.
        </dd>
      )}
      <dt className="mt-2 border-t border-line pt-3 text-heading font-bold">Total</dt>
      <dd className="mt-2 border-t border-line pt-3 text-right text-heading font-bold">
        {formatMoney(totalCents)}
      </dd>
    </dl>
  );
}
