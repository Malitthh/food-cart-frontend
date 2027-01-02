import { z } from 'zod';
import { CATEGORIES, deliveryTime, ROLES } from '@/api/schemas';
import { readWay } from '@/lib/ways';
import { plainDay } from './dates';
import { DAYS_AHEAD, LENGTHS, lengthError, moneyError, NUMBERS, numberError, type Range } from './limits';
import { parseMoney } from './money';

// Most mistakes are caught here, before anything is sent, with the numbers and the words of the back end.

const PHONE = /^\+?\d(?:[ -]?\d){8,14}$/;
const PHONE_HELP = 'Enter a phone number with 9 to 15 digits';
export const PHONE_HINT = '9 to 15 digits, such as 0491 570 006.';

const trimmed = (range: Range) =>
  z.string().trim().min(range.min, lengthError(range)).max(range.max, lengthError(range));

// A pasted text can carry signs that nobody sees, and a second line would break a list or a label.
const HIDDEN = /[\p{Cc}\u2028\u2029]/u;
const HIDDEN_IN_LONG = /[^\P{Cc}\n\t]/u;
export const text = (range: Range) =>
  trimmed(range).refine((value) => !HIDDEN.test(value), 'Write this in one line, without hidden signs');
/** May have paragraphs. A form can send a line break as two signs, and people count it as one. */
export const longText = (range: Range) =>
  z
    .string()
    .transform((value) => value.replaceAll('\r\n', '\n'))
    .pipe(trimmed(range))
    .refine((value) => !HIDDEN_IN_LONG.test(value), 'Remove the hidden signs from this text');

export const name = text(LENGTHS.name);
const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(LENGTHS.email.max, lengthError(LENGTHS.email))
  .pipe(z.email('Enter an email address, like name@example.com'));
export const phone = z.string().trim().regex(PHONE, PHONE_HELP);

const FEWEST_DIFFERENT_SIGNS = 6;
/** For a password that somebody else will use. */
export const FIRST_PASSWORD_HINT = `${LENGTHS.newPassword.min} characters or more. They can change it.`;
export const PASSWORD_HINT = `${LENGTHS.newPassword.min} characters or more. Three or four words are easy to remember.`;
const NEW_PASSWORD_HELP = `${lengthError(LENGTHS.newPassword)}, such as three or four words`;
/** The back end also refuses names and common guesses, and says so at the same field. */
const newPassword = z
  .string()
  .min(LENGTHS.newPassword.min, NEW_PASSWORD_HELP)
  .max(LENGTHS.newPassword.max, NEW_PASSWORD_HELP)
  .refine(
    (value) => new Set(value.toLowerCase()).size >= FEWEST_DIFFERENT_SIGNS,
    'Use more different letters',
  );
/** One that somebody already has. It may be older than the rules for new ones. */
const password = z
  .string()
  .min(1, 'Enter your password')
  .max(LENGTHS.password.max, lengthError(LENGTHS.password));

/** Reads what somebody typed, and says what is allowed when it is anything else. */
const typed = <T>(read: (value: string) => T | null, help: string) =>
  z.string(help).transform((value, context) => {
    const result = read(value.trim());
    if (result !== null) return result;
    context.addIssue({ code: 'custom', message: help });
    return z.NEVER;
  });
const isWithin = (value: number, { min, max }: Range) => value >= min && value <= max;
/** "1e3", "2.5" and "2,5" are not whole numbers, whatever Number() makes of them. */
const readWhole = (range: Range) => (value: string) =>
  /^[+-]?\d{1,9}$/.test(value) && isWithin(Number(value), range) ? Number(value) : null;
const wholeNumber = (range: Range, help = numberError(range)) => typed(readWhole(range), help);
const money = typed((value) => {
  const cents = parseMoney(value);
  return cents !== null && isWithin(cents, NUMBERS.farmCents) ? cents : null;
}, moneyError(NUMBERS.farmCents));

export const signInForm = z.object({ email, password });
export const SIGN_UP_AS = ['customer', 'restaurant', 'farmer', 'store', 'driver'] as const;
export const signUpForm = z.object({
  name,
  email,
  password: newPassword,
  as: z.enum(SIGN_UP_AS, 'Choose one'),
});

/** One radio button carries a whole time, like "2027-01-02 08-11". */
const delivery = z
  .string('Choose a delivery time')
  .transform((value) => ({ day: value.slice(0, 10), window: value.slice(11) }))
  .pipe(deliveryTime);

/** Both come from the list of places, so there is nothing to check but that one was chosen. */
const suburb = { city: z.string().min(1, 'Choose a suburb from the list'), postalCode: z.string() };

const address = z.object({
  name,
  phone,
  line1: text(LENGTHS.street),
  line2: text(LENGTHS.streetMore),
  ...suburb,
});

export const checkoutForm = address
  .extend({
    delivery,
    way: z.string('Choose how we bring it').transform(readWay),
    reference: text(LENGTHS.reference).optional(),
  })
  .transform(({ delivery, way, reference, ...address }) => ({ delivery, way, reference, address }));

