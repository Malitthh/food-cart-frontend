import { describe, expect, it } from 'vitest';
import type { z } from 'zod';
import * as forms from '@/lib/forms';

/**
 * Every field of every form at its edges: just outside, on the edge, and one value of each other class.
 * The numbers are written out on purpose. Read from src/lib/limits.ts, they would agree with any mistake there.
 */
type Case = [name: string, value: string | undefined, message: string | null];

const letters = (length: number) => 'abcdefgh'.repeat(Math.ceil(length / 8)).slice(0, length);
const HIDDEN = 'Write this in one line, without hidden signs';

/** One line of text. An emoji is one letter for a person, and for the back end too. */
function text(min: number, max: number): Case[] {
  const help = min === 0 ? `Use at most ${max} characters` : `Use ${min} to ${max} characters`;
  const ifNeeded = min === 0 ? null : help;
  return [
    ['empty', '', ifNeeded],
    ['only spaces', '     ', ifNeeded],
    ...(min > 1 ? ([['one letter too few', letters(min - 1), help]] satisfies Case[]) : []),
    ...(min > 1 ? ([['too few with spaces around', `  ${letters(min - 1)}  `, help]] satisfies Case[]) : []),
    ['the fewest letters', letters(Math.max(min, 1)), null],
    ['the most letters', letters(max), null],
    ['the most letters with spaces around', `  ${letters(max)}  `, null],
    ['one letter too many', letters(max + 1), help],
    ['very long', letters(10_000), help],
    ['an accent and an apostrophe', "Zoë O'Brien's".padEnd(min, 'n').slice(0, max), null],
    ['the most emoji', '🍎'.repeat(max), null],
    ['one emoji too many', '🍎'.repeat(max + 1), help],
    ['a hidden line break', `a\n${letters(Math.max(min, 3) - 2)}`, HIDDEN],
  ];
}

/** Several lines. A browser sends a line break as two signs, and it counts as one. */
const longText = (min: number, max: number): Case[] => [
  ...text(min, max).filter(([, , message]) => message !== HIDDEN),
  ['the most letters with a line break', `a\r\n${letters(max - 2)}`, null],
  ['a zero byte', `a\u0000${letters(Math.max(min, 3))}`, 'Remove the hidden signs from this text'],
];

const NOT_WHOLE = ['2.5', '2,5', '1e3', 'abc', '1 000', '2,000', '350g', '٢٠', '--5', '99999999999999999999'];
function whole(min: number, max: number, help: string, ifEmpty: string | null = help): Case[] {
  return [
    ['empty', '', ifEmpty],
    ['only spaces', '   ', ifEmpty],
    ['one too small', String(min - 1), help],
    ['the smallest', String(min), null],
    ['the largest', String(max), null],
    ['one too large', String(max + 1), help],
    ['spaces around', ` ${max} `, null],
    ...NOT_WHOLE.map((value): Case => ['not a whole number', value, help]),
  ];
}

const MONEY = 'Enter an amount from $0.50 to $1,000.00';
const money = (ifEmpty: string | null = MONEY): Case[] => [
  ['empty', '', ifEmpty],
  ['one cent too little', '0.49', MONEY],
  ['the least', '0.50', null],
  ['the least with a dollar sign', '$0.5', null],
  ['the most', '1000', null],
  ['the most, as we write it', '1,000.00', null],
  ['one cent too much', '1000.01', MONEY],
  ...['0', '-3', '3,60', '3.605', '1e2', 'free', '3.', '.5'].map(
    (value): Case => ['not an amount', value, MONEY],
  ),
];

const choice = (help: string, right: string[], wrong: string[] = ['', 'unknown']): Case[] => [
  ['not chosen', undefined, help],
  ...right.map((value): Case => ['one of the list', value, null]),
  ...wrong.map((value): Case => ['not on the list', value, help]),
];
/** The list comes from the back end, so the form knows only whether somebody chose. */
const chosen = (help: string): Case[] => [
  ['not chosen', '', help],
  ['chosen', 'something', null],
];

