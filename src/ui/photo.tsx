import Image from 'next/image';
import { cx } from '@/lib/cx';
import { hasPicture, pictureOf } from '@/lib/pictures';
import { Icon } from './icon';

type Props = { image: string; sizes: string; className?: string; eager?: boolean };

/** A square studio photo that fills its tile. The name stands beside it, so the picture itself stays silent. */
export function Photo({ image, sizes, className, eager }: Props) {
  if (!hasPicture(image)) {
    return (
      <span className={cx('grid aspect-square place-items-center bg-tile text-on-tile', className)}>
        <Icon name="no-photo" size={28} />
      </span>
    );
  }
  return (
    <Image
      src={pictureOf(image)}
      alt=""
      width={1000}
      height={1000}
      sizes={sizes}
      loading={eager ? 'eager' : 'lazy'}
      className={cx('aspect-square object-cover', className)}
    />
  );
}
