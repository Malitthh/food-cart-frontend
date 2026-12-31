import type { Photo } from '@/api/schemas';

/** What a photo shows: its caption, or at least whose it is. */
export const altOf = ({ caption }: Pick<Photo, 'caption'>, farm: string) => caption || `Photo of ${farm}`;
