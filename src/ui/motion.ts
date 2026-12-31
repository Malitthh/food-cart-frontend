type Time = 'tap' | 'small' | 'move' | 'throw' | 'cart';
type Curve = 'out' | 'up' | 'down' | 'roll';

const readStyle = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Somebody asked for less movement, or the browser cannot do it. Everything then changes at once. */
export const isCalm = () =>
  typeof Element.prototype.animate !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The style sheet is the one place for durations. A minifier may have turned "300ms" into ".3s". */
export function timeOf(time: Time): number {
  const text = readStyle(`--time-${time}`);
  return Number.parseFloat(text) * (text.endsWith('ms') ? 1 : 1000);
}

export const curveOf = (curve: Curve) => readStyle(`--curve-${curve}`);

/** Moves an element once. It never waits and never blocks: the page has already changed underneath. */
export function play(
  element: Element | null | undefined,
  frames: Keyframe[],
  time: Time,
  curve: Curve = 'out',
): Promise<unknown> {
  if (!element || isCalm()) return Promise.resolve();
  const animation = element.animate(frames, {
    duration: timeOf(time),
    easing: curveOf(curve),
  });
  return animation.finished.catch(() => undefined);
}
