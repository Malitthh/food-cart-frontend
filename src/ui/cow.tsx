import { cx } from '@/lib/cx';
import { cow } from './logo-shapes.json';

/** Left, top, width and height of the drawing. Nothing of the cow is outside, also not with her white edge. */
const BOX = [0, 7, 200, 183] as const;
const PETAL_TURNS = [0, 72, 144, 216, 288];
/** How far apart two landings are, and how high a hop goes, in units of the drawing. */
const HOP = { widthPx: 56, height: 42 };

/** Up and down while she goes this far, and she always lands at the end. */
export function hopsOver(distancePx: number): Keyframe[] {
  const hops = Math.max(1, Math.round(Math.abs(distancePx) / HOP.widthPx));
  return Array.from({ length: hops * 2 + 1 }, (_, step) => ({
    transform: `translateY(${step % 2 === 1 ? -HOP.height : 0}px)`,
    easing: step % 2 === 1 ? 'ease-in' : 'ease-out',
  }));
}

function Petals() {
  return PETAL_TURNS.map((turn) => <path key={turn} d={cow.petal} transform={`rotate(${turn})`} />);
}

/** White around the cow, so she stays easy to see on a dark page. Her ears move, so their edges do too. */
function Edge() {
  return (
    <g className="cow-edge" strokeWidth="13" strokeLinejoin="round">
      <path d={cow.hornLeft} />
      <path d={cow.hornRight} />
      <path d={cow.earLeft} className="cow-ear-left" />
      <path d={cow.earRight} className="cow-ear-right" />
      <path d={cow.head} />
      <path d={cow.nose} />
    </g>
  );
}

function Eye({ x, look }: { x: number; look: number }) {
  return (
    <g className="cow-eye">
      <ellipse cx={x} cy="93" rx="10.5" ry="12.5" fill="#fff" />
      <ellipse cx={x + look} cy="94.5" rx="7" ry="9" className="fill-(--cow-pupil)" />
      <circle cx={x + 2.5 + look} cy="90.5" r="2.7" fill="#fff" />
    </g>
  );
}

/** The buttercup. Five equal petals, so a turn by two of them ends as it began. */
function Flower() {
  return (
    <g transform="translate(139 48) rotate(14)">
      <g className="cow-flower">
        {/* Nobody sees this circle. It keeps the middle of the flower in the middle while it turns. */}
        <circle r="32" fill="none" />
        <g fill="#fff" stroke="#fff" strokeWidth="9" strokeLinejoin="round">
          <Petals />
        </g>
        <g className="fill-(--cow-berry)" stroke="#fff" strokeWidth="1.6">
          <Petals />
        </g>
        <circle r="8.5" fill="#fff" />
        <circle r="3" className="fill-(--cow-coat)" />
      </g>
    </g>
  );
}

/** The cow of the logo, with a buttercup behind her ear. Her one drawing in the product. */
export function CowShapes() {
  return (
    <g className="cow">
      <Edge />
      <path d={cow.hornLeft} className="fill-(--cow-horn)" />
      <path d={cow.hornRight} className="fill-(--cow-horn)" />
      <g className="cow-ear-left">
        <path d={cow.earLeft} className="fill-(--cow-coat)" />
        <path d={cow.earLeftInside} className="fill-(--cow-ear)" />
      </g>
      <g className="cow-ear-right">
        <path d={cow.earRight} className="fill-(--cow-coat)" />
        <path d={cow.earRightInside} className="fill-(--cow-ear)" />
      </g>
      <path d={cow.head} className="fill-(--cow-coat)" />
      <path d={cow.stripe} fill="#fff" />
      <path d={cow.nose} className="fill-(--cow-nose)" />
      <Eye x={78} look={1.5} />
      <Eye x={122} look={-1.5} />
      <g className="fill-(--cow-berry)">
        <ellipse cx="81" cy="137" rx="5" ry="6.5" />
        <ellipse cx="119" cy="137" rx="5" ry="6.5" />
      </g>
      <path
        d={cow.smile}
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        className="stroke-(--cow-berry)"
      />
      <Flower />
    </g>
  );
}

/** The cow alone. Her chin is on the lower edge of her box. */
export function Cow({ width, className }: { width: number; className?: string }) {
  return (
    <svg
      viewBox={BOX.join(' ')}
      width={width}
      aria-hidden="true"
      className={cx('logo shrink-0 overflow-visible', className)}
    >
      <CowShapes />
    </svg>
  );
}
