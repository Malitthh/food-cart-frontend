import type { Product } from '@/api/schemas';
import { isMany } from '@/lib/stock';

type Props = { product: Pick<Product, 'stock' | 'here'>; place: string | undefined };

/** What the shelf of the visitor's own store says. Before we know the area, all stores count together. */
export function StockNote({ product: { stock, here }, place }: Props) {
  const count = here ?? stock;
  if (stock === 0)
    return (
      <span data-testid="stock-note" data-status="sold-out" className="font-semibold text-error">
        Sold out
      </span>
    );
  if (count === 0)
    return (
      <span data-testid="stock-note" data-status="not-here" className="font-semibold text-on-honey-soft">
        Not in {place} today
      </span>
    );
  if (isMany(count))
    return (
      <span data-testid="stock-note" data-status="in-stock" className="text-ink-soft">
        In stock
      </span>
    );
  return (
    <span data-testid="stock-note" data-status="few" className="font-semibold text-on-honey-soft">
      Only {count} left
    </span>
  );
}
