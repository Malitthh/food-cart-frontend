import { cx } from '@/lib/cx';
import { Bee } from './bee';

/** Stands in for a page that is on its way. The sign comes after a moment, so a quick page never flashes. */
export function FlyingBee({ className }: { className?: string }) {
  return (
    <div role="status" className={cx('grid place-items-center py-24', className)}>
      <span className="flying-word">Loading</span>
      <span aria-hidden="true" className="flying">
        <span className="flying-bee">
          <Bee width={40} />
        </span>
      </span>
    </div>
  );
}
