import type { CSSProperties } from 'react';
import { cx } from '@/lib/cx';
import { CowShapes } from './cow';
import { letters } from './logo-shapes.json';

/** "butter" has one colour and "cup" the other. */
const FIRST_PART = 6;
const BASELINE = 140;

function Letters({ from, to, className }: { from: number; to?: number; className: string }) {
  return (
    <g className={className}>
      {letters.slice(from, to).map(({ x, d, bar }, index) => (
        <g key={x} transform={`translate(${x} ${BASELINE})`}>
          <g className="logo-letter" style={{ '--n': from + index } as CSSProperties}>
            <path d={d} strokeWidth="16" />
            {bar && <path d={bar} strokeWidth="11" />}
          </g>
        </g>
      ))}
    </g>
  );
}

/** Cow and name. The link around it carries the spoken name. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 7 746 183" aria-hidden="true" className={cx('logo overflow-visible', className)}>
      <CowShapes />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Letters from={0} to={FIRST_PART} className="stroke-(--logo-first)" />
        <Letters from={FIRST_PART} className="stroke-(--logo-second)" />
      </g>
    </svg>
  );
}
