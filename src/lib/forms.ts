import { z } from 'zod';
import { CATEGORIES, deliveryTime, ROLES } from '@/api/schemas';
import { readWay } from '@/lib/ways';
import { parseMoney } from './money';

// The same limits as the back end, so most mistakes are caught before anything is sent.

const PHONE = /^\+?\d(?:[ -]?\d){8,14}$/;

const text = (what: string, min: number, max: number) =>
  z.string().trim().min(min, `Enter ${what}, at least ${min} letters`).max(max, `Use at most ${max} letters`);

const name = text('a name', 3, 60);
const email = z.string().trim().toLowerCase().pipe(z.email('Enter an email address, like name@example.com'));
const phone = z.string().trim().regex(PHONE, 'Enter a phone number with 9 to 15 digits');
const phoneOrEmpty = z.union([z.literal(''), phone], 'Enter a phone number with 9 to 15 digits');

const PASSWORD_LENGTH = { min: 12, max: 128 };
const FEWEST_DIFFERENT_SIGNS = 6;
/** For a password that somebody else will use. */
export const FIRST_PASSWORD_HINT = `${PASSWORD_LENGTH.min} characters or more. They can change it.`;
export const PASSWORD_HINT = `${PASSWORD_LENGTH.min} characters or more. Three or four words are easy to remember.`;
/** The back end also refuses names and common guesses, and says so at the same field. */
const newPassword = z
  .string()
  .min(PASSWORD_LENGTH.min, `Use ${PASSWORD_LENGTH.min} characters or more`)
  .max(PASSWORD_LENGTH.max, `Use at most ${PASSWORD_LENGTH.max} characters`)
  .refine(
    (value) => new Set(value.toLowerCase()).size >= FEWEST_DIFFERENT_SIGNS,
    'Use more different letters',
  );

const MAX_FARM_CENTS = 10_000_00;
const money = z.string().transform((value, context) => {
  const cents = parseMoney(value);
  if (cents !== null && cents >= 50 && cents <= MAX_FARM_CENTS) return cents;
  context.addIssue({ code: 'custom', message: 'Enter an amount from 0.50 to 10,000.00' });
  return z.NEVER;
});
const wholeNumber = (max: number) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, 'Enter a whole number')
    .transform(Number)
    .pipe(z.number().max(max, `Enter at most ${max.toLocaleString('en-US')}`));

const MAX_STOCK = 100_000;
const MAX_PACK = 50_000;
export const REASON_LENGTH = { min: 3, max: 200 };

export const signInForm = z.object({ email, password: z.string().min(1, 'Enter your password') });
export const SIGN_UP_AS = ['customer', 'restaurant', 'farmer'] as const;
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
  line1: text('the street and number', 3, 100),
  line2: z.string().trim().max(100, 'Use at most 100 letters'),
  ...suburb,
});

export const REFERENCE_LENGTH = 40;
export const checkoutForm = address
  .extend({
    delivery,
    way: z.string('Choose how we bring it').transform(readWay),
    reference: z.string().trim().max(REFERENCE_LENGTH, `Use at most ${REFERENCE_LENGTH} letters`).optional(),
  })
  .transform(({ delivery, way, reference, ...address }) => ({ delivery, way, reference, address }));

export const addressForm = address.transform((value) => ({ address: value }));

const town = z.string().min(1, 'Choose a town from the list');
export const farmForm = z.object({
  name: text('the name of the farm', 3, 60),
  story: text('something about the farm', 20, 800),
  town,
  postalCode: z.string(),
});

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
export const businessForm = z.object({
  name: text('the name of the business', 3, 60),
  abn: z
    .string()
    .transform((value) => value.replaceAll(' ', ''))
    .refine(isAbn, 'This is not an ABN. Check the 11 digits'),
});

const building = { name, line1: text('the street and number', 3, 100), phone };
export const newWarehouseForm = z.object({ ...building, town, postalCode: z.string() });
export const warehouseForm = z.object({
  ...building,
  active: z.enum(['yes', 'no']).transform((v) => v === 'yes'),
});

export const profileForm = z.object({ name, phone: phoneOrEmpty });

export const passwordForm = z.object({
  current: z.string().min(1, 'Enter your password of today'),
  next: newPassword,
});
export const closeForm = z.object({ password: z.string().min(1, 'Enter your password') });

const orEmpty = <T extends z.ZodType>(schema: T) => z.union([z.literal('').transform(() => null), schema]);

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

