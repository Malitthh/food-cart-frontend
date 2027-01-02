import Link from 'next/link';
import { toQuery } from '@/api/client';
import type { Order } from '@/api/schemas';
import { formatWait, hoursSince } from '@/lib/dates';
import { dayName, timeName } from '@/lib/delivery';
import { formatMoney } from '@/lib/money';
import { ButtonLink } from '@/ui/button';
import { Icon } from '@/ui/icon';
import { AcceptOrder } from './order-buttons';

/** A new order that nobody accepted for so long needs a warning. */
const TOO_LONG_H = 2;
const GOODS_SHOWN = 2;

/** What an accepted order waits for: goods from another store, a run, or nothing any more. */
function NextStep({ order, now }: { order: Order; now: Date }) {
  if (order.status === 'pending') return <AcceptOrder order={order} small />;
  if (order.status !== 'processing') return null;
  if (!order.arrived)
    return (
      <span className="text-[0.9375rem] text-ink-soft">
        Waits for {order.from?.name}
        {order.readyDay && `, there ${dayName(order.readyDay, now)}`}
      </span>
    );
  if (order.onRun) return <span className="text-[0.9375rem] text-ink-soft">On a run</span>;
  const { day, window } = order.delivery;
  return (
    <ButtonLink
      data-testid="order-plan-run"
      href={`/store/runs/new${toQuery({ warehouseId: order.warehouse.id, day, window })}`}
      small
      aria-label={`Plan a run, order ${order.number}`}
    >
      Plan a run
    </ButtonLink>
  );
}

type Shown = { now: Date; withWarehouse: boolean; isOpen: boolean };

/** Who, what and how much. Everything else is one click away, on the page of the order. */
function OrderRow({ order, now, withWarehouse, isOpen }: Shown & { order: Order }) {
  const { address, business, items, number, status, createdAt } = order;
  const more = items.length - GOODS_SHOWN;
  const isLate = status === 'pending' && hoursSince(createdAt, now) >= TOO_LONG_H;
  return (
    <li data-testid="order-row" data-id={order.id} data-status={status} className="order-row work-row state">
      <div className="min-w-0">
        <div className="flex items-baseline gap-x-3">
          <h3 className="min-w-0 font-text text-base font-bold">
            <Link data-testid="order-link" href={`/store/orders/${order.id}`} className="cover-link">
              {business?.name ?? address.name}
            </Link>
          </h3>
          {isLate && (
            <p className="flex shrink-0 items-center gap-1 text-[0.9375rem] font-semibold text-on-honey-soft">
              <Icon name="clock" size={16} />
              waiting {formatWait(createdAt, now)}
            </p>
          )}
        </div>
        <p className="work-row-where">
          <span className="truncate">
            {address.city}
            {withWarehouse && `, from ${order.warehouse.name}`}
          </span>{' '}
          <span data-testid="order-number" className="tabular-nums">
            {number}
          </span>
        </p>
      </div>
      <p className="line-clamp-2 text-[0.9375rem] tabular-nums">
        {items
          .slice(0, GOODS_SHOWN)
          .map(({ quantity, name }) => `${quantity}\u00a0×\u00a0${name}`)
          .join(', ')}
        {more > 0 && ` and ${more} more`}
      </p>
      <p data-testid="order-total" className="work-row-sum">
        {formatMoney(order.totalCents)}
      </p>
      {isOpen && (
        <div className="work-row-step">
          <NextStep order={order} now={now} />
        </div>
      )}
    </li>
  );
}

/** Orders for the same time belong together: they are packed together and go on one vehicle. */
function byTime(orders: Order[], now: Date) {
  const groups = new Map<string, Order[]>();
  for (const order of orders) {
    const name = timeName(order.delivery, now);
    groups.set(name, [...(groups.get(name) ?? []), order]);
  }
  return [...groups];
}

/** Open orders are all on one page, so their number is true. Old ones come page by page. */
export function OrderList({ orders, ...shown }: Shown & { orders: Order[] }) {
  return byTime(orders, shown.now).map(([time, group]) => (
    <section data-testid="order-group" key={time} aria-label={time} className="work-group">
      <h2 className="text-lg">
        {time}
        {shown.isOpen && (
          <span className="ml-3 font-text text-[0.9375rem] font-normal text-ink-soft">
            {group.length} {group.length === 1 ? 'order' : 'orders'}
          </span>
        )}
      </h2>
      <ul data-testid="order-list" className={shown.isOpen ? 'work-rows' : 'work-rows without-steps'}>
        {group.map((order) => (
          <OrderRow key={order.id} order={order} {...shown} />
        ))}
      </ul>
    </section>
  ));
}
