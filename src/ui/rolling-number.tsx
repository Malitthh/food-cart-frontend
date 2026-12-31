'use client';

import { type ReactNode, useLayoutEffect, useRef } from 'react';
import { play } from './motion';

/** A number that comes in from the side it moved to: more from below, less from above. */
export function RollingNumber({ value, children }: { value: number; children?: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const before = useRef(value);

  useLayoutEffect(() => {
    const change = value - before.current;
    before.current = value;
    if (change === 0) return;
    play(ref.current, [{ translate: `0 ${change > 0 ? 60 : -60}%`, opacity: 0 }, {}], 'small');
  }, [value]);

  return (
    <span ref={ref} className="inline-block">
      {children ?? value}
    </span>
  );
}
