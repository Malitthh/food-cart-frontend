import type { Quote } from '@/api/schemas';
import type { BasketLine } from './store';

export type Trouble =
  | { kind: 'gone' }
  | { kind: 'sold-out' }
  | { kind: 'too-many'; available: number }
  /** Every product is somewhere, but no warehouse can bring them together. */
  | { kind: 'apart' }
  | { kind: 'price-changed'; fromCents: number };

export type CheckedLine = {
  productId: string;
  quantity: number;
  product: Quote['items'][number] | undefined;
  trouble: Trouble | undefined;
};

function troubleWith(line: BasketLine, quote: Quote): Trouble | undefined {
  const problem = quote.problems.find((entry) => entry.productId === line.productId);
  if (problem?.code === 'NOT_FOR_SALE') return { kind: 'gone' };
  if (problem?.available === 0) return { kind: 'sold-out' };
  if (problem)
    return problem.available < line.quantity
      ? { kind: 'too-many', available: problem.available }
      : { kind: 'apart' };
  const now = quote.items.find((item) => item.productId === line.productId);
  // Not what this line costs: a restaurant that takes more gets the bulk price, and that is no news.
  if (now && now.normalCents !== line.seenCents) return { kind: 'price-changed', fromCents: line.seenCents };
  return undefined;
}

/** Puts the customer's lines next to today's prices and stock, and says what is wrong with each. */
export function checkLines(lines: BasketLine[], quote: Quote): CheckedLine[] {
  return lines.map((line) => ({
    productId: line.productId,
    quantity: line.quantity,
    product: quote.items.find((item) => item.productId === line.productId),
    trouble: troubleWith(line, quote),
  }));
}

/** A new price is news, not an obstacle: it is shown, and the customer decides. Missing stock stops the order. */
export const stopsTheOrder = (trouble: Trouble | undefined) =>
  trouble !== undefined && trouble.kind !== 'price-changed';
