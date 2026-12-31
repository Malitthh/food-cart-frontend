import { cx } from '@/lib/cx';
import { CartShapes } from './cart';
import word from './word-shapes.json';

const LETTER_SIZE = 0.045;
/** "Pip" has the colour of the cart, "cart" the colour of the wheel. */
const FIRST_PART = 3;

function Letters({ letters }: { letters: typeof word }) {
  return letters.map(({ x, d }) => (
    <path key={x} d={d} transform={`translate(${x} 46) scale(${LETTER_SIZE} ${-LETTER_SIZE})`} />
  ));
}

/** Cart and name. The link around it carries the spoken name. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 215 62" aria-hidden="true" className={cx('logo overflow-visible', className)}>
      <CartShapes />
      <g className="fill-(--logo-cart)">
        <Letters letters={word.slice(0, FIRST_PART)} />
      </g>
      <g className="fill-(--logo-word)">
        <Letters letters={word.slice(FIRST_PART)} />
      </g>
    </svg>
  );
}
