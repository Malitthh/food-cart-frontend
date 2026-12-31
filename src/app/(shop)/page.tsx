import { getApi, getVisitor } from '@/api/server';
import { canBuy } from '@/features/layout/menu';
import { Hero } from '@/features/shop/hero';
import { ProductGrid } from '@/features/shop/product-grid';
import { ButtonLink } from '@/ui/button';

const POPULAR = 12;

export default async function HomePage() {
  const [api, visitor] = await Promise.all([getApi(), getVisitor()]);
  const { data, total } = await api.products({ sort: 'popular', pageSize: POPULAR });

  return (
    <>
      <Hero />
      <section aria-labelledby="popular" className="wrap pt-6">
        <h2 id="popular" className="mb-4 text-title">
          Most popular
        </h2>
        <ProductGrid products={data} canBuy={canBuy(visitor?.role)} isFirst />
        <p className="mt-10">
          <ButtonLink href="/products" look="line">
            See all {total} products
          </ButtonLink>
        </p>
      </section>
    </>
  );
}