export const BULK_FROM = { min: 5, max: 500 };
export const productForm = z
  .object({
    name,
    description: text('a description', 10, 500),
    category: z.enum(CATEGORIES, 'Choose a category'),
    unit: text('how it is sold, like 1 kg', 1, 20),
    farmCents: money,
    lowStockAt: wholeNumber(MAX_STOCK),
    image: z.string().min(1, 'Choose a picture'),
    bulkFrom: orEmpty(
      wholeNumber(BULK_FROM.max).pipe(z.number().min(BULK_FROM.min, `Enter at least ${BULK_FROM.min}`)),
    ),
    bulkCents: orEmpty(money),
    food: orEmpty(z.string()),
    packAmount: orEmpty(wholeNumber(MAX_PACK).pipe(z.number().min(1, 'Enter at least 1'))),
  })
  .superRefine(({ bulkFrom, bulkCents, food, packAmount }, context) => {
    needBoth(
      context,
      ['bulkFrom', 'bulkCents'],
      [bulkFrom, bulkCents],
      'An offer needs both: from how many, and what you get',
    );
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

export const REVIEW_LENGTH = 500;
export const reviewForm = z.object({
  stars: z.coerce.number('Choose the number of stars').int().min(1).max(5),
  text: z.string().trim().max(REVIEW_LENGTH, `Use at most ${REVIEW_LENGTH} letters`),
});

const reason = text('a reason', REASON_LENGTH.min, REASON_LENGTH.max);
export const reasonForm = z.object({ reason });
export const stockForm = z.object({
  change: z
    .string()
    .trim()
    .regex(/^[+-]?\d{1,6}$/, 'Enter a whole number, like 20 or -3')
    .transform(Number)
    .refine((value) => value !== 0, 'Enter a number other than 0'),
  reason,
});

const amount = wholeNumber(MAX_STOCK).pipe(z.number().min(1, 'Enter at least 1'));
export const moveStockForm = z.object({
  fromId: z.string().min(1, 'Choose a warehouse'),
  quantity: amount,
});

/** A list of goods has one field per product, named "count-<id>". An empty field means that it is not there. */
export function readCounts(data: Record<string, unknown>) {
  return Object.entries(data)
    .filter(([name]) => name.startsWith('count-'))
    .map(([name, value]) => ({ productId: name.slice('count-'.length), text: String(value).trim() }));
}

/** `least` is 1 for goods that move and 0 for goods that were counted: an empty box is an answer too. */
export const goodsForm = (least: 0 | 1) =>
  z.record(z.string(), z.unknown()).transform((data, context) => {
    const rows = readCounts(data).filter(({ text }) => least === 0 || text !== '');
    for (const { productId, text } of rows) {
      if (/^\d{1,6}$/.test(text) && Number(text) >= least) continue;
      context.addIssue({ code: 'custom', path: [`count-${productId}`], message: 'Enter a whole number' });
    }
    if (rows.length === 0)
      context.addIssue({ code: 'custom', path: ['items'], message: 'Enter at least one' });
    return rows.map(({ productId, text }) => ({ productId, quantity: Number(text) }));
  });

export const bringForm = z
  .looseObject({
    warehouseId: z.string().min(1, 'Choose a warehouse'),
    day: z.iso.date('Choose a day'),
  })
  .transform((data, context) => {
    const goods = goodsForm(1).safeParse(data);
    for (const issue of goods.error?.issues ?? []) context.addIssue({ ...issue, code: 'custom' });
    return { warehouseId: data.warehouseId, day: data.day, items: goods.data ?? [] };
  });

export const vehicleForm = z.object({
  warehouseId: z.string().min(1, 'Choose a warehouse'),
  plate: text('the number plate', 4, 12).toUpperCase(),
  make: text('the make', 2, 40),
  model: text('the model', 1, 40),
  type: z.enum(['bike', 'van', 'lorry'], 'Choose a type'),
});

export const userForm = z.object({
  name,
  email,
  phone: phoneOrEmpty,
  role: z.enum(ROLES, 'Choose a role'),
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

/** The back end names nested fields "address.city"; our forms call them "city". */
export const fromServer = (fields: FieldErrors = {}): FieldErrors =>
  Object.fromEntries(
    Object.entries(fields).map(([path, message]) => [path.split('.').at(-1) ?? path, message]),
  );
