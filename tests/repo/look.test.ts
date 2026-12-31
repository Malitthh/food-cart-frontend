import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '@/api/schemas';
import { readCredits } from '@/lib/credits';
import { DISHES, hasPicture, PICTURES, photosFirst, pictureOf } from '@/lib/pictures';
import shapes from '@/ui/cart-shapes.json';
import { contrast } from '../../scripts/colour.mjs';
import { readTheme, themeCss } from '../../scripts/make-theme.mjs';
import demo from './demo-pictures.json';
import { filesLike, read } from './files';

describe('the photographs', () => {
  const credits = readCredits(read('public/pictures/CREDITS.md'));
  const all = [...PICTURES, ...DISHES];
  const bytes = (key: string) => readFileSync(`public${pictureOf(key)}`);

  /** Width and height from the header of a WebP file, lossy or extended. */
  function sizeOf(file: Buffer): [number, number] {
    const kind = file.toString('ascii', 12, 16);
    if (kind === 'VP8X') return [file.readUIntLE(24, 3) + 1, file.readUIntLE(27, 3) + 1];
    if (kind === 'VP8 ') return [file.readUInt16LE(26) & 0x3fff, file.readUInt16LE(28) & 0x3fff];
    throw new Error(`Save the picture as a lossy WebP, not as ${kind}`);
  }

  it('have a file, the right shape and a credit', () => {
    const files = credits.map(({ file }) => file);
    for (const key of all) {
      const [width, height] = sizeOf(bytes(key));
      const ratio = DISHES.includes(key) ? 4 / 3 : 1;
      expect(width / height, key).toBeCloseTo(ratio, 1);
      expect(files, key).toContain(pictureOf(key).slice('/pictures/'.length));
    }
  });

  it('name the original, the person and the licence on the page of credits', () => {
    for (const { file, original, by, licence, changes } of credits) {
      for (const { href } of [original, licence]) expect(href, file).toMatch(/^https:\/\/\S+$/);
      expect([original.text, by, licence.text, changes], file).not.toContain('');
    }
  });

  it('have no file that nobody uses', () => {
    const used = new Set([...demo.products, ...demo.recipes]);
    expect(all.filter((key) => !used.has(key))).toEqual([]);
  });

  it('come first on the first page, and nothing else changes its place', () => {
    const foods = ['nothing', 'pear', 'nobody', 'apple'].map((image) => ({ image }));
    expect(photosFirst(foods).map(({ image }) => image)).toEqual(['pear', 'apple', 'nothing', 'nobody']);
  });

  it('are different for every food', () => {
    const prints = all.map((key) => createHash('sha256').update(bytes(key)).digest('hex'));
    expect(new Set(prints).size).toBe(all.length);
  });

  it('are there for all food and dishes of the demo, apart from those we know about', () => {
    const missing = [...demo.products, ...demo.recipes].filter((key) => !hasPicture(key));
    expect(missing.filter((key) => !demo.withoutPicture.includes(key))).toEqual([]);
  });
});

describe('the colours', () => {
  const theme = themeCss();
  const colour = (name: string, isDark: boolean) => {
    const value = new RegExp(`--${name}: (.+);`).exec(theme)?.[1] ?? '';
    return (value.match(/#[0-9a-f]{6}/g) ?? []).at(isDark ? -1 : 0) ?? '';
  };

  it('in theme.css are those of scripts/make-theme.mjs', () => expect(readTheme()).toBe(theme));

  const TEXT = 4.5;
  const PAIRS = [
    ['on-surface', 'surface'],
    ['on-surface', 'surface-high'],
    ['on-surface-soft', 'surface'],
    ['on-surface-soft', 'surface-low'],
    ['primary', 'surface'],
    ['on-primary', 'primary'],
    ['on-primary-soft', 'primary-soft'],
    ['leaf', 'surface'],
    ['on-leaf-soft', 'leaf-soft'],
    ['on-orange-soft', 'orange-soft'],
    ['on-orange-soft', 'surface'],
    ['on-orange', 'orange'],
    ['on-brand', 'brand'],
    ['error', 'surface'],
    ['on-error', 'error'],
    ['on-error-soft', 'error-soft'],
    ['on-inverse', 'inverse'],
    ['on-tile', 'tile'],
  ] as const;
  it.each(PAIRS)('%s can be read on %s in both themes', (text, ground) => {
    for (const isDark of [false, true])
      expect(contrast(colour(text, isDark), colour(ground, isDark))).toBeGreaterThanOrEqual(TEXT);
  });
});

describe('the drawings', () => {
  it('the logo files are the logo of the page', () => {
    for (const file of filesLike('public/brand/*.svg'))
      for (const shape of [shapes.tray, ...shapes.slices]) expect(read(file), file).toContain(shape);
  });

  it('the tab has the same cart, with a simpler wheel that can still be seen at 16 pixels', () => {
    expect(read('src/app/icon.svg')).toContain(shapes.tray);
  });

  it('every icon is in the sprite', () => {
    const sprite = read('public/icons.svg');
    const names = [...read('src/ui/icon.tsx').matchAll(/^ {2}\| '([\w-]+)'/gm)].map(([, name]) => name);
    expect(names.length).toBeGreaterThan(40);
    for (const name of [...names, ...CATEGORIES]) expect(sprite).toContain(`id="${name}"`);
  });
});
