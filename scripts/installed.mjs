import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const packagesOf = (file) => JSON.parse(readFileSync(file, 'utf8')).packages;

/**
 * True when a folder has the packages that its package-lock.json names. npm writes its own list last, so an
 * install that somebody stopped has none, and after a `git pull` with new packages the lists differ.
 */
export function isInstalled(folder) {
  const own = join(folder, 'node_modules/.package-lock.json');
  if (!existsSync(own)) return false;
  const installed = packagesOf(own);
  const wanted = Object.entries(packagesOf(join(folder, 'package-lock.json'))).filter(
    ([path]) => path !== '',
  );
  // npm leaves out optional packages that are for another kind of computer.
  const isRight = ([path, { version, optional }]) =>
    installed[path] ? installed[path].version === version : Boolean(optional);
  const names = new Set(wanted.map(([path]) => path));
  return wanted.every(isRight) && Object.keys(installed).every((path) => names.has(path));
}
