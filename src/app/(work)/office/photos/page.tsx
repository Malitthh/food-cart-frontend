import type { Metadata } from 'next';
import Link from 'next/link';
import { toQuery } from '@/api/client';
import type { PhotoStatus } from '@/api/schemas';
import { getApi } from '@/api/server';
import { altOf } from '@/features/photos/alt';
import { PhotoReview } from '@/features/staff/photo-review';
import { formatDay } from '@/lib/dates';
import { oneOf, pageParam, type RawParams } from '@/lib/params';
import { Empty } from '@/ui/empty';
import { ListFilters, PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';
import { StoredPhoto } from '@/ui/stored-photo';
import { Tabs } from '@/ui/tabs';

export const metadata: Metadata = { title: 'Photos' };

const VIEWS = ['waiting', 'accepted', 'refused'] as const;
type View = (typeof VIEWS)[number];
const VIEW: Record<View, { label: string; status: PhotoStatus; empty: string }> = {
  waiting: { label: 'Waiting', status: 'draft', empty: 'All done here.' },
  accepted: { label: 'On a page', status: 'approved', empty: 'Accepted photos stand here.' },
  refused: { label: 'Not accepted', status: 'rejected', empty: 'Every photo was fine so far.' },
};
const hrefOf = (view: View, page?: number) => `/office/photos${toQuery({ view, page })}`;

export default async function StaffPhotosPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const view = oneOf(VIEWS, params.view) ?? 'waiting';
  const api = await getApi();
  const [photos, waiting] = await Promise.all([
    api.staffPhotos({ status: VIEW[view].status, page: pageParam(params.page), pageSize: 12 }),
    api.staffPhotos({ status: 'draft', pageSize: 1 }),
  ]);
  return (
    <>
      <PageHead title="Photos" />
      <ListFilters>
        <Tabs
          label="State"
          entries={VIEWS.map((entry) => ({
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
        <ul className="photo-reviews">
          {photos.data.map((photo, index) => (
            <li key={photo.id} className="photo-review">
              <StoredPhoto photo={photo} alt={altOf(photo, photo.farm.name)} eager={index === 0} />
              <div className="flex flex-col items-start gap-1">
                <h2 className="text-lg font-semibold">{photo.caption || 'Without a caption'}</h2>
                <p>
                  <Link
                    href={`/farms/${photo.farm.id}`}
                    className="font-semibold text-primary hover:underline"
                  >
                    {photo.farm.name}
                  </Link>
                  , {photo.farm.town}
                </p>
                {photo.product && <p>For the product {photo.product.name}</p>}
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
