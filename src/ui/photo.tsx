import Image from 'next/image';
import { cx } from '@/lib/cx';
import { hasPicture, pictureOf } from '@/lib/pictures';
import { Icon } from './icon';

const SHAPES = {
  food: { width: 1000, height: 1000, className: 'aspect-square' },
  dish: { width: 1200, height: 900, className: 'aspect-4/3' },
};

type Props = {
  image: string;
  sizes: string;
  shape?: keyof typeof SHAPES;
  className?: string;
  eager?: boolean;
};

/** A studio photo that fills its tile. The name stands beside it, so the picture itself stays silent. */
export function Photo({ image, sizes, shape = 'food', className, eager }: Props) {
  const { width, height, className: ratio } = SHAPES[shape];
  if (!hasPicture(image)) {
    return (
      <span className={cx('grid place-items-center bg-tile text-on-tile', ratio, className)}>
        <Icon name="no-photo" size={28} />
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
      className={cx('bg-tile object-cover', ratio, className)}
    />
  );
}