export const addressForm = address.transform((value) => ({ address: value }));

export const town = z.string().min(1, 'Choose a town from the list');
export const farmForm = z.object({
  name,
  headline: text(LENGTHS.headline),
  story: longText(LENGTHS.story),
  town,
  postalCode: z.string(),
});

export const captionForm = z.object({ caption: text(LENGTHS.caption) });
export const savedMenuForm = z.object({ name: text(LENGTHS.menu) });

const ABN_WEIGHTS = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
/** The check of the Australian Business Register: a typing mistake makes the sum wrong. */
export function isAbn(digits: string): boolean {
  if (!/^\d{11}$/.test(digits)) return false;
  const sum = ABN_WEIGHTS.reduce(
    (total, weight, index) => total + weight * (Number(digits[index]) - (index === 0 ? 1 : 0)),
    0,
  );
  return sum % 89 === 0;
}
export const abn = typed((value) => {
  const digits = value.replaceAll(' ', '');
  return value.length <= LENGTHS.abn.max && isAbn(digits) ? digits : null;
}, 'This is not an ABN. Check the 11 digits');
export const businessForm = z.object({ name, abn });

const building = { name, line1: text(LENGTHS.street), phone };
export const warehouseForm = z.object({
  ...building,
  active: z.enum(['yes', 'no'], 'Choose one').transform((v) => v === 'yes'),
});

const orEmpty = <T extends z.ZodType>(schema: T) =>
  z.string().transform((value, context): z.output<T> | null => {
    if (value.trim() === '') return null;
    const { data, error } = schema.safeParse(value);
    if (!error) return data;
    context.addIssue({ code: 'custom', message: error.issues[0]?.message });
    return z.NEVER;
  });

const phoneOrEmpty = orEmpty(phone).transform((value) => value ?? '');
export const profileForm = z.object({ name, phone: phoneOrEmpty });

export const passwordForm = z.object({ current: password, next: newPassword });
export const closeForm = z.object({ password });

/** Two fields that mean something only together: both filled, or both empty. */
function needBoth(
  context: z.RefinementCtx,
  names: [string, string],
  values: [unknown, unknown],
  message: string,
) {
  const empty = values.indexOf(null);
  if (empty === -1 || (values[0] === null && values[1] === null)) return;
  context.addIssue({ code: 'custom', path: [names[empty] ?? ''], message });
}

const CHOOSE_FARM = 'Choose a farm from the list';
export const productForm = z
  .object({
    name,
    description: longText(LENGTHS.description),
    category: z.enum(CATEGORIES, 'Choose a category'),
    unit: text(LENGTHS.unit),
    farmCents: money,
    lowStockAt: wholeNumber(NUMBERS.lowStock),
    image: z.string().min(1, 'Choose a picture'),
    bulkFrom: orEmpty(wholeNumber(NUMBERS.bulkFrom)),
    bulkCents: orEmpty(money),
    food: orEmpty(z.string()),
    packAmount: orEmpty(wholeNumber(NUMBERS.pack)),
  })
  .superRefine(({ farmCents, bulkFrom, bulkCents, food, packAmount }, context) => {
    needBoth(
      context,
      ['bulkFrom', 'bulkCents'],
      [bulkFrom, bulkCents],
      'An offer needs both: from how many, and what you get',
    );
    if (bulkCents !== null && bulkCents >= farmCents) {
      const message = 'The price for many must be lower than the price for one';
      context.addIssue({ code: 'custom', path: ['bulkCents'], message });
    }
    needBoth(
      context,
      ['food', 'packAmount'],
      [food, packAmount],
      'Our recipes need both: which food, and how much is in it',
    );
  })
  .transform(({ bulkFrom, bulkCents, ...product }) => ({
    ...product,
    bulk: bulkFrom !== null && bulkCents !== null ? { from: bulkFrom, farmCents: bulkCents } : null,
  }));

/** Freshbee asks a farm for a product: the same, and which farm. */
export const offerForm = z.object({ farmId: z.string(CHOOSE_FARM).min(1, CHOOSE_FARM) }).and(productForm);

/** A farmer says yes, but for another amount. One of many must stay cheaper than one alone. */
export const otherPriceForm = (bulkCents: number | undefined) =>
  z.object({
    farmCents: money.refine(
      (cents) => bulkCents === undefined || cents > bulkCents,
      'This must be more than you get for each one of many',
    ),
  });

export const reviewForm = z.object({
  stars: wholeNumber(NUMBERS.stars, 'Choose the number of stars'),
  text: longText(LENGTHS.review),
});

const reason = longText(LENGTHS.reason);
export const reasonForm = z.object({ reason });
/** The others show their papers first, so nobody can give these roles by hand. */
const withoutPapers = z.enum(['customer', 'admin'], 'Choose a role');
export const roleForm = z.object({ role: withoutPapers });
export const stockForm = z.object({
  change: wholeNumber(
    NUMBERS.correction,
    `${numberError(NUMBERS.correction)}. Enter a bigger change in steps`,
  ).refine((value) => value !== 0, 'Enter a number other than 0'),
  reason,
});

