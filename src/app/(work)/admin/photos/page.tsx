import type { Metadata } from 'next';
import Link from 'next/link';
import { toQuery } from '@/api/client';
import type { PhotoStatus, StaffPhoto } from '@/api/schemas';
import { getApi } from '@/api/server';
import { PhotoReview } from '@/features/staff/photo-review';
import { ReviewedPhoto } from '@/features/staff/reviewed-photo';
import { formatDay } from '@/lib/dates';
import { oneOf, pageParam, type RawParams } from '@/lib/params';
import { Empty } from '@/ui/empty';
import { ListFilters, PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';
import { Tabs } from '@/ui/tabs';

export const metadata: Metadata = { title: 'Photos' };

const VIEWS = ['waiting', 'accepted', 'refused'] as const;
type View = (typeof VIEWS)[number];
const VIEW: Record<View, { label: string; status: PhotoStatus; empty: string }> = {
  waiting: { label: 'Waiting', status: 'draft', empty: 'All done here.' },
  accepted: { label: 'On a page', status: 'approved', empty: 'Accepted photos stand here.' },
  refused: { label: 'Declined', status: 'rejected', empty: 'Every photo was fine so far.' },
};
const hrefOf = (view: View, page?: number) => `/admin/photos${toQuery({ view, page })}`;

/** A product that waits too is approved together with its photo, in the other list. */
function ForProduct({ product }: { product: NonNullable<StaffPhoto['product']> }) {
  if (product.status !== 'draft') return <p>Photo of the product</p>;
  return (
    <p>
      This product waits too.{' '}
      <Link
        data-testid="photo-compare"
        href={`/admin/products${toQuery({ q: product.name })}`}
        className="font-semibold text-primary hover:underline"
      >
        Look at both
      </Link>
    </p>
  );
}

export default async function StaffPhotosPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const view = oneOf(VIEWS, params.view) ?? 'waiting';
  const api = await getApi();
  const [photos, waiting] = await Promise.all([
    api.staffPhotos({ status: VIEW[view].status, page: pageParam(params.page), pageSize: 12 }),
    api.staffPhotos({ status: 'draft', pageSize: 1 }),
  ]);
  // What the shop shows now, to compare with the new photo of a product.
  const forSale = photos.data.flatMap(({ status, product }) =>
    status === 'draft' && product?.status === 'approved' ? [api.product(product.id).catch(() => null)] : [],
  );
  const inShop = new Map((await Promise.all(forSale)).flatMap((one) => (one ? [[one.id, one]] : [])));
  return (
    <>
      <PageHead title="Photos" />
      <ListFilters>
        <Tabs
          testId="photo-tabs"
          label="State"
          entries={VIEWS.map((entry) => ({
            key: entry,
            label: VIEW[entry].label,
            count: entry === 'waiting' ? waiting.total : undefined,
            href: hrefOf(entry),
            isActive: view === entry,
          }))}
        />
      </ListFilters>
      {photos.data.length === 0 ? (
        <Empty icon="images" title="No photos in this list">
          {VIEW[view].empty}
        </Empty>
      ) : (
        <ul data-testid="photo-list" className="photo-reviews">
          {photos.data.map((photo, index) => (
            <li
              data-testid="photo-item"
              data-id={photo.id}
              key={photo.id}
              className="photo-item photo-review"
            >
              <ReviewedPhoto photo={photo} now={inShop.get(photo.product?.id ?? '')} eager={index === 0} />
              <div className="flex flex-col items-start gap-1">
                <h2 className="text-lg font-semibold">
                  {photo.product?.name ?? (photo.caption || 'Without a caption')}
                </h2>
                <p>
                  <Link
                    data-testid="photo-farm"
                    href={`/farms/${photo.farm.id}`}
                    className="font-semibold text-primary hover:underline"
                  >
                    {photo.farm.name}
                  </Link>
                  , {photo.farm.town}
                </p>
                {photo.product && <ForProduct product={photo.product} />}
                <p className="text-ink-soft">Sent {formatDay(photo.createdAt)}</p>
                {photo.rejectionReason && (
                  <p className="mt-1">
                    <span className="font-semibold">Why not: </span>
                    {photo.rejectionReason}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  <PhotoReview photo={photo} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pager {...photos} hrefOf={(page) => hrefOf(view, page)} />
    </>
  );
}
