import Image from 'next/image';
import { cx } from '@/lib/cx';

const SIZE = { width: 215, height: 62 };

/** The logo in both versions. The style sheet shows the one that fits the theme. Links around it carry the name. */
export function Logo({ className }: { className?: string }) {
  return (
    <>
      <Image src="/brand/logo-light.svg" alt="" {...SIZE} preload className={cx('logo-light', className)} />
      <Image src="/brand/logo-dark.svg" alt="" {...SIZE} preload className={cx('logo-dark', className)} />
    </>
  );
}
