import type { Metadata } from 'next';
import Link from 'next/link';
import { getApi, getVisitor, orNotFound } from '@/api/server';
import { AddToBasket } from '@/features/basket/add-to-basket';
import { ProductTile, StockNote } from '@/features/shop/product-tile';
import { CATEGORY_NAMES } from '@/lib/labels';
import { formatMoney } from '@/lib/money';
import { unitPrice } from '@/lib/units';
import { Photo } from '@/ui/photo';

type Props = { params: Promise<{ id: string }> };

const load = async (id: string) => orNotFound((await getApi()).product(id));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name, description } = await load((await params).id);
  return { title: name, description };
}

const OTHERS = 6;

export default async function ProductPage({ params }: Props) {
  const product = await load((await params).id);
  const [api, visitor] = await Promise.all([getApi(), getVisitor()]);
  const { data } = await api.products({ category: product.category, sort: 'popular', pageSize: OTHERS + 1 });
  const others = data.filter((other) => other.id !== product.id).slice(0, OTHERS);
  const canBuy = visitor === null || visitor.role === 'customer';
  const category = CATEGORY_NAMES[product.category];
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
      <div className="mt-4 grid gap-x-14 gap-y-8 lg:grid-cols-[1.2fr_1fr]">
        <Photo
          image={product.image}
          eager
          sizes="(min-width: 1024px) 34rem, 90vw"
          className="max-h-[34rem] w-full rounded-lg"
        />
        <div className="self-start lg:pt-6">
          <h1 className="text-title sm:text-[3rem] sm:leading-none">{product.name}</h1>
          <p className="mt-4 max-w-prose text-lg text-ink-soft">{product.description}</p>
          <p className="mt-7 flex flex-wrap items-baseline gap-x-3">
            <span className="font-head text-[2.5rem] leading-none font-bold">
              {formatMoney(product.priceCents)}
            </span>
            <span className="text-lg">for {product.unit}</span>
          </p>
          <p className="mt-1.5 text-ink-soft tabular-nums">{perUnit}</p>
          <div className="mt-7 flex min-h-11 items-center gap-4">
            {canBuy && <AddToBasket product={product} large />}
            <StockNote stock={product.stock} />
          </div>
          <p className="mt-7 border-t border-line pt-5 text-ink-soft">
            Sold by <span className="font-semibold text-ink">{product.supplier.name}</span>
          </p>
        </div>
      </div>
      {others.length > 0 && (
        <section className="mt-20" aria-labelledby="others">
          <h2 id="others" className="mb-5 text-title">
            More {category.toLowerCase()}
          </h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6 lg:gap-x-5">
            {others.map((other) => (
              <li key={other.id}>
                <ProductTile product={other} canBuy={canBuy} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
