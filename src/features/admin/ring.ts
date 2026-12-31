import { type Part, sumOf } from '@/lib/shares';

export const SIZE = 200;
export const WIDTH = 28;
/** The line of a circle is drawn on both sides of its radius. */
export const RADIUS = (SIZE - WIDTH) / 2;
const AROUND = 2 * Math.PI * RADIUS;
const GAP = 2;
const THINNEST = 1.5;

/** Each part as a dash on a circle, from 12 o'clock on. A tiny part still gets a line that one can see. */
export function arcsOf(parts: Part[]) {
  const total = sumOf(parts);
  const shown = parts.map(({ cents }, index) => ({ cents, index })).filter(({ cents }) => cents > 0);
  if (shown.length === 1) return shown.map(({ index }) => ({ index, dash: `${AROUND} 0`, offset: 0 }));
  const free = AROUND - shown.length * GAP;
  const wanted = shown.map(({ cents }) => Math.max(THINNEST, (cents / total) * free));
  // What the tiny parts got too much, all give back together.
  const scale = free / wanted.reduce((sum, length) => sum + length, 0);
  let start = GAP / 2;
  return shown.map(({ index }, place) => {
    const length = (wanted[place] ?? 0) * scale;
    const arc = { index, dash: `${length} ${AROUND - length}`, offset: -start };
    start += length + GAP;
    return arc;
  });
}
