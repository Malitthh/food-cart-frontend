import type { Order, Run, RunStatus } from '@/api/schemas';
import { compareTimes } from './delivery';

export const RUN_NAMES: Record<RunStatus, string> = {
  planned: 'Planned',
  driving: 'On the road',
  done: 'Done',
};

/** One run has one warehouse and one delivery time, so orders that share both belong together. */
export function groupForRuns(orders: Order[]): Order[][] {
  const keyOf = ({ warehouse, delivery }: Order) => `${warehouse.id} ${delivery.day} ${delivery.window}`;
  const groups = new Map<string, Order[]>();
  for (const order of orders) groups.set(keyOf(order), [...(groups.get(keyOf(order)) ?? []), order]);
  return [...groups.values()].sort((a, b) => (a[0] && b[0] ? compareTimes(a[0].delivery, b[0].delivery) : 0));
}

export const placesOf = (orders: Pick<Order, 'places'>[]) =>
  orders.reduce((sum, { places }) => sum + places, 0);

/** The stop the driver goes to next. -1 when everything is done. */
export const nextStop = ({ stops }: Pick<Run, 'stops'>) => stops.findIndex((stop) => stop.doneAt === null);
export const homesOf = ({ stops }: Pick<Run, 'stops'>) => stops.filter((stop) => stop.kind === 'home').length;
