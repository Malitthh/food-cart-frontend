import type { Metadata } from 'next';
import { getApi, getVisitor } from '@/api/server';
import { buyerOf } from '@/features/layout/menu';
import { ProductGrid } from '@/features/shop/product-grid';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';

export const metadata: Metadata = { title: 'Favourites' };

export default async function FavouritesPage() {
  const [api, visitor] = await Promise.all([getApi(), getVisitor()]);
  const products = await api.favourites();
  return (
    <div className="wrap pt-8">
      <h1 id="page-title" data-testid="page-title" className="mb-6 text-title">
        Favourites
      </h1>
      {products.length === 0 ? (
        <Empty
          icon="heart"
          title="No favourites yet"
          action={
            <ButtonLink data-testid="to-products" href="/products">
              Look around
            </ButtonLink>
          }
        >
          Press the heart on a product, and you find it here next time.
        </Empty>
      ) : (
        <ProductGrid products={products} buyer={buyerOf(visitor)} isFirst />
      )}
    </div>
  );
}
