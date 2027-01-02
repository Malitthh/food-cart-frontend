// Writes src/styles/theme.css: every colour role for light and dark, made from the seeds below.
// Run `npm run theme` after changing a seed. A unit test fails when the file is out of date.
import { readFileSync, writeFileSync } from 'node:fs';
import { argv } from 'node:process';
import { fileURLToPath } from 'node:url';
import { colourAt } from './colour.mjs';

const SKY = '#0b6fae';
const HONEY = '#ffc527';
/** Under the mouse, for the one honey button. Dark words stay readable on it. */
const HONEY_HOVER = '#f7b50c';
/** Honey as a sign on white, such as a star. The bright one would hardly show there. */
const HONEY_SIGN = '#d98a00';
const RASPBERRY = '#c4264f';
const BACKDROP = '#f5f3ef';

const SEEDS = {
  sky: { hue: 242, chroma: 0.13 },
  haze: { hue: 242, chroma: 0.04 },
  leaf: { hue: 132, chroma: 0.13 },
  sage: { hue: 128, chroma: 0.055 },
  honey: { hue: 75, chroma: 0.13 },
  cream: { hue: 88, chroma: 0.07 },
  error: { hue: 28, chroma: 0.19 },
  neutral: { hue: 265, chroma: 0.006 },
};

const tone = (seed, value) => colourAt(SEEDS[seed], value);

/**
 * At work everybody has a colour of their own, so one look tells whose screen this is. The shop stays sky blue.
 * [pastel in dark, text on it, strong in light, soft in light, hue of the soft one in dark]
 */
const WORK_ROLES = {
  farmer: ['#a9d8b0', '#0f3a1c', '#1f6b36', '#ddf1e0', 145],
  driver: ['#f6bd96', '#4a1f04', '#94470f', '#fde8da', 50],
  store: ['#c9bbf2', '#2a1a5e', '#5b3fa8', '#e9e3fb', 295],
  admin: ['#8fd6cf', '#06332f', '#0f6864', '#d5f0ed', 190],
};

/** Parts of a ring, in this order. Neighbours stay apart for colour-blind eyes too. Same for everybody. */
const CHART = [
  ['#1f7fc4', '#3a8fd6'],
  ['#d07c00', '#c98a10'],
  ['#7a56c2', '#9a78e0'],
  ['#5f9a1e', '#6fa32a'],
  ['#c8387a', '#d64f8c'],
  ['#8f4a00', '#b06a20'],
];

/** Role: [seed, tone in light, tone in dark]. Tones 50 apart are always readable as text. */
const ROLES = {
  primary: ['sky', 40, 78],
  'on-primary': ['sky', 100, 16],
  'primary-soft': ['haze', 94, 22],
  'on-primary-soft': ['sky', 28, 90],
  // A state looks the same for everybody, so it does not follow the colour of a role.
  'moving-soft': ['haze', 94, 22],
  'on-moving-soft': ['sky', 28, 88],
  leaf: ['leaf', 42, 74],
  'leaf-soft': ['sage', 94, 22],
  'on-leaf-soft': ['leaf', 28, 88],
  'honey-soft': ['cream', 93, 24],
  'on-honey-soft': ['honey', 30, 90],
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

const role = (name, light, dark) => `  --${name}: light-dark(${light}, ${dark});`;

const workRole = ([name, [pastel, onPastel, strong, soft, hue]]) => [
  `[data-role="${name}"] {`,
  role('primary', strong, pastel),
  role('on-primary', '#ffffff', onPastel),
  role('primary-soft', soft, colourAt({ hue, chroma: 0.04 }, 22)),
  role('on-primary-soft', onPastel, pastel),
  '}',
];

export function themeCss() {
  return [
    '/* Made by scripts/make-theme.mjs. Do not edit by hand. */',
    ':root {',
    role('brand', SKY, tone('sky', 26)),
    '  --on-brand: #ffffff;',
    // The backdrop of the photographs, so a tile without one looks like its neighbours in both themes.
    `  --tile: ${BACKDROP};`,
    role('on-tile', tone('neutral', 40), tone('neutral', 40)),
    // On that tile, so the same in both themes.
    role('heart', RASPBERRY, RASPBERRY),
    role('honey', HONEY, HONEY),
    role('honey-hover', HONEY_HOVER, HONEY_HOVER),
    role('honey-sign', HONEY_SIGN, HONEY),
    '  --on-honey: #2b1b17;',
    role('field', '#eff4f7', tone('neutral', 20)),
    ...CHART.map(([light, dark], index) => role(`chart-${index + 1}`, light, dark)),
    ...Object.entries(ROLES).map(([name, [seed, light, dark]]) =>
      role(name, tone(seed, light), tone(seed, dark)),
    ),
    '}',
    ...Object.entries(WORK_ROLES).flatMap(workRole),
    '',
  ].join('\n');
}

const THEME_FILE = fileURLToPath(new URL('../src/styles/theme.css', import.meta.url));

export const readTheme = () => readFileSync(THEME_FILE, 'utf8').replaceAll('\r', '');

if (argv[1] === fileURLToPath(import.meta.url)) writeFileSync(THEME_FILE, themeCss());
