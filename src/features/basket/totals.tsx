import type { Quote } from '@/api/schemas';
import { BRAND } from '@/lib/brand';
import { cx } from '@/lib/cx';
import { formatMoney } from '@/lib/money';

type Amounts = {
  goodsCents: number;
  deliveryCents: number;
  transferCents: number;
  plusCents: number;
  totalCents: number;
};

type Props = { goodsCents: number; freeFromCents: number };

/** How far it is to a free delivery. The bar says the same as the words, for the eye. */
export function FreeDelivery({ goodsCents, freeFromCents }: Props) {
  const missing = freeFromCents - goodsCents;
  const share = Math.min(1, goodsCents / freeFromCents);
  return (
    <div className="grid gap-2 text-[0.9375rem]">
      <p className="tabular-nums">
        {missing > 0 ? `${formatMoney(missing)} more for free delivery` : 'Your delivery is free'}
      </p>
      <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-surface-high">
        <div
          className="h-full origin-left bg-honey transition-transform duration-(--time-move) ease-out"
          style={{ transform: `scaleX(${share})` }}
        />
      </div>
    </div>
  );
}

type FarProps = { warehouse: Quote['warehouse']; nearKm: number };

/** Only restaurants with a large order get here. It says why the way costs more than usual. */
export function FarDelivery({ warehouse, nearKm }: FarProps) {
  if (!warehouse) return null;
  return (
    <p className="text-[0.9375rem]">
      {warehouse.name} is {warehouse.km}&nbsp;km away. Each km after the first {nearKm} costs extra.
    </p>
  );
}

/** The sums as the back end worked them out. The browser only prints them. */
export function Totals({ amounts, isOld }: { amounts: Amounts; isOld?: boolean }) {
  const { goodsCents, deliveryCents, transferCents, plusCents, totalCents } = amounts;
  const rows = [
    { name: 'Goods', text: formatMoney(goodsCents) },
    { name: 'Delivery', text: deliveryCents === 0 ? 'Free' : formatMoney(deliveryCents) },
    transferCents > 0 && { name: 'Bringing it over', text: formatMoney(transferCents) },
    plusCents > 0 && { name: `${BRAND} Plus`, text: formatMoney(plusCents) },
  ].filter((row) => row !== false);
  return (
    <dl
      aria-busy={isOld || undefined}
      className={cx('grid grid-cols-[1fr_auto] gap-y-1.5 tabular-nums', isOld && 'opacity-60')}
    >
      {rows.map(({ name, text }) => (
        <div key={name} className="contents">
          <dt>{name}</dt>
          <dd className="text-right">{text}</dd>
        </div>
      ))}
      <dt className="mt-2 border-t border-line pt-3 text-heading font-bold">Total</dt>
      <dd className="mt-2 border-t border-line pt-3 text-right text-heading font-bold">
        {formatMoney(totalCents)}
      </dd>
    </dl>
  );
}
