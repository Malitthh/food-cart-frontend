'use client';

import { useEffect, useRef, useState } from 'react';
import { isCalm, timeOf } from './motion';

type Props = { value: number; format?: (value: number) => string };

/** A number that runs to its new value, fast at first and slower at the end. */
export function CountingNumber({ value, format = String }: Props) {
  const [shown, setShown] = useState(value);
  const last = useRef(value);

  useEffect(() => {
    const from = last.current;
    if (from === value) return;
    const show = (next: number) => {
      last.current = next;
      setShown(next);
    };
    if (isCalm()) return show(value);

    const duration = timeOf('move');
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const left = Math.max(0, 1 - (now - start) / duration);
      show(Math.round(value + (from - value) * Math.min(1, left) ** 3));
      if (left > 0) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return format(shown);
}
