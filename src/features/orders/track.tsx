'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { Cart, turnOver, WHEEL_AT } from '@/ui/cart';
import { play } from '@/ui/motion';
import { STEPS } from './steps';

const CART_PX = 46;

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
    const find = (name: string) => line.current?.querySelector(name);
    play(find('[data-cart]'), [{ transform: `translateX(${-distance}px)` }, {}], 'cart', 'roll');
    play(
      find('.cart-wheel'),
      [{ transform: `rotate(${-turnOver(distance, CART_PX)}rad)` }, {}],
      'cart',
      'roll',
    );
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
      <div
        data-cart
        className="track-cart"
        style={{
          left: place,
          marginLeft: -WHEEL_AT * CART_PX,
          visibility: isReady ? undefined : 'hidden',
        }}
      >
        <Cart width={CART_PX} />
      </div>
    </div>
  );
}
