import type { ReactNode } from 'react';
import { formatMoney } from '@/lib/money';
import { unitPrice } from '@/lib/units';

type Props = { picture: ReactNode; name: string; unit: string; farm: string; priceCents: number | null };

/** The product as it will stand in the shop, while somebody still types. */
export function TilePreview({ picture, name, unit, farm, priceCents }: Props) {
  const perUnit = priceCents === null ? null : unitPrice(unit, priceCents);
  return (
    <figure className="max-w-60">
      <div className="overflow-hidden rounded-lg bg-tile">{picture}</div>
      <figcaption>
        <span className="sr-only">How customers see it: </span>
        <span className="mt-3 block leading-snug font-semibold wrap-anywhere">{name || 'Name'}</span>
        <span className="block text-[0.875rem] text-ink-soft tabular-nums">
          {[unit || 'Pack', perUnit].filter(Boolean).join(', ')}
        </span>
        <span className="block truncate text-[0.875rem] text-ink-soft">{farm}</span>
        <span className="mt-1 block text-lg font-bold tabular-nums">
          {priceCents === null ? 'Price' : formatMoney(priceCents)}
        </span>
      </figcaption>
    </figure>
  );
}
