'use client';

import type { AnimationEvent, CSSProperties, PointerEvent } from 'react';
import { cx } from '@/lib/cx';
import { Wings } from './bee';
import { letters } from './logo-shapes.json';

/** The b of "bee". The wings sit on its stem. */
const PERCH = 5;
const STEM = 235.3;

function Name() {
  return letters.map(({ x, d }, index) => (
    <g key={x} transform={`translate(${x} 0)`}>
      <path
        d={d}
        pathLength={1}
        className={cx('fill-(--logo-word)', index === PERCH ? 'logo-perch' : 'logo-letter')}
        style={{ '--n': index, '--far': Math.abs(index - PERCH) } as CSSProperties}
      />
    </g>
  ));
}

/** The wings always land again, also when the mouse has left. Nothing starts while they are still flying in. */
function jump({ currentTarget }: PointerEvent<SVGElement>) {
  if (!('arrival' in document.documentElement.dataset)) currentTarget.dataset.bounce = '';
}
function land({ animationName, currentTarget }: AnimationEvent<SVGElement>) {
  if (animationName === 'hover') delete currentTarget.dataset.bounce;
}

/** The name, with two leaves on the b that are its wings. The link around it carries the spoken name. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 -96 387 97.5"
      aria-hidden="true"
      onPointerEnter={jump}
      onAnimationEnd={land}
      className={cx('logo overflow-visible', className)}
    >
      <Name />
      <g transform={`translate(${STEM} -74)`}>
        <g className="bee">
          <Wings gap={1.6} />
        </g>
      </g>
    </svg>
  );
}
