import type { ReactNode } from 'react';
import type { Shelf } from '@/api/schemas';
import { Photo } from '@/ui/photo';

type Props = {
  product: Pick<Shelf['product'], 'name' | 'unit' | 'image' | 'category'> & { photoId?: string | null };
  /** The name as a link or a button. */
  children?: ReactNode;
};

/** Photo, name and pack: the first column wherever products stand in a table. */
export function ProductName({ product: { name, unit, image, photoId, category }, children }: Props) {
  return (
    <span className="flex items-center gap-3">
      <Photo
        image={image}
        photoId={photoId}
        category={category}
        sizes="44px"
        className="size-11 shrink-0 rounded-sm"
      />
      <span className="wrap-anywhere">
        {children ?? name}
        <span className="under">{unit}</span>
      </span>
    </span>
  );
}
