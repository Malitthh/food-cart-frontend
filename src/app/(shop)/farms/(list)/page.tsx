import type { Metadata } from 'next';
import Link from 'next/link';
import { getApi } from '@/api/server';
import { PlacesMap } from '@/features/map/places-map';
import { Icon } from '@/ui/icon';
import { StoredPhoto } from '@/ui/stored-photo';

export const metadata: Metadata = { title: 'Our farms' };

const FIRST_ROW = 3;

export default async function FarmsPage() {
  const farms = await (await getApi()).farms();
  return (
    <div className="wrap pt-10">
      <h1 id="page-title" data-testid="page-title" className="text-title">
        Our farms
      </h1>
      <p className="mt-2 max-w-prose text-lg text-ink-soft">
        They name the price and get all of it. Read who grew your food.
      </p>
      <ul data-testid="farm-list" className="farm-cards mt-8">
        {farms.map(({ id, name, headline, town, products, cover }, index) => (
          <li data-testid="farm-item" data-id={id} key={id} className="farm-card">
            {/* The name stands below it, so the picture stays silent. */}
            {cover ? (
              <StoredPhoto photo={cover} alt="" eager={index < FIRST_ROW} />
            ) : (
              <span className="farm-sign">
                <Icon name="barn" size={56} />
              </span>
            )}
            <h2 className="mt-3 text-heading">
              <Link data-testid="farm-link" href={`/farms/${id}`} className="cover-link">
                {name}
              </Link>
            </h2>
            <p>{headline}</p>
            <p className="mt-1 text-ink-soft">
              {town}, {products} {products === 1 ? 'product' : 'products'}
            </p>
          </li>
        ))}
      </ul>
      <section data-testid="where-section" aria-labelledby="where" className="mt-14">
        <h2 id="where" className="mb-5 text-title">
          Where they are
        </h2>
        <PlacesMap
          className="h-96 lg:h-[30rem]"
          label="Our farms"
          places={farms.map(({ id, name, lat, lng }) => ({ id, name, lat, lng, kind: 'farm' }))}
        />
      </section>
    </div>
  );
}
