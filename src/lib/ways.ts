import type { WayChoice } from '@/api/endpoints';
import type { Order, Quote, Way } from '@/api/schemas';

/** The value of one radio button: "next:<warehouse>:<from>". */
export const wayId = ({ kind, warehouse, from }: Pick<Way, 'kind' | 'warehouse' | 'from'>) =>
  [kind, warehouse.id, from?.id ?? ''].join(':');

export function readWay(id: string): WayChoice {
  const [kind = '', warehouseId = '', fromId] = id.split(':');
  return { kind: kind as WayChoice['kind'], warehouseId, fromId: fromId || null };
}

/** The normal way needs no question. As soon as something is missing, the customer decides and nobody else. */
export function chosenWay({ ways, missing }: Pick<Quote, 'ways' | 'missing'>, id: string | null) {
  return ways.find((way) => wayId(way) === id) ?? (missing.length === 0 ? ways[0] : undefined);
}

export function wayTitle({ kind, warehouse, from }: Way): string {
  if (kind === 'transfer') return `Wait for it, from ${warehouse.name}`;
  if (kind === 'next') return `All from ${warehouse.name}`;
  return `From ${warehouse.name}${from ? ` and ${from.name}` : ''}`;
}

/** A hard space before `km`, so a line never ends with the bare number. */
export function wayText({ kind, warehouse, from, km, transferKm }: Way): string {
  if (kind === 'transfer' && from) {
    const first = `${from.name} sends the missing food along with the next supply trip, ${transferKm}\u00a0km.`;
    return `${first} From ${warehouse.name} it is ${km}\u00a0km to you.`;
  }
  return `It is ${km}\u00a0km to you.`;
}

/** "Brisbane has no Salmon today." or "Brisbane has 1 of the 3 Salmon you want." */
export const missingText = (
  { name, wanted, here }: Pick<Quote['missing'][number], 'name' | 'wanted' | 'here'>,
  warehouse: string,
) =>
  here === 0
    ? `${warehouse} has no ${name} today.`
    : `${warehouse} has ${here} of the ${wanted} ${name} you want.`;

/** Where an order comes from, for the page of the order. */
export const sourceText = ({ warehouse, from, km }: Pick<Order, 'warehouse' | 'from' | 'km'>) =>
  from
    ? `From ${warehouse.name}, ${km}\u00a0km away. Some of it comes from ${from.name} first.`
    : `From ${warehouse.name}, ${km}\u00a0km away.`;
