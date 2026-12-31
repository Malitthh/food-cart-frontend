import { cx } from '@/lib/cx';
import cart from './cart-shapes.json';
import word from './word-shapes.json';

const ORANGE = '#f2a900';
const WHEEL = { cx: 35, cy: 39.5 };
const LETTER_SIZE = 0.045;

/** The wheel in the units of the drawing. Whoever rolls the cart needs it to turn the wheel by the right angle. */
export const WHEEL_RADIUS = 15.6;

/** The cart of the logo, with a wheel that can turn. The one drawing of it in the product. */
export function Cart() {
  return (
    <g className="cart">
      <path d={cart.tray} className="fill-(--logo-cart)" />
      <g className="cart-wheel" data-wheel>
        <circle {...WHEEL} r="18.2" className="fill-(--logo-hole)" />
        <circle {...WHEEL} r={WHEEL_RADIUS} fill={ORANGE} />
        <circle {...WHEEL} r="12.95" className="fill-(--logo-hole)" />
        <g fill={ORANGE} stroke={ORANGE} strokeWidth="0.78" strokeLinejoin="round">
          {cart.slices.map((slice) => (
            <path key={slice} d={slice} />
          ))}
        </g>
      </g>
    </g>
  );
}

/** Cart and name. The link around it carries the spoken name. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 215 62" aria-hidden="true" className={cx('logo overflow-visible', className)}>
      <Cart />
      <g className="fill-(--logo-cart)">
        {word.map(({ x, d }) => (
          <path key={x} d={d} transform={`translate(${x} 46) scale(${LETTER_SIZE} ${-LETTER_SIZE})`} />
        ))}
      </g>
    </svg>
  );
}
