import type { Crop } from '@/lib/crop';

/** Large enough for every screen, and quick to send. The back end makes its own size from it. */
const MOST_SIDE = 1600;

/** Cuts the square out, here in the browser. The result is a JPEG without place, camera or date. */
export function cutSquare(photo: CanvasImageSource, { x, y, side }: Crop): Promise<Blob> {
  const canvas = document.createElement('canvas');
  const size = Math.min(side, MOST_SIDE);
  canvas.width = size;
  canvas.height = size;
  const pen = canvas.getContext('2d');
  return new Promise((done, fail) => {
    const refuse = () => fail(new Error('This browser cannot cut the photo'));
    if (!pen) return refuse();
    // A picture with a see-through background would get a black one.
    pen.fillStyle = '#fff';
    pen.fillRect(0, 0, size, size);
    pen.drawImage(photo, x, y, side, side, 0, 0, size, size);
    canvas.toBlob((blob) => (blob ? done(blob) : refuse()), 'image/jpeg', 0.92);
  });
}
