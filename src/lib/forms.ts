import { z } from 'zod';
import { deliveryTime } from '@/api/schemas';
import { parseMoney } from './money';

// The same limits as the back end, so most mistakes are caught before anything is sent.

const PHONE = /^\+?\d(?:[ -]?\d){8,14}$/;
const bytes = (text: string) => new TextEncoder().encode(text).length;

const text = (what: string, min: number, max: number) =>
  z.string().trim().min(min, `Enter ${what}, at least ${min} letters`).max(max, `Use at most ${max} letters`);

const name = text('a name', 3, 60);
const email = z.string().trim().toLowerCase().pipe(z.email('Enter an email address, like name@example.com'));
const phone = z.string().trim().regex(PHONE, 'Enter a phone number with 9 to 15 digits');
const phoneOrEmpty = z.union([z.literal(''), phone], 'Enter a phone number with 9 to 15 digits');
const newPassword = z
  .string()
  .refine((value) => bytes(value) >= 8, 'Use at least 8 characters')
  .refine((value) => bytes(value) <= 72, 'Use at most 72 characters');
const money = z.string().transform((value, context) => {
  const cents = parseMoney(value);
  if (cents !== null && cents >= 1_00 && cents <= 1_000_000_00) return cents;
  context.addIssue({ code: 'custom', message: 'Enter an amount from 1.00 to 1,000,000.00' });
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
export const REASON_LENGTH = { min: 3, max: 200 };

export const signInForm = z.object({ email, password: z.string().min(1, 'Enter your password') });
export const signUpForm = z.object({ name, email, password: newPassword });

/** One radio button carries a whole time, like "2027-01-02 08-11". */
const delivery = z
  .string('Choose a delivery time')
  .transform((value) => ({ day: value.slice(0, 10), window: value.slice(11) }))
  .pipe(deliveryTime);

const address = z.object({
  name,
  phone,
  line1: text('the street and number', 3, 100),
  line2: z.string().trim().max(100, 'Use at most 100 letters'),
  city: text('the town', 2, 60),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{4}$/, 'Enter the 4 digits of the postcode'),
});

export const checkoutForm = address
  .extend({ delivery })
  .transform(({ delivery, ...address }) => ({ delivery, address }));

export const profileForm = z.object({ name, phone: phoneOrEmpty });

export const passwordForm = z
  .object({
    current: z.string().min(1, 'Enter your password of today'),
    next: newPassword,
    again: z.string(),
  })
  .refine((form) => form.next === form.again, { path: ['again'], message: 'The two new passwords differ' })
  .transform(({ current, next }) => ({ current, next }));

export const productForm = z.object({
  name,
  description: text('a description', 10, 500),
  category: z.enum(['fruit', 'vegetables', 'berries', 'dairy-eggs', 'rice-grains'], 'Choose a category'),
  unit: text('how it is sold, like 1 kg', 1, 20),
  priceCents: money,
  costCents: money,
  lowStockAt: wholeNumber(MAX_STOCK),
  image: z.string().min(1, 'Choose a picture'),
});
export const newProductForm = productForm.extend({ stock: wholeNumber(MAX_STOCK) });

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

export const vehicleForm = z.object({
  plate: text('the number plate', 4, 12).toUpperCase(),
  make: text('the make', 2, 40),
  model: text('the model', 1, 40),
  type: z.enum(['bike', 'van', 'lorry'], 'Choose a type'),
});

export const userForm = z.object({
  name,
  email,
  phone: phoneOrEmpty,
  role: z.enum(['customer', 'supplier', 'employee', 'admin'], 'Choose a role'),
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
