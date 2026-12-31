import type { Metadata } from 'next';
import { getApi, requireRole } from '@/api/server';
import { ProductGrid } from '@/features/shop/product-grid';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';

export const metadata: Metadata = { title: 'Favourites' };

export default async function FavouritesPage() {
  await requireRole(['customer'], '/favourites');
  const products = await (await getApi()).favourites();
  return (
    <div className="wrap pt-8">
      <h1 className="mb-6 text-title">Favourites</h1>
      {products.length === 0 ? (
        <Empty
          icon="heart"
          title="No favourites yet"
          action={<ButtonLink href="/products">Look around</ButtonLink>}
        >
          Press the heart on a product, and you find it here next time.
        </Empty>
      ) : (
        <ProductGrid products={products} canBuy isFirst />
      )}
    </div>
  );
}
