'use client';

import { type ReactNode, useLayoutEffect, useRef } from 'react';
import { Button } from '@/ui/button';
import { Cart, turnOver } from '@/ui/cart';
import { curveOf, isCalm } from '@/ui/motion';

const CART_PX = 40;
/** The cart gets slower and slower, and never comes to the end before the answer is there. */
const WAITING = { share: 0.8, ms: 9000, easing: 'cubic-bezier(0.1, 0.55, 0.3, 1)' };
const ARRIVING_MS = 450;

export type Sending = 'no' | 'on-its-way' | 'arrived';

type Props = { sending: Sending; disabled: boolean; children: ReactNode };

/** The button that places the order. While the back end works on it, the button is the road of the cart. */
export function OrderButton({ sending, disabled, children }: Props) {
  const road = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const cart = road.current?.querySelector<SVGElement>('[data-cart]');
    if (!road.current || !cart || isCalm()) return;
    const wheel = cart.querySelector('.cart-wheel');
    const end = road.current.clientWidth - CART_PX;
    const from = new DOMMatrix(getComputedStyle(cart).transform).m41;
    const to = sending === 'arrived' ? end : end * WAITING.share;
    const timing: KeyframeAnimationOptions =
      sending === 'arrived'
        ? { duration: ARRIVING_MS, easing: curveOf('roll'), fill: 'forwards' }
        : { duration: WAITING.ms, easing: WAITING.easing, fill: 'forwards' };
    const rolling = [from, to].map((x) => ({ transform: `translateX(${x}px)` }));
    const turning = [from, to].map((x) => ({ transform: `rotate(${turnOver(x, CART_PX)}rad)` }));
    cart.animate(rolling, timing);
    wheel?.animate(turning, timing);
  }, [sending]);

  if (sending === 'no') {
    return (
      <Button type="submit" disabled={disabled}>
        {children}
      </Button>
    );
  }
  return (
    <div role="status" className="on-beetroot min-h-13 rounded-md bg-brand px-3 text-on-brand">
      <span className="road-word">Placing your order</span>
      <span ref={road} aria-hidden="true" className="road">
        <Cart width={CART_PX} data-cart />
      </span>
    </div>
  );
}
