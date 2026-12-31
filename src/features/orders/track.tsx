'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { Cart, WHEEL_RADIUS } from '@/ui/logo';
import { play } from '@/ui/motion';
import { STEPS } from './steps';

// The drawing of the cart: 60 wide, and the wheel stands on the line at 55.
const DRAWING = { width: 60, height: 55.1, middleOfWheel: 35 };
const CART_WIDTH_PX = 46;
const SCALE = CART_WIDTH_PX / DRAWING.width;

/** Where a step stands on the line, as a share of its length. Step 0 is the start of the line. */
const placeOf = (done: number) => (done === 0 ? 0 : (done - 0.5) / STEPS.length);

/** The cart rolls along the line to the step the order has reached. The words below say the same. */
export function Track({ done }: { done: number }) {
  const line = useRef<HTMLDivElement>(null);
  const before = useRef(0);
  const [isReady, setReady] = useState(false);

  useLayoutEffect(() => {
    const from = placeOf(before.current);
    const to = placeOf(done);
    before.current = done;
    setReady(true);
    const distance = (to - from) * (line.current?.clientWidth ?? 0);
    if (distance === 0) return;
    const turn = distance / (WHEEL_RADIUS * SCALE);
    const find = (name: string) => line.current?.querySelector(name);
    play(find('[data-cart]'), [{ transform: `translateX(${-distance}px)` }, {}], 'cart', 'roll');
    play(find('.cart-wheel'), [{ transform: `rotate(${-turn}rad)` }, {}], 'cart', 'roll');
    play(find('[data-done]'), [{ transform: `scaleX(${from / to})` }, {}], 'cart', 'roll');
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
      <svg
        aria-hidden="true"
        data-cart
        viewBox={`0 0 ${DRAWING.width} ${DRAWING.height}`}
        width={CART_WIDTH_PX}
        className="track-cart"
        style={{
          left: place,
          marginLeft: -DRAWING.middleOfWheel * SCALE,
          visibility: isReady ? undefined : 'hidden',
        }}
      >
        <Cart />
      </svg>
    </div>
  );
}
