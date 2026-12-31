import type { Product } from '@/api/schemas';

/** From this many on, the number on the shelf helps nobody. */
const FEW_LEFT = 10;

type Props = { product: Pick<Product, 'stock' | 'here'>; place: string | undefined };

/** What the shelf of the visitor's own warehouse says. Before we know the area, all warehouses count together. */
export function StockNote({ product: { stock, here }, place }: Props) {
  const count = here ?? stock;
  if (stock === 0) return <span className="font-semibold text-error">Sold out</span>;
  if (count === 0) return <span className="font-semibold text-on-orange-soft">Not in {place} today</span>;
  if (count <= FEW_LEFT) return <span className="font-semibold text-on-orange-soft">Only {count} left</span>;
  return <span className="text-ink-soft">In stock</span>;
}
