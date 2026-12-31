import type { Food, OwnProduct, Unit } from '@/api/schemas';
import { amountText } from './amounts';

type Product = Pick<OwnProduct, 'unit' | 'food' | 'packAmount'>;
type Amount = { amount: number; unit: Unit };

const WEIGHT = /^(\d+(?:\.\d+)?) ?(kg|g|l|ml)$/i;
const TIMES: Record<string, [number, Unit]> = {
  kg: [1000, 'g'],
  g: [1, 'g'],
  l: [1000, 'ml'],
  ml: [1, 'ml'],
};

const COUNTED = /^(\d+) ?packs?$/i;

/** The farmer names the pack in own words: "350 g", "1 bunch", "3 pack". This is how a person would say it. */
export function packWords(unit: string): string {
  const pack = COUNTED.exec(unit);
  if (pack) return `Sold in packs of ${pack[1]}`;
  const single = /^(?:1 )?([a-z]+)$/i.exec(unit);
  if (single && !WEIGHT.test(unit)) return `Sold by the ${single[1]}`;
  return /^\d/.test(unit) ? `Sold in packs of ${unit}` : `Sold as ${unit}`;
}

/** Beside a number: "40 × 350 g", but "40 × pack of 3", because two numbers and a word read like a sum. */
export const packTimes = (unit: string) => unit.replace(COUNTED, 'pack of $1');

/** How much is in one pack, or null when nobody has told us. Three avocados are 600 g, a bunch of kale 250 g. */
export function packAmount(product: Product, foods: Pick<Food, 'key' | 'unit'>[]): Amount | null {
  const unit = foods.find(({ key }) => key === product.food)?.unit;
  if (unit && product.packAmount) return { amount: product.packAmount, unit };
  const [, size, letters = ''] = WEIGHT.exec(product.unit) ?? [];
  const [times, base] = TIMES[letters.toLowerCase()] ?? [];
  return size && times && base ? { amount: Number(size) * times, unit: base } : null;
}

/** [{ packs: 40, pack: 350 g }] -> "14 kg". Nothing when one pack is unknown: half a sum would be wrong. */
export function loadText(rows: { packs: number; pack: Amount | null }[]): string | null {
  const sums = new Map<Unit, number>();
  for (const { packs, pack } of rows) {
    if (!pack) return null;
    sums.set(pack.unit, (sums.get(pack.unit) ?? 0) + packs * pack.amount);
  }
  return [...sums]
    .map(([unit, sum]) => (unit === 'piece' ? `${sum} pieces` : amountText(sum, unit)))
    .join(', ');
}
