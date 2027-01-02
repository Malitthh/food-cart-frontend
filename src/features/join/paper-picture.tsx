import Image from 'next/image';

type Props = { src: string; alt: string; className?: string };
const SIDE = 1600;

/** A document as it was photographed. It stays in our own back end, and no image service ever gets a copy. */
export const PaperPicture = ({ src, alt, className }: Props) => (
  <Image
    unoptimized
    src={src}
    alt={alt}
    width={SIDE}
    height={SIDE}
    className={className}
    referrerPolicy="no-referrer"
  />
);
