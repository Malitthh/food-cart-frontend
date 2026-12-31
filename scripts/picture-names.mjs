import { existsSync, readdirSync } from 'node:fs';

const FOLDER = new URL('../public/pictures/', import.meta.url);
const namesIn = (folder) =>
  existsSync(folder)
    ? readdirSync(folder)
        .filter((file) => file.endsWith('.webp'))
        .map((file) => file.slice(0, -'.webp'.length))
        .sort()
    : [];

/** Nobody keeps a list of photos: a file that is in the folder is in the shop, after the next build. */
export const pictureNames = {
  PICTURES: namesIn(FOLDER).join(),
  DISHES: namesIn(new URL('dishes/', FOLDER)).join(),
};
