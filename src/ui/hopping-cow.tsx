import { cx } from '@/lib/cx';
import { Cow } from './cow';

/** Stands in for a page that is on its way. The cow comes after a moment, so a quick page never flashes. */
export function HoppingCow({ className }: { className?: string }) {
  return (
    <div role="status" className={cx('grid place-items-center py-24', className)}>
      <span className="hopping-word">Loading</span>
      <span aria-hidden="true" className="hopping">
        <Cow width={48} className="hopping-cow" />
      </span>
    </div>
  );
}
