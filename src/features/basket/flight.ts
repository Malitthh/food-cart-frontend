import { useSyncExternalStore } from 'react';
import { curveOf, isCalm, play, timeOf } from '@/ui/motion';

const HOP_PX = 46;
const LANDED_PX = 26;
const TURN = '20deg';
/** The handle is on the left, so the middle of the tray is not the middle of the drawing. */
const MIDDLE_OF_TRAY = 0.58;

// The food that is still in the air. The basket has it already, the number on the button comes with the landing.
let inAir = 0;
const listeners = new Set<() => void>();
const changeInAir = (by: number) => {
  inAir += by;
  for (const listener of listeners) listener();
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The number to show: the food that has landed. */
export const useLandedCount = (count: number) =>
  Math.max(
    0,
    count -
      useSyncExternalStore(
        subscribe,
        () => inAir,
        () => 0,
      ),
  );

/** A phone and a wide screen have their own basket. Only one of them is on the screen. */
const onScreen = (selector: string) =>
  [...document.querySelectorAll(selector)].find((element) => element.getClientRects().length > 0);

function makePiece(photo: HTMLImageElement) {
  const box = photo.getBoundingClientRect();
  // The picture is square and stands in the middle of its box, as large as fits.
  const size = Math.min(box.width, box.height);
  const [across, food] = [document.createElement('div'), new Image()];
  food.src = photo.currentSrc;
  food.alt = '';
  food.className = 'block size-full';
  Object.assign(across.style, {
    position: 'absolute',
    width: `${size}px`,
    height: `${size}px`,
    left: `${box.left + (box.width - size) / 2}px`,
    top: `${box.top + (box.height - size) / 2}px`,
  });
  across.append(food);
  return { across, food, size, x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

/**
 * The way of a throw that starts at height 0 and ends inside a cart. The time to rise and the time to fall grow
 * with the square root of the height, as they do for a real one. `rim` is the upper edge of the cart.
 */
export function planThrow(rim: number, highest: number) {
  const end = rim + LANDED_PX / 2;
  const atRim = rim - LANDED_PX / 2;
  const top = Math.max(Math.min(0, atRim) - HOP_PX, highest);
  const [rise, fall] = [Math.sqrt(Math.max(1, -top)), Math.sqrt(end - top)];
  const fellTo = Math.sqrt(Math.max(0, atRim - top)) / fall;
  const turning = rise / (rise + fall);
  /** When the food touches the rim, it must be exactly over the cart. */
  return { top, end, turning, touching: turning + (1 - turning) * fellTo };
}

/** Everything but the place behind the front of the cart. What goes in there is out of sight. */
function hideInside({ left, right, top }: DOMRect) {
  const corners = [
    [left, top],
    [right, top],
    [right, top + 2 * LANDED_PX],
    [left, top + 2 * LANDED_PX],
    [left, top],
  ];
  const hole = corners.map(([x, y]) => `${x}px ${y}px`).join(', ');
  return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${hole})`;
}

/** The weight of the food: the cart goes down, comes back a little too far, and stands. */
function takeWeight(cart: Element) {
  const frames = [0, 3, -1.5, 0].map((y) => ({ transform: `translateY(${y}px)` }));
  play(cart, frames, 'move');
  play(cart.querySelector('[data-wheel]'), [{}, { transform: 'rotate(90deg)' }], 'move');
}

/**
 * Throws the food of a tile into the basket. The basket itself has changed already, so nobody waits for this.
 * Sideways the speed is even, up and down it follows gravity, so there are two elements, one in the other.
 */
export async function flyToBasket(from: Element) {
  const photo = from.closest('[data-product]')?.querySelector('img');
  const cart = onScreen('[data-basket] [data-cart]');
  const tray = cart?.querySelector('path')?.getBoundingClientRect();
  if (isCalm() || !photo || !cart || !tray) return;

  const { across, food, size, x, y } = makePiece(photo);
  const way = tray.left + tray.width * MIDDLE_OF_TRAY - x;
  const { top, end, turning, touching } = planThrow(tray.top - y, LANDED_PX / 2 - y);
  const sky = document.createElement('div');
  sky.className = 'pointer-events-none fixed inset-0 z-60';
  sky.append(across);
  document.body.append(sky);
  changeInAir(1);

  const duration = timeOf('throw');
  const landed = { scale: LANDED_PX / size, rotate: way < 0 ? `-${TURN}` : TURN };
  const over = { translate: `${way}px 0` };
  const inside = { clipPath: hideInside(tray) };
  sky.animate(
    [{ clipPath: 'none' }, { clipPath: 'none', offset: turning }, { ...inside, offset: turning }, inside],
    duration,
  );
  across.animate([{ translate: '0 0' }, { ...over, offset: touching }, over], duration);
  food.animate(
    [{ scale: 1, rotate: '0deg', easing: 'ease-in-out' }, { ...landed, offset: touching }, landed],
    duration,
  );
  const fall = food.animate(
    [
      { translate: '0 0', easing: curveOf('up') },
      { translate: `0 ${top}px`, offset: turning, easing: curveOf('down') },
      { translate: `0 ${end}px` },
    ],
    duration,
  );
  await fall.finished.catch(() => undefined);

  sky.remove();
  changeInAir(-1);
  takeWeight(cart);
}
