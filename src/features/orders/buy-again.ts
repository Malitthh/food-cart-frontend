import type { Quote } from '@/api/endpoints';
import type { Order } from '@/api/schemas';
import type { BasketLine } from '@/features/basket/store';

type Plan = { lines: BasketLine[]; missing: string[] };

/**
 * What can go into the basket today, and in plain words what cannot. Somebody who has more of a product
 * in the basket already keeps that, so pressing the button twice does not buy twice.
 */
export function planAgain(items: Order['items'], quote: Quote, inBasket: BasketLine[]): Plan {
  const plan: Plan = { lines: [], missing: [] };
  for (const { productId, name, quantity } of items) {
    const today = quote.items.find((item) => item.productId === productId);
    const problem = quote.problems.find((entry) => entry.productId === productId);
    const available = problem?.available ?? quantity;
    if (!today) plan.missing.push(`${name} is no longer sold.`);
    else if (available === 0) plan.missing.push(`${name} is sold out.`);
    else {
      if (problem) plan.missing.push(`Only ${available} of ${quantity} ${name} left.`);
      const already = inBasket.find((line) => line.productId === productId)?.quantity ?? 0;
      const wanted = Math.max(already, Math.min(quantity, available));
      plan.lines.push({ productId, quantity: wanted, seenCents: today.priceCents });
    }
  }
  return plan;
}
