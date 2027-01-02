import type { Metadata } from 'next';
import Link from 'next/link';
import { cache } from 'react';
import { toQuery } from '@/api/client';
import { getApi, getVisitor, orNotFound } from '@/api/server';
import { getShelf } from '@/features/area/server';
import { buyerOf } from '@/features/layout/menu';
import { PlacesMap } from '@/features/map/places-map';
import { GalleryPhoto, GalleryProvider } from '@/features/photos/gallery';
import { ProductGrid } from '@/features/shop/product-grid';
import { pageParam, type RawParams } from '@/lib/params';
import { Pager } from '@/ui/pager';

type Props = { params: Promise<{ id: string }>; searchParams: Promise<RawParams> };

const load = cache(async (id: string) => orNotFound((await getApi()).farm(id)));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name, headline, story } = await load((await params).id);
  return { title: name, description: headline || story };
}

export default async function FarmPage({ params, searchParams }: Props) {
  const farm = await load((await params).id);
  const [api, visitor, shelf] = await Promise.all([getApi(), getVisitor(), getShelf()]);
  const page = pageParam((await searchParams).page);
  const products = await api.products({ farm: farm.id, page, pageSize: 24, at: shelf?.id });
  const buyer = buyerOf(visitor);
  const hasPhotos = farm.photos.length > 0;
  // Without photos the map takes the large place, and the page looks finished too.
  const map = (className: string) => (
    <PlacesMap className={className} label={farm.name} places={[{ ...farm, kind: 'farm' }]} />
  );
  return (
    <div className="wrap pt-8">
      <p>
        <Link data-testid="back-link" href="/farms" className="font-semibold text-primary hover:underline">
          Our farms
        </Link>
      </p>
      <GalleryProvider photos={farm.photos} farm={farm.name}>
        <div className="farm-head">
          {hasPhotos ? <GalleryPhoto index={0} className="aspect-video" /> : map('aspect-video')}
          <div className="min-w-0">
            <h1
              id="page-title"
              data-testid="page-title"
              className="text-title sm:text-[3rem] sm:leading-tight"
            >
              {farm.name}
            </h1>
            {farm.headline && <p className="mt-2 text-heading">{farm.headline}</p>}
            <p className="mt-1 text-lg text-ink-soft">
              {farm.town} {farm.postalCode}
            </p>
            <p className="mt-5 max-w-prose text-lg whitespace-pre-line">{farm.story}</p>
          </div>
        </div>
        {farm.photos.length > 1 && (
          <section data-testid="look-section" aria-labelledby="look" className="mt-12">
            <h2 id="look" className="mb-5 text-title">
              A look around
            </h2>
            <ul data-testid="farm-photo-list" className="gallery">
              {farm.photos.slice(1).map(({ id }, index) => (
                <li data-testid="farm-photo" data-id={id} key={id}>
                  <GalleryPhoto index={index + 1} className="aspect-3/2" />
                </li>
              ))}
            </ul>
          </section>
        )}
      </GalleryProvider>
      {farm.favourites.length > 0 && (
        <section data-testid="proud-section" aria-labelledby="proud" className="mt-12">
          <h2 id="proud" className="mb-5 text-title">
            Their favourites
          </h2>
          <ProductGrid areTwins products={farm.favourites} buyer={buyer} place={shelf?.name} />
        </section>
      )}
      <section data-testid="food-section" aria-labelledby="food" className="mt-14">
        <h2 id="food" className="mb-5 text-title">
          {farm.favourites.length > 0 ? 'Everything from this farm' : 'From this farm'}
        </h2>
        <ProductGrid products={products.data} buyer={buyer} place={shelf?.name} />
        <Pager {...products} hrefOf={(to) => `/farms/${farm.id}${toQuery({ page: to })}`} />
      </section>
      {hasPhotos && (
        <section data-testid="where-section" aria-labelledby="where" className="mt-14">
          <h2 id="where" className="mb-5 text-title">
            Where it is
          </h2>
          {map('h-80')}
        </section>
      )}
    </div>
  );
}
