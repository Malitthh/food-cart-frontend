import { PHOTO } from './limits';

/** A photo, or the square cut out of it, in the pixels of the photo. */
export type Size = { width: number; height: number };
export type Crop = { x: number; y: number; side: number };

const within = (value: number, most: number) => Math.round(Math.min(Math.max(value, 0), most));
const shorter = ({ width, height }: Size) => Math.min(width, height);

/** Every tile in the shop is square and large, so a small photo would look washed out. */
export function cropProblem(size: Size): string | null {
  if (shorter(size) >= PHOTO.leastSide) return null;
  return `This photo is ${size.width} × ${size.height}. Use one with at least ${PHOTO.leastSide} × ${PHOTO.leastSide}.`;
}

/** Never out of the photo. */
export const movedTo = ({ side }: Crop, { width, height }: Size, x: number, y: number): Crop => ({
  side,
  x: within(x, width - side),
  y: within(y, height - side),
});

/** The largest square, from the middle. */
export function firstCrop(size: Size): Crop {
  const side = shorter(size);
  return movedTo({ x: 0, y: 0, side }, size, (size.width - side) / 2, (size.height - side) / 2);
}

/** 1 shows as much as fits, and the most is where the square still has enough pixels. */
export const mostZoom = (size: Size) => shorter(size) / PHOTO.leastSide;
export const zoomOf = ({ side }: Crop, size: Size) => shorter(size) / side;

/** The middle of the square stays where it is, as long as the photo goes on there. */
export function zoomed(crop: Crop, size: Size, zoom: number): Crop {
  const side = Math.max(Math.round(shorter(size) / Math.max(zoom, 1)), PHOTO.leastSide);
  const shift = (crop.side - side) / 2;
  return movedTo({ ...crop, side }, size, crop.x + shift, crop.y + shift);
}
