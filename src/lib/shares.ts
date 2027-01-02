import type { Category, SalesReport } from '@/api/schemas';
import { BRAND } from './brand';

export type Part = { name: string; cents: number };

export const sumOf = (parts: Part[]) => parts.reduce((sum, { cents }) => sum + cents, 0);

/** Whole percents that always add up to 100: the largest remainders get the points that rounding down lost. */
export function percentsOf(parts: Part[]): number[] {
  const total = sumOf(parts);
  if (total === 0) return parts.map(() => 0);
  const exact = parts.map(({ cents }) => (cents * 100) / total);
  const lost = 100 - exact.reduce((sum, value) => sum + Math.floor(value), 0);
  const winners = exact
    .map((value, index) => ({ index, rest: value % 1 }))
    .sort((a, b) => b.rest - a.rest)
    .slice(0, lost)
    .map(({ index }) => index);
  return exact.map((value, index) => Math.floor(value) + (winners.includes(index) ? 1 : 0));
}

export const percentText = (percent: number, cents: number) =>
  percent === 0 && cents > 0 ? 'less than 1%' : `${percent}%`;

/** Nine categories are too many colours for one ring. TypeScript complains when a new one has no group. */
const GROUP_OF: Record<Category, string> = {
  fruit: 'Fruit & Berries',
  berries: 'Fruit & Berries',
  vegetables: 'Vegetables',
  meat: 'Meat & Fish',
  fish: 'Meat & Fish',
  'dairy-eggs': 'Dairy & Eggs',
  'grains-flour': 'Grains & Spices',
  spices: 'Grains & Spices',
  'honey-nuts': 'Honey & Nuts',
};
const GROUPS = [...new Set(Object.values(GROUP_OF))];

/** What people bought. The order never changes, so a group keeps its colour. */
export const foodParts = ({ byCategory }: Pick<SalesReport, 'byCategory'>): Part[] =>
  GROUPS.map((name) => ({
    name,
    cents: byCategory
      .filter(({ category }) => GROUP_OF[category] === name)
      .reduce((sum, { goodsCents }) => sum + goodsCents, 0),
  }));

type Paid = Pick<SalesReport, 'farmersCents' | 'storesCents' | 'driversCents' | 'bonusCents' | 'keptCents'>;

/** Who gets what buyers paid. When the deliveries cost us more than we earned, nothing is left and we show none. */
export const splitParts = (report: Paid): Part[] => [
  { name: 'Farms', cents: report.farmersCents + report.bonusCents },
  { name: 'Stores', cents: report.storesCents },
  { name: 'Drivers', cents: report.driversCents },
  { name: BRAND, cents: Math.max(0, report.keptCents) },
];

/** "5.5% of it". One digit more than in a ring, because this number is small and matters. */
export const shareText = (cents: number, ofCents: number) =>
  ofCents === 0 ? '0% of it' : `${((cents * 100) / ofCents).toFixed(1)}% of it`;
