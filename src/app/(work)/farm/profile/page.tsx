import type { Metadata } from 'next';
import { allPages } from '@/api/pages';
import { getApi } from '@/api/server';
import { FarmForm } from '@/features/farm/farm-form';
import { PhotoBoard } from '@/features/farm/photo-board';
import { PHOTO } from '@/lib/limits';
import { ButtonLink } from '@/ui/button';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'My farm' };

export default async function FarmProfilePage() {
  const api = await getApi();
  const farm = await api.ownFarm();
  if (!farm) {
    return (
      <>
        <PageHead title="Tell us about your farm" />
        <p className="mb-6 max-w-prose text-ink-soft">
          Customers read this. When it is saved, you can add photos too.
        </p>
        <FarmForm farm={null} />
      </>
    );
  }
  const [products, photos] = await Promise.all([
    allPages((page) => api.ownProducts({ ...page, status: 'approved' })),
    api.ownPhotos(),
  ]);
  return (
    <>
      <PageHead title="My farm">
        <ButtonLink data-testid="see-farm-page" look="line" icon="store" href={`/farms/${farm.id}`}>
          See it as customers do
        </ButtonLink>
      </PageHead>
      <section data-testid="photos-section" aria-labelledby="photos">
        <h2 id="photos" className="text-heading">
          Photos
        </h2>
        <p className="mt-1 mb-4 max-w-prose text-ink-soft">
          People like to see where their food grows. Freshbee looks at each photo first. At most{' '}
          {PHOTO.onePage} photos. We remove the place and other hidden data.
        </p>
        <PhotoBoard first={photos} />
      </section>
      <section data-testid="words-section" aria-labelledby="words" className="mt-12">
        <h2 id="words" className="mb-4 text-heading">
          About your farm
        </h2>
        <FarmForm farm={farm} products={products} />
      </section>
    </>
  );
}