const EMAIL = 'Enter an email address, like name@example.com';
const LONGEST = `${letters(64)}@${letters(63)}.${letters(63)}.${letters(58)}.au`;
const email: Case[] = [
  ['empty', '', EMAIL],
  ['no @', 'emma', EMAIL],
  ['nothing before the @', '@example.com', EMAIL],
  ['no ending', 'emma@example', EMAIL],
  ['a space inside', 'em ma@example.com', EMAIL],
  ['capitals and spaces around', '  Emma@Example.com ', null],
  ['the longest', LONGEST, null],
  ['one letter too many', `a${LONGEST}`, 'Use at most 254 characters'],
];

const PHONE = 'Enter a phone number with 9 to 15 digits';
const phone = (ifEmpty: string | null): Case[] => [
  ['empty', '', ifEmpty],
  ['8 digits', '12345678', PHONE],
  ['9 digits', '123456789', null],
  ['15 digits', '123456789012345', null],
  ['16 digits', '1234567890123456', PHONE],
  ['as people write it', ' +61 491-570-006 ', null],
  ['a letter', '0491 57o 006', PHONE],
  ['two plus signs', '++61491570006', PHONE],
];

const NEW_PASSWORD = 'Use 12 to 128 characters, such as three or four words';
const newPassword: Case[] = [
  ['empty', '', NEW_PASSWORD],
  ['11 characters', letters(11), NEW_PASSWORD],
  ['12 characters', letters(12), null],
  ['128 characters', letters(128), null],
  ['129 characters', letters(129), NEW_PASSWORD],
  ['spaces around count', ' river stone ', null],
  ['5 different letters', 'abcdeabcdeab', 'Use more different letters'],
  ['6 different letters', 'abcdefabcdef', null],
];
const oldPassword: Case[] = [
  ['empty', '', 'Enter your password'],
  ['one character', 'a', null],
  ['200 characters', letters(200), null],
  ['201 characters', letters(201), 'Use 1 to 200 characters'],
];

const DAY = 'Choose today or a day in the next 60 days';
const TODAY = '2026-12-31';
const role = choice('Choose a role', ['customer', 'restaurant', 'farmer', 'driver', 'employee', 'admin']);
const place = { postalCode: [['any', '4005', null]] satisfies Case[] };
const building = { name: text(3, 60), line1: text(3, 100), phone: phone(PHONE) };
const profile = { name: text(3, 60), phone: phone(null) };
const address = { ...building, line2: text(0, 100), city: chosen('Choose a suburb from the list'), ...place };
const goodAddress = { name: 'Emma Clarke', phone: '0491 570 006', line1: '24 Example Street', line2: '' };
const town = { town: 'Gatton', postalCode: '4343' };
const goodSuburb = { city: 'New Farm', postalCode: '4005' };
const PACKS = 'Enter a whole number from 1 to 2,000';
const OFFER = 'An offer needs both: from how many, and what you get';
const FOOD = 'Our recipes need both: which food, and how much is in it';

type Row = { form: z.ZodType; good: Record<string, string>; fields: Record<string, Case[]> };
const product = {
  name: 'Navel Orange',
  description: 'Sweet and easy to peel.',
  category: 'fruit',
  unit: '1 kg',
  farmCents: '3.60',
  lowStockAt: '10',
  image: 'orange',
  bulkFrom: '10',
  bulkCents: '0.50',
  food: 'orange',
  packAmount: '1000',
};
const productFields: Row['fields'] = {
  name: text(3, 60),
  description: longText(10, 500),
  category: choice('Choose a category', ['fruit', 'fish', 'spices']),
  unit: text(1, 20),
  // The offer of 0.50 must stay below the price, so its own edge has a row further down.
  farmCents: money().filter(([name]) => !name.startsWith('the least')),
  lowStockAt: whole(0, 2000, 'Enter a whole number from 0 to 2,000'),
  image: chosen('Choose a picture'),
  bulkFrom: whole(5, 500, 'Enter a whole number from 5 to 500', OFFER),
  bulkCents: [
    ...money(OFFER).filter(([name]) => !name.startsWith('the most')),
    ['one cent below the price for one', '3.59', null],
    ['the price for one', '3.60', 'The price for many must be lower than the price for one'],
  ],
  food: [
    ['not chosen, but with an amount', '', FOOD],
    ['chosen', 'orange', null],
  ],
  packAmount: whole(1, 50_000, 'Enter a whole number from 1 to 50,000', FOOD),
};

