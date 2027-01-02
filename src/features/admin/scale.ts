const STEPS = [1, 2, 2.5, 5, 10];

/** Round numbers for the lines behind a chart, from 0 up to the highest value or just above it. */
export function ticksFor(highest: number, wanted = 4): number[] {
  if (highest <= 0) return [0];
  const rough = highest / wanted;
  const size = 10 ** Math.floor(Math.log10(rough));
  const step = size * (STEPS.find((factor) => factor * size >= rough) ?? 10);
  const count = Math.ceil(highest / step);
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}

/** The same lines, and as many below 0 as the lowest value needs. Days with many free deliveries can cost us. */
export function ticksAround(lowest: number, highest: number): number[] {
  const above = ticksFor(Math.max(highest, -lowest));
  const step = above[1] ?? 0;
  if (lowest >= 0 || step === 0) return ticksFor(highest);
  const below = Math.ceil(-lowest / step);
  const needed = above.filter((tick) => tick - step < highest);
  return [...Array.from({ length: below }, (_, index) => (index - below) * step), ...needed];
}

/** Which days get a label: evenly spaced, so they never run into each other. */
export const labelEvery = (days: number, wanted = 7) => Math.max(1, Math.ceil(days / wanted));
