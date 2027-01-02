'use client';

import { type ReactNode } from 'react';
import type { Quote, Way } from '@/api/schemas';
import { nextTime, timeName } from '@/lib/delivery';
import { formatMoney } from '@/lib/money';
import { missingText, wayId, wayText, wayTitle } from '@/lib/ways';
import { Icon } from '@/ui/icon';

function Row({ name, children }: { name: string; children: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt>{name}</dt>
      <dd className="text-right font-semibold tabular-nums">{children}</dd>
    </div>
  );
}

export const costText = (cents: number) => (cents === 0 ? 'Free' : formatMoney(cents));

function WayCard({ way, isChosen, onChoose }: { way: Way; isChosen: boolean; onChoose?: () => void }) {
  const first = nextTime(way.days);
  // Without a radio button there is nothing to label.
  const Head = onChoose ? 'label' : 'div';
  return (
    <div data-testid="way-card" className="way-card">
      <Head className="flex items-start gap-3">
        {onChoose && (
          <input
            data-testid="delivery-way"
            type="radio"
            name="way"
            value={wayId(way)}
            checked={isChosen}
            onChange={onChoose}
          />
        )}
        <span>
          <span className="block font-bold">{wayTitle(way)}</span>
          <span className="mt-0.5 block text-[0.9375rem]">{wayText(way)}</span>
        </span>
      </Head>
      <dl className="mt-3 grid gap-1 border-t border-current/20 pt-3 text-[0.9375rem]">
        <Row name="Earliest">{first ? timeName(first, new Date()) : 'No free time'}</Row>
        <Row name="Delivery">{costText(way.deliveryCents)}</Row>
        {way.kind === 'transfer' && <Row name="Bringing it over">{costText(way.transferCents)}</Row>}
        <Row name="Total">{formatMoney(way.totalCents)}</Row>
      </dl>
    </div>
  );
}

type Props = {
  quote: Pick<Quote, 'ways' | 'warehouse'> & { missing: Omit<Quote['missing'][number], 'similar'>[] };
  chosen: Way | undefined;
  /** Without it the cards only inform, as on the page of a product. */
  onChoose?: (id: string) => void;
  error?: string;
  /** What a customer can do about each missing food. Without it the list only names them. */
  children?: ReactNode;
};

/** Says what the nearest store lacks, and puts the ways side by side. Nothing is chosen for the customer. */
export function Ways({ quote: { missing, ways, warehouse }, chosen, onChoose, error, children }: Props) {
  if (!warehouse || missing.length === 0) return null;
  return (
    <section
      data-testid="delivery-ways"
      role={onChoose && 'radiogroup'}
      aria-labelledby="delivery-ways-title"
      aria-invalid={error ? true : undefined}
      aria-describedby={error && 'delivery-ways-error'}
      tabIndex={-1}
      className="@container"
    >
      <h2 id="delivery-ways-title" className="text-heading">
        Not everything is in {warehouse.name} today
      </h2>
      {children ?? (
        <ul data-testid="missing-food" className="mt-2">
          {missing.map((entry) => (
            <li data-testid="missing-food-item" data-id={entry.productId} key={entry.productId}>
              {missingText(entry, warehouse.name)}
            </li>
          ))}
        </ul>
      )}
      {ways.length > 0 && (
        <p className={children ? 'mt-5 font-semibold' : 'mt-2'}>
          {onChoose ? 'Or have everything as you chose it:' : 'You can still have it:'}
        </p>
      )}
      {error && (
        <p
          id="delivery-ways-error"
          data-testid="delivery-ways-error"
          className="mt-2 flex items-center gap-1.5 font-medium text-error"
        >
          <Icon name="warning" size={18} />
          {error}
        </p>
      )}
      <div className="mt-3 grid gap-3 @min-[36rem]:grid-cols-2">
        {ways.map((way) => (
          <WayCard
            key={wayId(way)}
            way={way}
            isChosen={way === chosen}
            onChoose={onChoose && (() => onChoose(wayId(way)))}
          />
        ))}
      </div>
    </section>
  );
}