const FORMS: Record<string, Row> = {
  signInForm: {
    form: forms.signInForm,
    good: { email: 'a@b.co', password: 'x' },
    fields: { email, password: oldPassword },
  },
  signUpForm: {
    form: forms.signUpForm,
    good: { name: 'Emma', email: 'a@b.co', password: 'river stone ladder', as: 'customer' },
    fields: {
      name: text(3, 60),
      email,
      password: newPassword,
      as: choice('Choose one', ['customer', 'restaurant', 'farmer'], ['', 'admin', 'employee']),
    },
  },
  checkoutForm: {
    form: forms.checkoutForm,
    good: { ...goodAddress, ...goodSuburb, delivery: '2027-01-02 08-11', way: 'near:w1:' },
    fields: {
      ...address,
      delivery: [
        ['not chosen', undefined, 'Choose a delivery time'],
        ['the first of a day', '2027-01-02 08-11', null],
        ['the last of a day', '2027-01-02 17-20', null],
      ],
      way: [
        ['not chosen', undefined, 'Choose how we bring it'],
        ['the nearest warehouse', 'near:w1:', null],
      ],
      reference: [...text(0, 40), ['not there, for a home', undefined, null]],
    },
  },
  addressForm: { form: forms.addressForm, good: { ...goodAddress, ...goodSuburb }, fields: address },
  farmForm: {
    form: forms.farmForm,
    good: { name: 'Hill Farm', headline: '', story: letters(40), ...town },
    fields: {
      name: text(3, 60),
      headline: text(0, 80),
      story: longText(20, 800),
      town: chosen('Choose a town from the list'),
      ...place,
    },
  },
  captionForm: {
    form: forms.captionForm,
    good: { caption: '' },
    fields: { caption: text(0, 120) },
  },
  savedMenuForm: { form: forms.savedMenuForm, good: { name: 'Sunday' }, fields: { name: text(1, 40) } },
  businessForm: {
    form: forms.businessForm,
    good: { name: 'Corner Cafe', abn: '51824753556' },
    fields: {
      name: text(3, 60),
      abn: [
        ['11 right digits', '51824753556', null],
        ['with spaces', '51 824 753 556', null],
        ['20 characters', '5 1 824 75 3 5 5   6', null],
        ...['', '5182475355', '518247535566', '51824753557', '51-824-753-556', 'abcdefghijk'].map(
          (value): Case => ['not an ABN', value, 'This is not an ABN. Check the 11 digits'],
        ),
      ],
    },
  },
  newWarehouseForm: {
    form: forms.newWarehouseForm,
    good: { name: 'North', line1: '1 Example Street', phone: '0491 570 006', ...town },
    fields: { ...building, town: chosen('Choose a town from the list'), ...place },
  },
  warehouseForm: {
    form: forms.warehouseForm,
    good: { name: 'North', line1: '1 Example Street', phone: '0491 570 006', active: 'yes' },
    fields: { ...building, active: choice('Choose one', ['yes', 'no']) },
  },
  profileForm: { form: forms.profileForm, good: { name: 'Emma', phone: '' }, fields: profile },
  passwordForm: {
    form: forms.passwordForm,
    good: { current: 'x', next: 'river stone ladder' },
    fields: { current: oldPassword, next: newPassword },
  },
  closeForm: { form: forms.closeForm, good: { password: 'x' }, fields: { password: oldPassword } },
  productForm: { form: forms.productForm, good: product, fields: productFields },
  offerForm: {
    form: forms.offerForm,
    good: { farmId: 'f1', ...product },
    fields: { farmId: chosen('Choose a farm from the list'), ...productFields },
  },
  otherPriceForm: {
    form: forms.otherPriceForm(300),
    good: { farmCents: '4' },
    fields: {
      farmCents: [
        ...money().filter(([name]) => !name.startsWith('the least')),
        ['one cent more than for one of many', '3.01', null],
        ['as much as for one of many', '3', 'This must be more than you get for each one of many'],
      ],
    },
  },
  reviewForm: {
    form: forms.reviewForm,
    good: { stars: '4', text: '' },
    fields: {
      stars: [
        ['not chosen', undefined, 'Choose the number of stars'],
        ...whole(1, 5, 'Choose the number of stars'),
      ],
      text: longText(0, 500),
    },
  },
  reasonForm: { form: forms.reasonForm, good: { reason: 'Too small' }, fields: { reason: longText(3, 200) } },
  roleForm: { form: forms.roleForm, good: { role: 'driver' }, fields: { role } },
  stockForm: {
    form: forms.stockForm,
    good: { change: '5', reason: 'Counted again' },
    fields: {
      change: [
        ...whole(-2000, 2000, 'Enter a whole number from -2,000 to 2,000. Enter a bigger change in steps'),
        ['nothing', '0', 'Enter a number other than 0'],
        ['with a plus', '+20', null],
      ],
      reason: longText(3, 200),
    },
  },
  moveStockForm: {
    form: forms.moveStockForm,
    good: { fromId: 'w1', quantity: '5' },
    fields: { fromId: chosen('Choose a warehouse'), quantity: whole(1, 2000, PACKS) },
  },
  countForm: {
    form: forms.countForm([{ productId: 'p1', quantity: 40 }]),
    good: { 'count-p1': '40' },
    fields: { 'count-p1': whole(0, 40, 'Enter a whole number from 0 to 40') },
  },
  bringForm: {
    form: forms.bringForm(TODAY),
    good: { warehouseId: 'w1', day: TODAY, 'count-p1': '5', 'count-p2': '3' },
    fields: {
      warehouseId: chosen('Choose a warehouse'),
      day: [
        ['yesterday', '2026-12-30', DAY],
        ['today', '2026-12-31', null],
        ['the last day, over the end of the year', '2027-03-01', null],
        ['one day later', '2027-03-02', DAY],
        ['a day that does not exist', '2027-02-29', DAY],
        ['empty', '', DAY],
        ['another way to write it', '1/1/2027', DAY],
      ],
      'count-p1': whole(1, 2000, PACKS, null),
    },
  },
  runForm: {
    form: forms.runForm,
    good: { driverId: 'u1', vehicleId: 'v1' },
    fields: { driverId: chosen('Choose a driver'), vehicleId: chosen('Choose a vehicle') },
  },
  vehicleForm: {
    form: forms.vehicleForm,
    good: { warehouseId: 'w1', plate: 'BC-09', make: 'Ford', model: 'T', type: 'van' },
    fields: {
      warehouseId: chosen('Choose a warehouse'),
      plate: text(4, 12),
      make: text(2, 40),
      model: text(1, 40),
      type: choice('Choose a type', ['bike', 'van', 'lorry']),
    },
  },
  userForm: {
    form: forms.userForm,
    good: { name: 'Emma', email: 'a@b.co', phone: '', role: 'driver', password: 'river stone ladder' },
    fields: { ...profile, email, role, password: newPassword },
  },
};

