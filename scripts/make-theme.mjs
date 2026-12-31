// Writes src/styles/theme.css: every colour role for light and dark, made from the seeds below.
// Run `npm run theme` after changing a seed. A unit test fails when the file is out of date.
import { readFileSync, writeFileSync } from 'node:fs';
import { argv } from 'node:process';
import { fileURLToPath } from 'node:url';
import { colourAt } from './colour.mjs';

const BEET = '#8a1148';
const ORANGE = '#f57c14';
/** Under the mouse, for the one orange button. Dark words stay readable on it. */
const ORANGE_HOVER = '#e8700b';
const BACKDROP = '#f5f3ef';

const SEEDS = {
  beet: { hue: 0, chroma: 0.16 },
  blush: { hue: 0, chroma: 0.035 },
  leaf: { hue: 145, chroma: 0.12 },
  sage: { hue: 145, chroma: 0.04 },
  orange: { hue: 55, chroma: 0.15 },
  error: { hue: 28, chroma: 0.19 },
  neutral: { hue: 265, chroma: 0.006 },
};

const tone = (seed, value) => colourAt(SEEDS[seed], value);

/** Role: [seed, tone in light, tone in dark]. Tones 50 apart are always readable as text. */
const ROLES = {
  primary: ['beet', 31, 78],
  'on-primary': ['beet', 100, 16],
  'primary-soft': ['blush', 94, 22],
  'on-primary-soft': ['beet', 28, 90],
  leaf: ['leaf', 42, 74],
  'leaf-soft': ['sage', 94, 22],
  'on-leaf-soft': ['leaf', 28, 88],
  'orange-soft': ['orange', 93, 24],
  'on-orange-soft': ['orange', 30, 90],
  error: ['error', 43, 76],
  'on-error': ['error', 100, 14],
  'error-soft': ['error', 94, 22],
  'on-error-soft': ['error', 34, 90],
  surface: ['neutral', 100, 8],
  'surface-low': ['neutral', 97, 13],
  'surface-high': ['neutral', 93, 20],
  'on-surface': ['neutral', 10, 94],
  'on-surface-soft': ['neutral', 40, 74],
  outline: ['neutral', 52, 58],
  'outline-soft': ['neutral', 89, 25],
  inverse: ['neutral', 14, 94],
  'on-inverse': ['neutral', 98, 10],
};

export function themeCss() {
  const role = (name, light, dark) => `  --${name}: light-dark(${light}, ${dark});`;
  return [
    '/* Made by scripts/make-theme.mjs. Do not edit by hand. */',
    ':root {',
    role('brand', BEET, tone('beet', 25)),
    '  --on-brand: #ffffff;',
    // The backdrop of the photographs, so a tile without one looks like its neighbours in both themes.
    `  --tile: ${BACKDROP};`,
    role('on-tile', tone('neutral', 40), tone('neutral', 40)),
    // On that tile, so the same in both themes.
    role('heart', BEET, BEET),
    role('orange', ORANGE, ORANGE),
    role('orange-hover', ORANGE_HOVER, ORANGE_HOVER),
    '  --on-orange: #1a1417;',
    role('field', '#f4f1f2', tone('neutral', 20)),
    ...Object.entries(ROLES).map(([name, [seed, light, dark]]) =>
      role(name, tone(seed, light), tone(seed, dark)),
    ),
    '}',
    '',
  ].join('\n');
}

const THEME_FILE = fileURLToPath(new URL('../src/styles/theme.css', import.meta.url));

export const readTheme = () => readFileSync(THEME_FILE, 'utf8').replaceAll('\r', '');

if (argv[1] === fileURLToPath(import.meta.url)) writeFileSync(THEME_FILE, themeCss());
