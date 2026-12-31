import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { isInstalled } from '../../scripts/installed.mjs';

describe('npm run demo installs again', () => {
  let folder = '';
  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'buttercup-'));
    mkdirSync(join(folder, 'node_modules'));
  });
  afterEach(() => rmSync(folder, { recursive: true }));

  const next = { 'node_modules/next': { version: '16.0.0' } };
  const forMac = { 'node_modules/fsevents': { version: '2.0.0', optional: true } };
  const write = (file: string, packages: object) =>
    writeFileSync(join(folder, file), JSON.stringify({ packages }));
  const wanted = () => write('package-lock.json', { '': { name: 'shop' }, ...next, ...forMac });

  it('when the first time was stopped halfway', () => {
    wanted();
    expect(isInstalled(folder)).toBe(false);
  });

  it.each([
    ['a package is new', {}],
    ['a version is new', { 'node_modules/next': { version: '15.0.0' } }],
    ['a package is gone', { ...next, 'node_modules/old': { version: '1.0.0' } }],
  ])('when %s after a git pull', (_name, installed) => {
    wanted();
    write('node_modules/.package-lock.json', installed);
    expect(isInstalled(folder)).toBe(false);
  });

  it('but not when everything is there that this computer can use', () => {
    wanted();
    write('node_modules/.package-lock.json', next);
    expect(isInstalled(folder)).toBe(true);
  });
});
