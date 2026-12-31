import { PHOTO } from './limits';

const MEGABYTE = 1024 * 1024;
export const MAX_BYTES = PHOTO.megabytes * MEGABYTE;
export const PHOTO_HINT = `JPEG, PNG or WebP, up to ${PHOTO.megabytes} MB each.`;
const LEAST = `${PHOTO.leastSide} × ${PHOTO.leastSide}`;
export const PRODUCT_PHOTO_HINT = `JPEG, PNG or WebP, up to ${PHOTO.megabytes} MB, at least ${LEAST}.`;

const NO_PHOTO = 'This is not a photo we can show. Use JPEG, PNG or WebP.';
/** Rounded up, or a photo a little too large would "have 8.0 MB". */
const tooLarge = (size: number) =>
  `This photo has ${(Math.ceil((size / MEGABYTE) * 10) / 10).toFixed(1)} MB. Use one of at most ${PHOTO.megabytes} MB.`;
const HEIC = /\.hei[cf]$/i;

/** Why this file cannot be a photo here, or null. The back end looks inside the file too, not only at its name. */
export function photoProblem({ name, type, size }: Pick<File, 'name' | 'type' | 'size'>): string | null {
  if (/^image\/hei[cf]/.test(type) || HEIC.test(name))
    return 'This is a HEIC photo, which most browsers cannot show. Save or send it as JPEG, then add it here.';
  if (!PHOTO.types.includes(type)) return NO_PHOTO;
  if (size === 0) return 'This file is empty.';
  return size > MAX_BYTES ? tooLarge(size) : null;
}

/** The same check at our own door, before a byte of the photo is read. Next.js would cut a large one silently. */
export function uploadProblem(headers: Pick<Headers, 'get'>): string | null {
  if (!PHOTO.types.includes(headers.get('content-type') ?? '')) return NO_PHOTO;
  const size = Number(headers.get('content-length') ?? Number.NaN);
  if (!(size > 0)) return 'This photo does not say how large it is. Try another one.';
  return size > MAX_BYTES ? tooLarge(size) : null;
}
