'use client';

import type { AnimationEvent, CSSProperties, PointerEvent } from 'react';
import { cx } from '@/lib/cx';
import { BeeShapes, LeafShapes } from './bee';
import { letters, trail } from './logo-shapes.json';

/** "honey" has one colour and "dew" the other. */
const FIRST_PART = 5;
const BASELINE = 140;

function Name() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {letters.map(({ x, d, bar }, index) => (
        <g
          key={x}
          transform={`translate(${x} ${BASELINE})`}
          className={index < FIRST_PART ? 'stroke-(--logo-first)' : 'stroke-(--logo-second)'}
        >
          {/* She comes from the right, so the last letter is the first one she passes. */}
          <g className="logo-letter" style={{ '--n': letters.length - 1 - index } as CSSProperties}>
            <path d={d} strokeWidth="16" />
            {bar && <path d={bar} strokeWidth="11" />}
          </g>
        </g>
      ))}
    </g>
  );
}

/** She always finishes her round, also when the mouse has left. Nothing starts while she is still flying in. */
function takeOff({ currentTarget }: PointerEvent<SVGElement>) {
  if (!('arrival' in document.documentElement.dataset)) currentTarget.dataset.flight = '';
}
function land({ animationName, currentTarget }: AnimationEvent<SVGElement>) {
  if (animationName === 'bee-round') delete currentTarget.dataset.flight;
}

/** The bee on her leaf, the way she came, and the name. The link around it carries the spoken name. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-6 -5 792 201"
      aria-hidden="true"
      onPointerEnter={takeOff}
      onAnimationEnd={land}
      className={cx('logo overflow-visible', className)}
    >
      <path
        d={trail}
        fill="none"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeDasharray="0.1 14.5"
        className="logo-trail stroke-(--logo-trail)"
      />
      <Name />
      <LeafShapes />
      <BeeShapes />
    </svg>
  );
}
