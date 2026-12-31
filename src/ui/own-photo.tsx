'use client';

import Image from 'next/image';
import { type ReactNode, useState } from 'react';

type Props = {
  id: string;
  /** The picture from our list, for a photo that is hidden or does not load. */
  instead: ReactNode;
  className: string;
  eager?: boolean;
};

const SIDE = 1000;

/** The photo that a farm or Buttercup made of a product. It does not go through the image service of Next.js. */
export function OwnPhoto({ id, instead, className, eager }: Props) {
  const [broken, setBroken] = useState<string | null>(null);
  if (broken === id) return instead;
  return (
    <Image
      unoptimized
      src={`/api/v1/photos/${id}`}
      alt=""
      width={SIDE}
      height={SIDE}
      loading={eager ? 'eager' : 'lazy'}
      className={className}
      onError={() => setBroken(id)}
      // It may have failed before this script was there to hear it.
      ref={(image) => {
        if (image?.complete && image.currentSrc && image.naturalWidth === 0) setBroken(id);
      }}
    />
  );
}
