import { useSyncExternalStore } from 'react';
import { isCalm, play } from '@/ui/motion';

const COPY_PX = 88;

// While a product is in the air, the button still shows the number from before.
let inAir = 0;
let countAtStart: number | null = null;
const listeners = new Set<() => void>();
const announce = () => {
  for (const listener of listeners) listener();
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The number to show: the old one until the product has landed. */
export const useLandedCount = (count: number) =>
  useSyncExternalStore(
    subscribe,
    () => countAtStart,
    () => null,
  ) ?? count;

/** A phone and a wide screen have their own basket button. Only one of them is on the screen. */
const onScreen = (selector: string) =>
  [...document.querySelectorAll(selector)].find((element) => element.getClientRects().length > 0);

const middleOf = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
};

function copyOf(photo: HTMLImageElement) {
  const copy = document.createElement('img');
  copy.src = photo.currentSrc;
  copy.alt = '';
  copy.className = 'pointer-events-none fixed z-60 rounded-lg bg-tile object-contain shadow-floating';
  const { x, y } = middleOf(photo);
  Object.assign(copy.style, {
    width: `${COPY_PX}px`,
    height: `${COPY_PX}px`,
    left: `${x - COPY_PX / 2}px`,
    top: `${y - COPY_PX / 2}px`,
  });
  return copy;
}

/** Shows where the product went. The basket itself has changed already, so nobody waits for this. */
export async function flyToBasket(from: Element, count: number) {
  const photo = from.closest('[data-product]')?.querySelector('img');
  const goal = onScreen('[data-basket]');
  if (isCalm() || !photo || !goal) return;

  inAir += 1;
  countAtStart ??= count;
  announce();
  const copy = copyOf(photo);
  document.body.append(copy);
  const [start, end] = [middleOf(photo), middleOf(goal)];
  const landed = { translate: `${end.x - start.x}px ${end.y - start.y}px`, scale: 0.3, opacity: 0.6 };
  await play(copy, [{ translate: '0 0', scale: 1 }, landed], 'move', 'throw');
  copy.remove();

  inAir -= 1;
  if (inAir === 0) countAtStart = null;
  announce();
  play(goal, [{ scale: 1 }, { scale: 1.1 }, { scale: 1 }], 'small');
  play(onScreen('[data-wheel]'), [{ rotate: '0deg' }, { rotate: '90deg' }], 'move');
}
