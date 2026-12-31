import type { Metadata } from 'next';
import Link from 'next/link';
import { getApi } from '@/api/server';
import { PlacesMap } from '@/features/map/places-map';

export const metadata: Metadata = { title: 'Our farms' };

export default async function FarmsPage() {
  const farms = await (await getApi()).farms();
  return (
    <div className="wrap pt-10">
      <h1 className="text-title">Our farms</h1>
      <p className="mt-2 max-w-prose text-lg text-ink-soft">
        They name the price and get all of it. Read who grew your food.
      </p>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <ul className="divide-y divide-line border-y border-line">
          {farms.map(({ id, name, town, story, products }) => (
            <li key={id} className="relative py-5">
              <h2 className="text-heading">
                <Link href={`/farms/${id}`} className="cover-link">
                  {name}
                </Link>
              </h2>
              <p className="text-ink-soft">
                {town}, {products} {products === 1 ? 'product' : 'products'}
              </p>
              <p className="mt-2 line-clamp-2">{story}</p>
            </li>
          ))}
        </ul>
        <PlacesMap
          className="h-96 lg:sticky lg:top-44 lg:h-[34rem]"
          label="Our farms"
          places={farms.map(({ id, name, lat, lng }) => ({ id, name, lat, lng, kind: 'farm' }))}
        />
      </div>
    </div>
  );
}
