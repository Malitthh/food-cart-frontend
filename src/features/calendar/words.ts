import { toQuery } from '@/api/client';
import { type CalendarEntry, ORDER_STATUSES, type OrderStatus, type Role } from '@/api/schemas';
import { ORDER_NAMES_FOR_CUSTOMERS } from '@/lib/labels';
import { formatMoney } from '@/lib/money';
import { RUN_NAMES } from '@/lib/runs';
import type { IconName } from '@/ui/icon';

type Kind = CalendarEntry['kind'];
type Orders = Extract<CalendarEntry, { kind: 'orders' }>;

export const KIND_ICONS: Record<Kind, IconName> = {
  orders: 'receipt',
  order: 'receipt',
  run: 'wheel',
  transfer: 'transfer',
  payout: 'coins',
};

/** What somebody was paid for, and where all of it stands. */
const PAID: Partial<Record<Role, { note: string; href: string }>> = {
  farmer: { note: 'For the food you sold', href: '/farm/earnings' },
  store: { note: 'For the orders you packed', href: '/store/earnings' },
  driver: { note: 'For the orders you brought', href: '/drive/earnings' },
};

const some = (count: number, one: string) => `${count} ${one}${count === 1 ? '' : 's'}`;

const STATES: Record<OrderStatus, string> = {
  pending: 'new',
  processing: 'packing',
  shipped: 'on the way',
  delivered: 'delivered',
  cancelled: 'cancelled',
};

/** A cancelled order brings no work, so it does not count as one. */
const ordersIn = ({ byStatus }: Orders) =>
  ORDER_STATUSES.reduce((sum, status) => sum + (status === 'cancelled' ? 0 : byStatus[status]), 0);

/** "3 orders", and "1 cancelled order" where nothing else is left. */
const countText = (entries: Orders[]) => {
  const count = entries.reduce((sum, entry) => sum + ordersIn(entry), 0);
  const cancelled = entries.reduce((sum, { byStatus }) => sum + byStatus.cancelled, 0);
  return count === 0 ? some(cancelled, 'cancelled order') : some(count, 'order');
};

export type Words = {
  title: string;
  note: string;
  /** For a narrow place: what matters first, then the rest. */
  brief: [string, string];
  /** The page with everything about it. */
  href: string;
};

/** One entry in words, for the person who reads it. */
export function wordsOf(entry: CalendarEntry, role: Role, warehouseId?: string): Words {
  switch (entry.kind) {
    case 'run': {
      const homes = some(entry.homes, 'home');
      const note = `${homes}, about ${entry.km} km${entry.plate && `, ${entry.plate}`}`;
      return role === 'driver'
        ? {
            title: `Run from ${entry.warehouse.name}`,
            note,
            brief: [homes, `${entry.warehouse.name}, ${RUN_NAMES[entry.status].toLowerCase()}`],
            href: `/drive/${entry.id}`,
          }
        : {
            title: `${entry.driver.name} drives from ${entry.warehouse.name}`,
            note,
            brief: [entry.driver.name, homes],
            href: `/store/runs/${entry.id}`,
          };
    }
    case 'order': {
      const sum = formatMoney(entry.totalCents);
      const state = ORDER_NAMES_FOR_CUSTOMERS[entry.status];
      return {
        title: `Your order for ${sum}`,
        note: `${entry.number}, ${state.toLowerCase()}`,
        brief: [sum, state],
        href: `/orders/${entry.id}`,
      };
    }
    case 'orders': {
      const states = ORDER_STATUSES.filter((status) => entry.byStatus[status] > 0);
      const count = countText([entry]);
      return {
        title: count,
        note: states.map((status) => `${entry.byStatus[status]} ${STATES[status]}`).join(', '),
        brief: [count, entry.withoutRun > 0 ? `${entry.withoutRun} without a run` : ''],
        // The list has one state at a time, so it opens at the one that comes first.
        href: `/store/orders${toQuery({ status: states[0], day: entry.day, warehouseId })}`,
      };
    }
    case 'transfer': {
      const products = some(entry.products, 'product');
      const to = entry.warehouse.name;
      return role === 'farmer'
        ? {
            title: `Goods to ${to}`,
            note: `${products}, ${entry.number}`,
            brief: [`To ${to}`, products],
            href: '/farm/deliveries',
          }
        : {
            title: `${entry.from.name} to ${to}`,
            note: `${products}, ${entry.number}`,
            brief: [entry.from.name, `to ${to}`],
            href: `/store/transfers${toQuery({ status: entry.status, warehouseId })}`,
          };
    }
    case 'payout': {
      const sum = formatMoney(entry.cents);
      const own = PAID[role];
      return own
        ? { title: `Freshbee paid you ${sum}`, note: own.note, brief: [sum, 'paid to you'], href: own.href }
        : {
            title: `${sum} paid`,
            note: `To ${entry.payee.name}`,
            brief: [sum, entry.payee.name],
            href: '/admin/payouts',
          };
    }
  }
}

export type Line = { kind: Kind; text: string; isAlarm?: boolean };

/** A day in a few words: one kind is one line, however many there are of it. */
export function linesOf(entries: CalendarEntry[], role: Role): Line[] {
  const lines: Line[] = [];
  const orders = entries.filter((entry) => entry.kind === 'orders');
  if (orders.length > 0) {
    const open = orders.reduce((sum, entry) => sum + entry.withoutRun, 0);
    lines.push({ kind: 'orders', text: countText(orders) });
    if (open > 0) lines.push({ kind: 'orders', text: `${open} without a run`, isAlarm: true });
  }
  for (const kind of ['run', 'order', 'transfer', 'payout'] as const) {
    const [first, ...others] = entries.filter((entry) => entry.kind === kind);
    if (!first) continue;
    const text =
      others.length > 0
        ? some(others.length + 1, kind === 'transfer' && role === 'farmer' ? 'load' : kind)
        : wordsOf(first, role).brief[0];
    lines.push({ kind, text });
  }
  return lines;
}

/** What a screen reader says after the date. */
export const dayInWords = (entries: CalendarEntry[], role: Role) =>
  linesOf(entries, role)
    .map(({ kind, text }) => (kind === 'orders' || text.includes(kind) ? text : `${kind}: ${text}`))
    .join(', ') || 'nothing planned';
