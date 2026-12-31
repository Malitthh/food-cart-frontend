import Image from 'next/image';
import type { Category } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { hasPicture, pictureOf, signFor } from '@/lib/pictures';
import { Icon } from './icon';
import { OwnPhoto } from './own-photo';

const SHAPES = {
  food: { width: 1000, height: 1000, className: 'aspect-square object-contain' },
  dish: { width: 1200, height: 900, className: 'aspect-4/3 object-cover' },
};

type Props = {
  image: string;
  /** A photo of this very product, made by its farm. It goes before the picture from our list. */
  photoId?: string | null;
  /** Its sign stands in the tile until there is a photo. */
  category?: Category;
  sizes: string;
  shape?: keyof typeof SHAPES;
  className?: string;
  eager?: boolean;
};

/**
 * A studio photo on the colour of its tile, never cut off. A food without a photo shows the sign of its category.
 * The name stands beside it, so the picture itself stays silent.
 */
export function Photo({ photoId, ...props }: Props) {
  if (!photoId) return <ListPhoto {...props} />;
  const className = cx('bg-tile', SHAPES.food.className, props.className);
  return (
    <OwnPhoto id={photoId} instead={<ListPhoto {...props} />} className={className} eager={props.eager} />
  );
}

function ListPhoto({ image, category, sizes, shape = 'food', className, eager }: Omit<Props, 'photoId'>) {
  const { width, height, className: ratio } = SHAPES[shape];
  if (!hasPicture(image)) {
    return (
      <span
        className={cx('grid place-items-center bg-tile text-on-tile *:max-h-24 *:max-w-24', ratio, className)}
      >
        <Icon name={shape === 'dish' ? 'pot' : signFor(image, category)} size="36%" />
      </span>
    );
  }
  return (
    <Image
      src={pictureOf(image)}
      alt=""
      width={width}
      height={height}
      sizes={sizes}
      loading={eager ? 'eager' : 'lazy'}
      className={cx('bg-tile', ratio, className)}
    />
  );
}
