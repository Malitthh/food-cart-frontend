/**
 * Every number that a form checks, a hint names or a field is cut at. They are the limits of the back end, so
 * most mistakes are caught before anything is sent. A test compares them with its docs/openapi.yaml.
 */
export type Range = { min: number; max: number };

export const LENGTHS = {
  name: { min: 3, max: 60 },
  email: { min: 0, max: 254 },
  password: { min: 1, max: 200 },
  newPassword: { min: 12, max: 128 },
  street: { min: 3, max: 100 },
  streetMore: { min: 0, max: 100 },
  reference: { min: 0, max: 40 },
  story: { min: 20, max: 800 },
  description: { min: 10, max: 500 },
  unit: { min: 1, max: 20 },
  review: { min: 0, max: 500 },
  reason: { min: 3, max: 200 },
  headline: { min: 0, max: 80 },
  caption: { min: 0, max: 120 },
  menu: { min: 1, max: 40 },
  plate: { min: 4, max: 12 },
  make: { min: 2, max: 40 },
  model: { min: 1, max: 40 },
  abn: { min: 0, max: 20 },
} as const satisfies Record<string, Range>;

export const NUMBERS = {
  /** Packs of one product in one truck, from a farm or from another warehouse. */
  delivery: { min: 1, max: 2_000 },
  counted: { min: 0, max: 100_000 },
  correction: { min: -2_000, max: 2_000 },
  lowStock: { min: 0, max: 2_000 },
  bulkFrom: { min: 5, max: 500 },
  pack: { min: 1, max: 50_000 },
  farmCents: { min: 50, max: 1_000_00 },
  stars: { min: 1, max: 5 },
} as const satisfies Record<string, Range>;

/** A farm can tell us today what it brings, and up to this many days ahead. */
export const DAYS_AHEAD = 60;
/** The longest report that an admin can ask for. */
export const REPORT_DAYS = 366;

/** What the back end takes as a photo, in the words of a browser and of a person. */
export const PHOTO = {
  types: ['image/jpeg', 'image/png', 'image/webp'],
  megabytes: 8,
  onePage: 12,
  leastSide: 600,
};
export const FAVOURITES = 4;

export const shown = (value: number) => value.toLocaleString('en-AU');
const dollars = (cents: number) => `$${(cents / 100).toLocaleString('en-AU', { minimumFractionDigits: 2 })}`;

/** "3 to 60", or "at most 60" when nothing is fine too. */
const between = ({ min, max }: Range) =>
  min === 0 ? `at most ${shown(max)}` : `${shown(min)} to ${shown(max)}`;

/** The words are those of the back end, so a mistake reads the same whoever finds it. */
export const lengthError = (range: Range) => `Use ${between(range)} characters`;
export const numberError = ({ min, max }: Range) =>
  `Enter a whole number from ${shown(min)} to ${shown(max)}`;
export const moneyError = ({ min, max }: Range) => `Enter an amount from ${dollars(min)} to ${dollars(max)}`;

/** The same as a hint under a field, before anybody has made a mistake. */
export const lengthHint = ({ min, max }: Range) =>
  min === 0 ? `Up to ${shown(max)} characters.` : `${shown(min)} to ${shown(max)} characters.`;
export const numberHint = ({ min, max }: Range) => `Whole numbers from ${shown(min)} to ${shown(max)}.`;
export const moneyHint = ({ min, max }: Range) => `From ${dollars(min)} to ${dollars(max)}.`;

/**
 * One digit more than the largest number has. Cut any earlier, 12000 would turn into a valid 1200 without a
 * word; like this it stays too large, and the message explains it.
 */
export const digitsFor = ({ max }: Range) => String(max).length + 1;
