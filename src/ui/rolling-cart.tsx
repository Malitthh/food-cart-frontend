import type { CSSProperties } from 'react';
import { cx } from '@/lib/cx';
import { Cart, turnOver } from './cart';

const CART_PX = 48;
// The same number as in the movement `roll-through` of motion.css.
const WAY_PX = 232;

/** Stands in for a page that is on its way. The cart comes after a moment, so a quick page never flashes. */
export function RollingCart({ className }: { className?: string }) {
  const turn = { '--turn': `${turnOver(WAY_PX, CART_PX)}rad` } as CSSProperties;
  return (
    <div role="status" className={cx('grid place-items-center py-24', className)}>
      <span className="rolling-word">Loading</span>
      <span aria-hidden="true" className="rolling" style={turn}>
        <Cart width={CART_PX} className="rolling-cart" />
      </span>
    </div>
  );
}
