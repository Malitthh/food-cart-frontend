import Link from 'next/link';
import { CATEGORIES } from '@/api/schemas';
import { getApi, getVisitor } from '@/api/server';
import { Hero } from '@/features/shop/hero';
import { ProductTile } from '@/features/shop/product-tile';
import { CATEGORY_NAMES } from '@/lib/labels';
import { ButtonLink } from '@/ui/button';
import { Icon } from '@/ui/icon';

const POPULAR = 12;
const FIRST_ROW = 6;

export default async function HomePage() {
  const [api, visitor] = await Promise.all([getApi(), getVisitor()]);
  const { data, total } = await api.products({ sort: 'popular', pageSize: POPULAR });
  const canBuy = visitor === null || visitor.role === 'customer';

  return (
    <>
      <Hero />
      <nav aria-label="Categories" className="border-b border-line">
        <ul className="wrap flex justify-between gap-1 py-2 sm:py-3">
          {CATEGORIES.map((category) => (
            <li key={category} className="flex-1 sm:flex-none">
              <Link
                href={`/products?category=${category}`}
                className="state flex flex-col items-center gap-1 rounded-md px-1 py-2 text-center text-[0.8125rem] leading-tight font-semibold sm:flex-row sm:gap-2.5 sm:px-4 sm:text-base"
              >
                <span className="text-primary">
                  <Icon name={category} size={28} />
                </span>
                {CATEGORY_NAMES[category]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <section aria-labelledby="popular" className="wrap pt-6">
        <h2 id="popular" className="mb-4 text-title">
          Most popular
        </h2>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6 lg:gap-x-5">
          {data.map((product, index) => (
            <li key={product.id}>
              <ProductTile product={product} canBuy={canBuy} eager={index < FIRST_ROW} />
            </li>
          ))}
        </ul>
        <p className="mt-10">
          <ButtonLink href="/products" look="line">
            See all {total} products
          </ButtonLink>
        </p>
      </section>
    </>
  );
}
