import type { Metadata } from 'next';
import Link from 'next/link';
import { getApi, getVisitor, orNotFound } from '@/api/server';
import { AddToBasket } from '@/features/basket/add-to-basket';
import { Heart } from '@/features/favourites/heart';
import { canBuy } from '@/features/layout/menu';
import { Rating } from '@/features/reviews/rating';
import { Reviews } from '@/features/reviews/reviews';
import { ProductGrid } from '@/features/shop/product-grid';
import { StockNote } from '@/features/shop/product-tile';
import { CATEGORY_NAMES } from '@/lib/labels';
import { formatMoney } from '@/lib/money';
import { pageParam, type RawParams } from '@/lib/params';
import { unitPrice } from '@/lib/units';
import { SharedPhoto } from '@/ui/shared-photo';

type Props = { params: Promise<{ id: string }>; searchParams: Promise<RawParams> };

const load = async (id: string) => orNotFound((await getApi()).product(id));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name, description } = await load((await params).id);
  return { title: name, description };
}

const OTHERS = 6;

export default async function ProductPage({ params, searchParams }: Props) {
  const product = await load((await params).id);
  const [api, visitor] = await Promise.all([getApi(), getVisitor()]);
  const { data } = await api.products({ category: product.category, sort: 'popular', pageSize: OTHERS + 1 });
  const others = data.filter((other) => other.id !== product.id).slice(0, OTHERS);
  const category = CATEGORY_NAMES[product.category];
  const canShop = canBuy(visitor?.role);
  const perUnit = unitPrice(product.unit, product.priceCents);

  return (
    <div className="wrap pt-6">
      <p>
        <Link
          href={`/products?category=${product.category}`}
          className="font-semibold text-primary hover:underline"
        >
          {category}
        </Link>
      </p>
      <div data-product className="mt-4 grid gap-x-14 gap-y-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="relative">
          <SharedPhoto
            id={product.id}
            image={product.image}
            eager
            sizes="(min-width: 1024px) 34rem, 90vw"
            className="max-h-[min(34rem,70svh)] w-full rounded-lg"
          />
          {canShop && <Heart product={product} className="absolute top-2 right-2" />}
        </div>
        <div className="self-start lg:pt-6">
          <h1 className="text-title sm:text-[3rem] sm:leading-none">{product.name}</h1>
          <div className="mt-3">
            <Rating rating={product.rating} long />
          </div>
          <p className="mt-3 max-w-prose text-lg text-ink-soft">{product.description}</p>
          <p className="mt-7 flex flex-wrap items-baseline gap-x-3">
            <span className="font-head text-[2.5rem] leading-none font-bold">
              {formatMoney(product.priceCents)}
            </span>
            <span className="text-lg">for {product.unit}</span>
          </p>
          <p className="mt-1.5 text-ink-soft tabular-nums">{perUnit}</p>
          <div className="mt-7 flex min-h-11 items-center gap-4">
            {canShop && <AddToBasket product={product} large />}
            <StockNote stock={product.stock} />
          </div>
          <p className="mt-7 border-t border-line pt-5 text-ink-soft">
            Sold by <span className="font-semibold text-ink">{product.supplier.name}</span>
          </p>
        </div>
      </div>
      <Reviews product={product} visitor={visitor} page={pageParam((await searchParams).reviews)} />
      {others.length > 0 && (
        <section className="mt-16" aria-labelledby="others">
          <h2 id="others" className="mb-5 text-title">
            More {category.toLowerCase()}
          </h2>
          <ProductGrid products={others} canBuy={canShop} />
        </section>
      )}
    </div>
  );
}
