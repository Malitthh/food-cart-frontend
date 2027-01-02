import type { Metadata } from 'next';
import Link from 'next/link';
import { cache } from 'react';
import type { Product } from '@/api/schemas';
import { getApi, getVisitor, orNotFound } from '@/api/server';
import { getArea, getShelf } from '@/features/area/server';
import { AddToBasket } from '@/features/basket/add-to-basket';
import { Ways } from '@/features/delivery/ways';
import { Heart } from '@/features/favourites/heart';
import { buyerOf } from '@/features/layout/menu';
import { Rating } from '@/features/reviews/rating';
import { Reviews } from '@/features/reviews/reviews';
import { ProductGrid } from '@/features/shop/product-grid';
import { StockNote } from '@/features/shop/stock-note';
import { containsText } from '@/lib/amounts';
import { CATEGORY_NAMES } from '@/lib/labels';
import { formatMoney } from '@/lib/money';
import { pageParam, type RawParams } from '@/lib/params';
import { unitPrice } from '@/lib/units';
import { BigMoney } from '@/ui/big-money';
import { NutritionTable } from '@/ui/nutrition-table';
import { SharedPhoto } from '@/ui/shared-photo';

type Props = { params: Promise<{ id: string }>; searchParams: Promise<RawParams> };

const load = cache(async (id: string) => {
  const [api, shelf] = await Promise.all([getApi(), getShelf()]);
  return orNotFound(api.product(id, { at: shelf?.id }));
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name, description } = await load((await params).id);
  return { title: name, description };
}

const OTHERS = 6;

function Facts({ product: { nutrition, contains } }: { product: Product }) {
  const warning = containsText(contains);
  return (
    <section data-testid="product-facts" aria-label="What is in it" className="mt-7">
      {nutrition ? (
        <NutritionTable nutrition={nutrition} title="Nutrition" per={`per ${nutrition.per}`} />
      ) : (
        <>
          <h2 className="text-heading">Nutrition</h2>
          <p className="mt-2 text-ink-soft">The farmer has not told us yet.</p>
        </>
      )}
      {warning && <p className="mt-3 font-semibold">{warning}.</p>}
    </section>
  );
}

export default async function ProductPage({ params, searchParams }: Props) {
  const product = await load((await params).id);
  const [api, visitor, area, shelf] = await Promise.all([getApi(), getVisitor(), getArea(), getShelf()]);
  const { data } = await api.products({
    category: product.category,
    sort: 'popular',
    pageSize: OTHERS + 1,
    at: shelf?.id,
  });
  const isElsewhere = product.here === 0 && product.stock > 0;
  const options =
    area && isElsewhere
      ? await api.quote([{ productId: product.id, quantity: 1 }], area.to).catch(() => null)
      : null;
  const others = data.filter((other) => other.id !== product.id).slice(0, OTHERS);
  const category = CATEGORY_NAMES[product.category];
  const buyer = buyerOf(visitor);
  const perUnit = unitPrice(product.unit, product.priceCents);

  return (
    <div className="wrap pt-6">
      <p>
        <Link
          data-testid="product-category"
          href={`/products?category=${product.category}`}
          className="font-semibold text-primary hover:underline"
        >
          {category}
        </Link>
      </p>
      <div
        data-testid="product"
        data-id={product.id}
        data-product
        className="product mt-4 grid gap-x-14 gap-y-6 lg:grid-cols-[1.2fr_1fr]"
      >
        <div className="relative">
          <SharedPhoto
            id={product.id}
            image={product.image}
            photoId={product.photoId}
            category={product.category}
            eager
            sizes="(min-width: 1024px) 34rem, 90vw"
            className="mx-auto max-h-[44svh] w-full rounded-lg sm:max-h-[60svh] lg:max-h-none"
          />
          {buyer && <Heart product={product} className="absolute top-2 right-2" />}
        </div>
        <div className="self-start lg:pt-6">
          <h1 id="page-title" data-testid="page-title" className="text-title sm:text-[3rem] sm:leading-none">
            {product.name}
          </h1>
          <div className="mt-3">
            <Rating rating={product.rating} long />
          </div>
          <p data-testid="product-description" className="mt-3 max-w-prose text-lg text-ink-soft">
            {product.description}
          </p>
          <p className="mt-7 flex flex-wrap items-baseline gap-x-3">
            <span data-testid="product-price">
              <BigMoney cents={product.priceCents} className="text-[2.5rem] leading-none" />
            </span>
            <span data-testid="product-unit" className="text-lg">
              for {product.unit}
            </span>
          </p>
          <p data-testid="product-unit-price" className="mt-1.5 text-ink-soft tabular-nums">
            {perUnit}
          </p>
          {product.bulk && (
            <p className="mt-1.5 font-medium text-leaf tabular-nums">
              Restaurants: {formatMoney(product.bulk.priceCents)} from {product.bulk.from}
            </p>
          )}
          <div className="mt-7 flex min-h-11 items-center gap-4">
            {buyer && <AddToBasket product={product} large />}
            <StockNote product={product} place={shelf?.name} />
          </div>
          {options && (
            <div className="mt-6">
              <Ways quote={options} chosen={undefined} />
            </div>
          )}
          <p className="mt-7 border-t border-line pt-5 text-ink-soft">
            From{' '}
            {product.farm.open ? (
              <Link
                data-testid="product-farm"
                href={`/farms/${product.farm.id}`}
                className="font-semibold text-primary hover:underline"
              >
                {product.farm.name}
              </Link>
            ) : (
              product.farm.name
            )}
            , {product.farm.town}
          </p>
          <Facts product={product} />
        </div>
      </div>
      <Reviews product={product} visitor={visitor} page={pageParam((await searchParams).reviews)} />
      {others.length > 0 && (
        <section className="mt-16" data-testid="others-section" aria-labelledby="others">
          <h2 id="others" className="mb-5 text-title">
            More {category.toLowerCase()}
          </h2>
          <ProductGrid products={others} buyer={buyer} place={shelf?.name} />
        </section>
      )}
    </div>
  );
}