const warehouse = z.string().min(1, 'Choose a store');
export const moveStockForm = z.object({ fromId: warehouse, quantity: wholeNumber(NUMBERS.delivery) });

type Counts = { productId: string; quantity: number }[];

/** A list of goods has one field per product, named "count-<id>". */
export const countName = (productId: string) => `count-${productId}`;
const COUNT = countName('');

/** Puts a message at every field that is wrong, and gives back the numbers of the others. */
function readCounts(
  data: Record<string, unknown>,
  context: z.RefinementCtx,
  rangeOf: (productId: string) => Range,
  mayBeEmpty: boolean,
): Counts {
  const counts: Counts = [];
  for (const [name, value] of Object.entries(data)) {
    const typed = String(value).trim();
    if (!name.startsWith(COUNT) || (typed === '' && mayBeEmpty)) continue;
    const productId = name.slice(COUNT.length);
    const range = rangeOf(productId);
    const quantity = readWhole(range)(typed);
    if (quantity === null) context.addIssue({ code: 'custom', path: [name], message: numberError(range) });
    else counts.push({ productId, quantity });
  }
  return counts;
}

/** What somebody counted in a transfer. An empty box is an answer too, and more than was sent is a mistake. */
export const countForm = (sent: Counts) =>
  z.record(z.string(), z.unknown()).transform((data, context) => {
    const sentOf = (id: string) => sent.find(({ productId }) => productId === id)?.quantity ?? 0;
    return { items: readCounts(data, context, (id) => ({ min: 0, max: sentOf(id) }), false) };
  });

/** What a farm brings, on one of the days from `today` on. All mistakes are named at once. */
export const bringForm = (today: string) => {
  const last = lastDay(today);
  const help = `Choose today or a day in the next ${DAYS_AHEAD} days`;
  const visit = z.object({
    warehouseId: warehouse,
    day: z.iso.date(help).refine((day) => day >= today && day <= last, help),
  });
  return z.record(z.string(), z.unknown()).transform((data, context) => {
    const { data: known, error } = visit.safeParse(data);
    for (const { path, message } of error?.issues ?? []) context.addIssue({ code: 'custom', path, message });
    const found = context.issues.length;
    const items = readCounts(data, context, () => NUMBERS.delivery, true);
    if (items.length === 0 && context.issues.length === found) {
      const message = 'Enter for one product or more how many packs you bring';
      context.addIssue({ code: 'custom', path: ['items'], message });
    }
    return known ? { ...known, items } : z.NEVER;
  });
};
/** The last day on which a farm can say today that it comes. */
export const lastDay = (today: string) => plainDay(new Date(`${today}T00:00:00Z`), DAYS_AHEAD);

export const runForm = z.object({
  driverId: z.string().min(1, 'Choose a driver'),
  vehicleId: z.string().min(1, 'Choose a vehicle'),
});

export const vehicleForm = z.object({
  warehouseId: warehouse,
  plate: text(LENGTHS.plate).transform((value) => value.toUpperCase()),
  make: text(LENGTHS.make),
  model: text(LENGTHS.model),
  type: z.enum(['bike', 'van', 'lorry'], 'Choose a type'),
});

export const userForm = z.object({
  name,
  email,
  phone: phoneOrEmpty,
  role: withoutPapers,
  password: newPassword,
});

export type FieldErrors = Record<string, string>;

/** Reads a form through a schema: either clean values, or one message per field. */
export function readForm<T extends z.ZodType>(schema: T, data: FormData) {
  const result = schema.safeParse(Object.fromEntries(data));
  if (result.success) return { values: result.data as z.output<T>, errors: null };
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) errors[String(issue.path[0])] ??= issue.message;
  return { values: null, errors };
}

/** Names of the back end for which our forms have another word than the last part. */
const OUR_NAMES: Record<string, string> = {
  'bulk.from': 'bulkFrom',
  'bulk.farmCents': 'bulkCents',
  'delivery.day': 'delivery',
  'delivery.window': 'delivery',
};

/**
 * The back end names nested fields "address.city"; our forms call them "city". In a list of goods it counts
 * the rows, as in "items.2.quantity", and the values that were sent say which product that was.
 */
export function fromServer(fields: FieldErrors = {}, sent?: unknown): FieldErrors {
  const items = (sent as { items?: { productId: string }[] } | undefined)?.items;
  const ourName = (path: string) => {
    const row = /^items\.(\d+)\./.exec(path);
    const productId = row && items?.[Number(row[1])]?.productId;
    return productId ? countName(productId) : (OUR_NAMES[path] ?? path.split('.').at(-1) ?? path);
  };
  return Object.fromEntries(Object.entries(fields).map(([path, message]) => [ourName(path), message]));
}
