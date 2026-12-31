import { cx } from '@/lib/cx';
import { bee } from './logo-shapes.json';

/** Left, top, width and height of the bee without her leaf. Her feet are on the lower edge. */
const BOX = [22, 2, 156, 135] as const;
/** How high she flies between two places, in units of the drawing. */
const LIFT = { least: 30, most: 90, sharePx: 0.3 };

/** Up, along and down again. She always lands where she stands now, also after a tiny distance. */
export function flightOver(distancePx: number): Keyframe[] {
  const height = Math.min(LIFT.most, Math.max(LIFT.least, Math.abs(distancePx) * LIFT.sharePx));
  return [0, 0.85, 1, 0.8, 0].map((share) => ({ transform: `translateY(${-height * share}px)` }));
}

/** One beat of her wings after the other, for as long as a flight takes. */
export const WING_BEATS: Keyframe[] = Array.from({ length: 13 }, (_, beat) => ({
  transform: beat % 2 === 1 ? 'scaleX(0.5) rotate(12deg)' : 'none',
}));

function Wing({ place }: { place: string }) {
  return (
    <g transform={place}>
      <g className="bee-wing">
        <path d={bee.wing} fill="#fff" stroke="#fff" strokeWidth="11" strokeLinejoin="round" />
        <path d={bee.wing} className="fill-(--bee-wing)" stroke="#fff" strokeWidth="3" />
        <path d={bee.wingInside} className="fill-(--bee-wing-inside)" />
      </g>
    </g>
  );
}

function Eye({ x, look }: { x: number; look: number }) {
  return (
    <g className="bee-eye">
      <ellipse cx={x} cy="93" rx="10.5" ry="12.5" fill="#fff" />
      <ellipse cx={x + look} cy="94.5" rx="7" ry="9" className="fill-(--bee-dark)" />
      <circle cx={x + 2.5 + look} cy="90.5" r="2.7" fill="#fff" />
    </g>
  );
}

/** White around her, so she stays easy to see on her leaf and on a dark page. */
function Edge() {
  return (
    <g fill="#fff" stroke="#fff" strokeWidth="11" strokeLinejoin="round" strokeLinecap="round">
      <path d={bee.sting} />
      <path d={bee.body} />
      <g fill="none" strokeWidth="16">
        <path d={bee.feelerBack} />
        <path d={bee.feelerFront} />
      </g>
    </g>
  );
}

/** The bee of the logo. Her one drawing in the product. */
export function BeeShapes() {
  return (
    <g className="bee">
      <g transform="translate(12 1) scale(0.9) rotate(-7 100 99)">
        <Edge />
        <Wing place="translate(101 53) rotate(12) scale(0.86)" />
        <path d={bee.sting} className="fill-(--bee-dark)" />
        <path d={bee.body} className="fill-(--bee-coat)" />
        <g className="fill-(--bee-dark)">
          <path d={bee.stripeBack} />
          <path d={bee.stripeFront} />
          <circle cx="149" cy="28" r="6" />
          <circle cx="169" cy="42" r="6" />
        </g>
        <g fill="none" strokeWidth="5.5" strokeLinecap="round" className="stroke-(--bee-dark)">
          <path d={bee.feelerBack} />
          <path d={bee.feelerFront} />
          <path d={bee.smile} strokeWidth="4.5" />
        </g>
        <Wing place="translate(78 57) rotate(-26) scale(0.94)" />
        <g className="fill-(--bee-cheek)">
          <ellipse cx="123" cy="112" rx="7" ry="4.5" />
          <ellipse cx="156" cy="112" rx="5" ry="4.5" />
        </g>
        <Eye x={132} look={1.5} />
        <Eye x={155} look={-1} />
      </g>
    </g>
  );
}

/** What she lands on. */
export function LeafShapes() {
  return (
    <g className="bee-leaf">
      <path d={bee.leaf} fill="#fff" stroke="#fff" strokeWidth="11" strokeLinejoin="round" />
      <path d={bee.leaf} className="fill-(--leaf-lime)" />
      <g fill="none" strokeLinecap="round" className="stroke-(--leaf-vein)">
        <path d={bee.leafVein} strokeWidth="4.5" />
        <path d={bee.leafSideVeins} strokeWidth="3.5" />
      </g>
    </g>
  );
}

/** The bee alone, for a place where she stands or flies on her own. */
export function Bee({ width, className }: { width: number; className?: string }) {
  return (
    <svg
      viewBox={BOX.join(' ')}
      width={width}
      aria-hidden="true"
      className={cx('logo shrink-0 overflow-visible', className)}
    >
      <BeeShapes />
    </svg>
  );
}
