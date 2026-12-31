import { describe, expect, it } from 'vitest';
import { cropProblem, firstCrop, mostZoom, movedTo, zoomed, zoomOf } from '@/lib/crop';

const WIDE = { width: 4000, height: 3000 };
const TALL = { width: 900, height: 1601 };
const SMALLEST = { width: 600, height: 600 };

describe('R10 the square of a product photo', () => {
  it.each([
    [600, 600, null],
    [599, 4000, 'This photo is 599 × 4000. Use one with at least 600 × 600.'],
    [4000, 599, 'This photo is 4000 × 599. Use one with at least 600 × 600.'],
  ])('%i × %i: %s', (width, height, message) => expect(cropProblem({ width, height })).toBe(message));

  it.each([
    ['a wide one', WIDE, { x: 500, y: 0, side: 3000 }],
    ['a tall one with an odd rest', TALL, { x: 0, y: 351, side: 900 }],
    ['one that is square already', SMALLEST, { x: 0, y: 0, side: 600 }],
  ])('starts in the middle of %s', (_name, size, crop) => expect(firstCrop(size)).toEqual(crop));

  it.each([
    ['too far to the left and up', -50, -1, { x: 0, y: 0 }],
    ['to the last pixel', 1000, 0, { x: 1000, y: 0 }],
    ['one pixel too far', 1001, 1, { x: 1000, y: 0 }],
  ])('stays in the photo when it is moved %s', (_name, x, y, place) =>
    expect(movedTo(firstCrop(WIDE), WIDE, x, y)).toEqual({ ...place, side: 3000 }),
  );

  it('goes closer around the same middle, and never below 600 pixels', () => {
    expect(mostZoom(WIDE)).toBe(5);
    expect(zoomed(firstCrop(WIDE), WIDE, 2)).toEqual({ x: 1250, y: 750, side: 1500 });
    expect(zoomed(firstCrop(WIDE), WIDE, 5)).toEqual({ x: 1700, y: 1200, side: 600 });
    expect(zoomed(firstCrop(WIDE), WIDE, 6).side).toBe(600);
    expect(zoomed(firstCrop(WIDE), WIDE, 0.5)).toEqual(firstCrop(WIDE));
    expect(zoomed(firstCrop(SMALLEST), SMALLEST, 3)).toEqual(firstCrop(SMALLEST));
  });

  it('is pushed back into the photo when it grows again in a corner', () => {
    const corner = movedTo({ x: 0, y: 0, side: 600 }, WIDE, 4000, 3000);
    expect(corner).toEqual({ x: 3400, y: 2400, side: 600 });
    expect(zoomed(corner, WIDE, 1)).toEqual({ x: 1000, y: 0, side: 3000 });
    expect(zoomOf(corner, WIDE)).toBe(5);
  });
});
