import type { Product, StaffPhoto } from '@/api/schemas';
import { altOf } from '@/features/photos/alt';
import { StoredPhoto } from '@/ui/stored-photo';
import { TwoPhotos } from './two-photos';

type Props = { photo: StaffPhoto; now: Product | undefined; eager: boolean };

/** A photo of a farm as it is. A new one of a product beside what the shop shows until somebody says yes. */
export function ReviewedPhoto({ photo, now, eager }: Props) {
  if (photo.product && photo.status === 'draft')
    return <TwoPhotos now={now ?? null} newId={photo.id} eager={eager} />;
  return <StoredPhoto photo={photo} alt={altOf(photo, photo.farm.name)} eager={eager} />;
}
