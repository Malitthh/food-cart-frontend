import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

export const read = (file: string) => readFileSync(file, 'utf8').replaceAll('\r', '');

/** What belongs to the repo, new files too, but nothing that git ignores. */
export function filesLike(...patterns: string[]): string[] {
  const args = ['ls-files', '--cached', '--others', '--exclude-standard', ...patterns];
  const names = execFileSync('git', args, { encoding: 'utf8' }).split('\n').filter(Boolean);
  return names.filter((name) => existsSync(name));
}
