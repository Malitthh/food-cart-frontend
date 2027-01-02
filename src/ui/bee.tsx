import { cx } from '@/lib/cx';
import { bowl, wing } from './logo-shapes.json';

const SPREAD = 52;

/** Two leaves that are wings. They grow from one point, and `gap` keeps them a little apart. */
export function Wings({ gap }: { gap: number }) {
  return [-1, 1].map((side) => (
    <g key={side} transform={`translate(${side * gap} 0) rotate(${side * SPREAD})`}>
      <path d={wing} className="bee-wing fill-(--logo-wing)" />
    </g>
  ));
}

/** The sign of the shop without its name: a bowl of fresh food, and a bee. The app icon is the same drawing. */
export function Bee({ width, className }: { width: number; className?: string }) {
  return (
    <svg
      viewBox="-82 -130 164 206"
      width={width}
      aria-hidden="true"
      className={cx('logo shrink-0 overflow-visible', className)}
    >
      <g className="bee">
        <g transform="translate(0 -12) scale(2.8)">
          <Wings gap={2} />
        </g>
        <path d={bowl.rim} className="fill-(--logo-word)" />
        <path d={bowl.base} className="fill-(--logo-word)" />
      </g>
    </svg>
  );
}
