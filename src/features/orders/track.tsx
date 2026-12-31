'use client';

import { useLayoutEffect, useRef } from 'react';
import { Cow, hopsOver } from '@/ui/cow';
import { play } from '@/ui/motion';
import { STEPS } from './steps';

const COW_PX = 48;

/** Where a step stands on the line, as a share of its length. Step 0 is the start of the line. */
const placeOf = (done: number) => (done === 0 ? 0 : (done - 0.5) / STEPS.length);

/** The cow stands at the step the order has reached. She only hops on when the order does, while somebody looks. */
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
    play(find('[data-cow]'), [{ transform: `translateX(${-distance}px)` }, {}], 'cow', 'glide');
    play(find('.cow'), hopsOver(distance), 'cow', 'glide');
    play(find('[data-done]'), [{ transform: `scaleX(${from / to})` }, {}], 'cow', 'glide');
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
      <div data-cow className="track-cow" style={{ left: place, marginLeft: -COW_PX / 2 }}>
        <Cow width={COW_PX} />
      </div>
    </div>
  );
}