function answer({ form, good }: Row, field: string, value: string | undefined) {
  const data = new FormData();
  for (const [name, own] of Object.entries({ ...good, [field]: value }))
    if (own !== undefined) data.set(name, own);
  return forms.readForm(form, data).errors;
}

const rows = Object.entries(FORMS).flatMap(([name, row]) =>
  Object.entries(row.fields).map(([field, cases]) => [`${name} ${field}`, row, field, cases] as const),
);

describe('R7 every field at its edges', () => {
  it.each(rows)('%s', (_name, row, field, cases) => {
    for (const [name, value, message] of cases) {
      const place = `${name}: ${JSON.stringify(value)?.slice(0, 60)}`;
      expect(answer(row, field, value), place).toEqual(message === null ? null : { [field]: message });
    }
  });
});

/** The fields of a form, whatever is done with their values afterwards. */
function namesIn(schema: z.ZodType): string[] | null {
  type Def = { shape?: object; in?: z.ZodType; left?: z.ZodType; right?: z.ZodType };
  const { shape, in: before, left, right } = schema.def as Def;
  if (shape) return Object.keys(shape);
  if (left && right) return [...(namesIn(left) ?? []), ...(namesIn(right) ?? [])];
  return before ? namesIn(before) : null;
}

describe('R7 no field is forgotten', () => {
  const all = Object.keys(forms).filter((name) => name.endsWith('Form') && name !== 'readForm');

  it('every form has its row', () => expect(Object.keys(FORMS).sort()).toEqual(all.sort()));

  it.each(Object.entries(FORMS))('every field of %s is tried', (_name, { form, fields }) => {
    // Lists of goods have a field for each product, so they know no names in advance.
    const known = namesIn(form);
    if (known) expect(Object.keys(fields).sort()).toEqual(known.sort());
  });
});
