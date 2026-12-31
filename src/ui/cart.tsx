import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import shapes from './cart-shapes.json';

const WHEEL = { cx: 35, cy: 39.5 };
const WHEEL_RADIUS = 15.6;
const RING = 2.65;
const DRAWING_WIDTH = 60;

/** Where the middle of the wheel is, as a share of the width of the cart. */
export const WHEEL_AT = WHEEL.cx / DRAWING_WIDTH;

/** The angle a wheel turns on its way over this distance. Any other angle looks like sliding. */
export const turnOver = (distancePx: number, cartWidthPx: number) =>
  distancePx / ((WHEEL_RADIUS * cartWidthPx) / DRAWING_WIDTH);

function WheelShapes() {
  return (
    <g className="cart-wheel fill-(--logo-wheel) stroke-(--logo-wheel)" data-wheel>
      <circle {...WHEEL} r={WHEEL_RADIUS - RING / 2} fill="none" strokeWidth={RING} />
      <g strokeWidth="0.78" strokeLinejoin="round">
        {shapes.slices.map((slice) => (
          <path key={slice} d={slice} />
        ))}
      </g>
    </g>
  );
}

/** The cart of the logo. Its one drawing in the product, with a wheel that can turn. */
export function CartShapes() {
  return (
    <g className="cart">
      <path d={shapes.tray} className="fill-(--logo-cart)" />
      <circle {...WHEEL} r="18.2" className="fill-(--logo-hole)" />
      <WheelShapes />
    </g>
  );
}

type Props = { width: number; className?: string; children?: ReactNode };

/** The cart alone, standing on the lower edge of its box. */
export function Cart({ width, className, ...rest }: Omit<Props, 'children'>) {
  return (
    <svg
      viewBox={`0 8 ${DRAWING_WIDTH} 47.1`}
      width={width}
      aria-hidden="true"
      className={cx('logo shrink-0 overflow-visible', className)}
      {...rest}
    >
      <CartShapes />
    </svg>
  );
}

/** The wheel alone, turning while something is on its way. It waits a moment, so a quick answer never flashes. */
export function TurningWheel({ size = 22, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="19.4 23.9 31.2 31.2"
      width={size}
      aria-hidden="true"
      className={cx('logo turning shrink-0', className)}
    >
      <WheelShapes />
    </svg>
  );
}
