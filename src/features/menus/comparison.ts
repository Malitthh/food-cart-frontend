import type { MenuBasket } from '@/api/schemas';
import { formatMoney } from '@/lib/money';

type Sums = Pick<MenuBasket, 'goodsCents' | 'costCents' | 'eatingOutCents' | 'savedCents' | 'missing'>;
export type Comparison = { rows: { name: string; value: string }[]; packs: string };

/**
 * Eating out beside cooking. Nothing at all when we do not know every price: half a comparison is a wrong one.
 * When somebody leaves food out, the packs in the basket say nothing about the plates any more.
 */
export function compareCosts(sums: Sums, isWhole = true): Comparison | null {
  const { goodsCents, costCents, eatingOutCents, savedCents, missing } = sums;
  if (costCents === null || savedCents === null) return null;
  const rows = [
    { name: 'Eating out', value: formatMoney(eatingOutCents) },
    { name: 'Cooking this yourself', value: formatMoney(costCents) },
  ];
  if (savedCents > 0) rows.push({ name: 'You save', value: formatMoney(savedCents) });
  return { rows, packs: missing.length > 0 || !isWhole ? '' : packsText(goodsCents, costCents) };
}

/** The difference between the basket and the plates would look like a mistake without a word about packs. */
function packsText(goodsCents: number, costCents: number): string {
  const stays = goodsCents - costCents;
  if (stays <= 0) return '';
  const today = `You pay ${formatMoney(goodsCents)} today, because packs hold more than one meal.`;
  return `${today} ${formatMoney(stays)} of it stays in your kitchen.`;
}
