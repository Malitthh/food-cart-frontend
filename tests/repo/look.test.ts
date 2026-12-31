import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '@/api/schemas';
import { readCredits } from '@/lib/credits';
import { DISHES, hasPicture, PICTURES, photosFirst, pictureOf } from '@/lib/pictures';
import { flightOver } from '@/ui/bee';
import { bee, letters, trail } from '@/ui/logo-shapes.json';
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

  it('are there for all food and dishes of the demo', () => {
    expect([...demo.products, ...demo.recipes].filter((key) => !hasPicture(key))).toEqual([]);
  });
});

describe('the colours', () => {
  const theme = themeCss();
  const colour = (name: string, isDark: boolean, role = '') => {
    const block = theme.split('\n[data-role=').find((part) => part.startsWith(role && `"${role}"`)) ?? '';
    const value = new RegExp(`--${name}: (.+);`).exec(block)?.[1] ?? '';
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
    ['on-honey-soft', 'honey-soft'],
    ['on-honey-soft', 'surface'],
    ['on-honey', 'honey'],
    ['on-brand', 'brand'],
    ['error', 'surface'],
    ['on-error', 'error'],
    ['on-error-soft', 'error-soft'],
    ['on-moving-soft', 'moving-soft'],
    ['on-inverse', 'inverse'],
    ['on-tile', 'tile'],
  ] as const;
  it.each(PAIRS)('%s can be read on %s in both themes', (text, ground) => {
    for (const isDark of [false, true])
      expect(contrast(colour(text, isDark), colour(ground, isDark))).toBeGreaterThanOrEqual(TEXT);
  });

  it.each(['farmer', 'driver', 'employee', 'admin'])('of a %s can be read in both themes', (role) => {
    for (const isDark of [false, true]) {
      const own = (name: string) => colour(name, isDark, role);
      expect(contrast(own('on-primary'), own('primary'))).toBeGreaterThanOrEqual(TEXT);
      expect(contrast(own('on-primary-soft'), own('primary-soft'))).toBeGreaterThanOrEqual(TEXT);
      for (const ground of ['surface', 'surface-low'])
        expect(contrast(own('primary'), colour(ground, isDark))).toBeGreaterThanOrEqual(TEXT);
    }
  });

  it('of states and charts are the same for every role', () => {
    const names = [...theme.split('\n[data-role=')].slice(1).flatMap((part) => part.match(/--[\w-]+(?=:)/g));
    expect([...new Set(names)]).toEqual(['--primary', '--on-primary', '--primary-soft', '--on-primary-soft']);
    for (const file of [
      'src/ui/tag.tsx',
      'src/features/admin/day-chart.tsx',
      'src/features/admin/share-bars.tsx',
    ])
      expect(read(file), file).not.toMatch(/(?:bg|fill)-primary/);
  });

  it('of a ring stand out from the page in both themes', () => {
    for (const isDark of [false, true])
      for (const part of [1, 2, 3, 4, 5])
        expect(contrast(colour(`chart-${part}`, isDark), colour('surface', isDark))).toBeGreaterThanOrEqual(
          3,
        );
  });
});

describe('large amounts', () => {
  it('have a small dollar sign, because that of the heading font is taller than its digits', () => {
    const large = /(?:font-head|text-title|text-display)[^>]*>\s*[^<]*formatMoney\(/;
    const wrong = filesLike('*.tsx').filter((file) => large.test(read(file)));
    expect(wrong, 'Use <BigMoney>').toEqual([]);
  });
});

describe('the drawings', () => {
  it('the logo files are the logo of the page', () => {
    for (const file of filesLike('public/brand/*.svg'))
      for (const shape of [...Object.values(bee), trail, ...letters.map(({ d }) => d)])
        expect(read(file), file).toContain(`"${shape}"`);
  });

  it('the tab has the same bee, on a hill in place of her leaf', () => {
    const { leaf: _leaf, leafVein: _vein, leafSideVeins: _sideVeins, ...herself } = bee;
    for (const shape of Object.values(herself)) expect(read('src/app/icon.svg')).toContain(`"${shape}"`);
  });

  it('the logo files stand still for people who asked for less movement', () => {
    for (const file of filesLike('public/brand/*.svg'))
      expect(read(file), file).toMatch(/prefers-reduced-motion:reduce\)\{\*\{animation:none/);
  });

  it.each([
    [5, 30],
    [100, 30],
    [101, 30.3],
    [-200, 60],
    [300, 90],
    [2000, 90],
  ])('the bee flies %i pixels at most %i high, and lands where she stands', (distance, height) => {
    const heights = flightOver(distance).map(({ transform }) => Number.parseFloat(`${transform}`.slice(11)));
    expect(Math.min(...heights)).toBeCloseTo(-height);
    expect([heights.at(0), heights.at(-1)].map(Math.abs as (value?: number) => number)).toEqual([0, 0]);
  });

  it('every icon is in the sprite', () => {
    const sprite = read('public/icons.svg');
    const names = [...read('src/ui/icon.tsx').matchAll(/^ {2}\| '([\w-]+)'/gm)].map(([, name]) => name);
    expect(names.length).toBeGreaterThan(40);
    for (const name of [...names, ...CATEGORIES]) expect(sprite).toContain(`id="${name}"`);
  });
});
