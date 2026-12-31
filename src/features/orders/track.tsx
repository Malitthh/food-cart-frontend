'use client';

import { useLayoutEffect, useRef } from 'react';
import { Bee, flightOver, WING_BEATS } from '@/ui/bee';
import { play } from '@/ui/motion';
import { STEPS } from './steps';

const BEE_PX = 50;

/** Where a step stands on the line, as a share of its length. Step 0 is the start of the line. */
const placeOf = (done: number) => (done === 0 ? 0 : (done - 0.5) / STEPS.length);

/** The bee stands at the step the order has reached. She only flies on when the order does, while somebody looks. */
export function Track({ done }: { done: number }) {
  const line = useRef<HTMLDivElement>(null);
  const before = useRef(done);

  useLayoutEffect(() => {
    const from = placeOf(before.current);
    const to = placeOf(done);
    before.current = done;
    const distance = (to - from) * (line.current?.clientWidth ?? 0);
    if (distance === 0) return;
    const find = (name: string) => line.current?.querySelector(name);
    play(find('[data-bee]'), [{ transform: `translateX(${-distance}px)` }, {}], 'bee', 'glide');
    play(find('.bee'), flightOver(distance), 'bee', 'glide');
    for (const wing of line.current?.querySelectorAll('.bee-wing') ?? []) play(wing, WING_BEATS, 'bee');
    play(find('[data-done]'), [{ transform: `scaleX(${from / to})` }, {}], 'bee', 'glide');
  }, [done]);

  const place = `${placeOf(done) * 100}%`;
  return (
    <div ref={line} aria-hidden="true" className="track">
      <div data-done className="track-done" style={{ width: place }} />
      {STEPS.map((step, index) => (
        <span
          key={step}
          className={index < done ? 'track-stop bg-primary' : 'track-stop bg-outline'}
          style={{ left: `${placeOf(index + 1) * 100}%` }}
        />
      ))}
      <div data-bee className="track-bee" style={{ left: place, marginLeft: -BEE_PX / 2 }}>
        <Bee width={BEE_PX} />
      </div>
    </div>
  );
}
