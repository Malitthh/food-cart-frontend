import Image from 'next/image';
import type { Photo } from '@/api/schemas';

type Props = {
  photo: Pick<Photo, 'id' | 'width' | 'height'>;
  /** The caption, or the name of the farm when there is none. Empty when the words stand beside it. */
  alt: string;
  className?: string;
  eager?: boolean;
};

/**
 * A photo that a farmer sent. It never goes through the image service of Next.js: that keeps copies for everybody,
 * and a photo can be hidden again, or wait where only its farmer may see it.
 */
export const StoredPhoto = ({ photo: { id, width, height }, alt, className, eager }: Props) => (
  <Image
    unoptimized
    src={`/api/v1/photos/${id}`}
    alt={alt}
    width={width}
    height={height}
    loading={eager ? 'eager' : 'lazy'}
    className={className}
  />
);
