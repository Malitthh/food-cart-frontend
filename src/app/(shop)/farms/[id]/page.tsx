import type { Metadata } from 'next';
import Link from 'next/link';
import { cache } from 'react';
import { toQuery } from '@/api/client';
import { getApi, getVisitor, orNotFound } from '@/api/server';
import { getShelf } from '@/features/area/server';
import { buyerOf } from '@/features/layout/menu';
import { PlacesMap } from '@/features/map/places-map';
import { ProductGrid } from '@/features/shop/product-grid';
import { pageParam, type RawParams } from '@/lib/params';
import { Pager } from '@/ui/pager';

type Props = { params: Promise<{ id: string }>; searchParams: Promise<RawParams> };

const load = cache(async (id: string) => orNotFound((await getApi()).farm(id)));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name, story } = await load((await params).id);
  return { title: name, description: story };
}

export default async function FarmPage({ params, searchParams }: Props) {
  const farm = await load((await params).id);
  const [api, visitor, shelf] = await Promise.all([getApi(), getVisitor(), getShelf()]);
  const page = pageParam((await searchParams).page);
  const products = await api.products({ farm: farm.id, page, pageSize: 24, at: shelf?.id });
  return (
    <div className="wrap pt-8">
      <p>
        <Link href="/farms" className="font-semibold text-primary hover:underline">
          Our farms
        </Link>
      </p>
      <div className="mt-3 grid gap-x-14 gap-y-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="min-w-0">
          <h1 className="text-title sm:text-[3rem] sm:leading-tight">{farm.name}</h1>
          <p className="mt-1 text-lg text-ink-soft">
            {farm.town} {farm.postalCode}
          </p>
          <p className="mt-5 max-w-prose text-lg whitespace-pre-line">{farm.story}</p>
        </div>
        <PlacesMap className="h-72" label={farm.name} places={[{ ...farm, kind: 'farm' }]} />
      </div>
      <section aria-labelledby="food" className="mt-14">
        <h2 id="food" className="mb-5 text-title">
          From this farm
        </h2>
        <ProductGrid products={products.data} buyer={buyerOf(visitor)} place={shelf?.name} />
        <Pager {...products} hrefOf={(to) => `/farms/${farm.id}${toQuery({ page: to })}`} />
      </section>
    </div>
  );
}
