import { describe, expect, it } from 'vitest';
import {
  bringForm,
  checkoutForm,
  fromServer,
  goodsForm,
  isAbn,
  passwordForm,
  productForm,
  readForm,
  signInForm,
  signUpForm,
  stockForm,
} from '@/lib/forms';

const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.set(name, value);
  return data;
};

describe('R2 the checkout sends a full address and a real time', () => {
  const good = {
    name: 'Emma Clarke',
    phone: '0491 570 006',
    line1: '24 Example Street',
    line2: '',
    city: 'New Farm',
    postalCode: '4005',
    delivery: '2027-01-02 08-11',
    way: 'near:w1:',
  };

  it('turns the fields into what the back end wants', () => {
    expect(readForm(checkoutForm, form(good)).values).toEqual({
      address: {
        name: 'Emma Clarke',
        phone: '0491 570 006',
        line1: '24 Example Street',
        line2: '',
        city: 'New Farm',
        postalCode: '4005',
      },
      delivery: { day: '2027-01-02', window: '08-11' },
      way: { kind: 'near', warehouseId: 'w1', fromId: null },
      reference: undefined,
    });
  });

  it('has one message for each field that is wrong', () => {
    const { delivery: _time, way: _way, ...rest } = good;
    const { errors } = readForm(checkoutForm, form({ ...rest, phone: '12', city: '', line1: ' ' }));
    expect(errors).toEqual({
      phone: 'Enter a phone number with 9 to 15 digits',
      city: 'Choose a suburb from the list',
      line1: 'Enter the street and number, at least 3 letters',
      delivery: 'Choose a delivery time',
      way: 'Choose how we bring it',
    });
  });

  it('puts an answer of the back end next to the right field', () => {
    expect(fromServer({ 'address.city': 'We do not know this suburb' })).toEqual({
      city: 'We do not know this suburb',
    });
  });
});

describe('R5 a farmer cannot send half of an offer', () => {
  const good = {
    name: 'Navel Orange',
    description: 'Sweet and easy to peel.',
    category: 'fruit',
    unit: '1 kg',
    farmCents: '3.60',
    lowStockAt: '10',
    image: 'orange',
    bulkFrom: '',
    bulkCents: '',
    food: '',
    packAmount: '',
  };
  const errorsOf = (change: object) => readForm(productForm, form({ ...good, ...change })).errors;

  it('takes a product without an offer and without a food', () => {
    expect(readForm(productForm, form(good)).values).toMatchObject({
      farmCents: 360,
      bulk: null,
      food: null,
    });
  });

  it('takes a full offer', () => {
    const values = readForm(productForm, form({ ...good, bulkFrom: '10', bulkCents: '3.20' })).values;
    expect(values?.bulk).toEqual({ from: 10, farmCents: 320 });
  });

  it.each([
    [{ bulkFrom: '10' }, 'bulkCents'],
    [{ bulkCents: '3.20' }, 'bulkFrom'],
    [{ bulkFrom: '4', bulkCents: '3' }, 'bulkFrom'],
    [{ food: 'orange' }, 'packAmount'],
    [{ packAmount: '1000' }, 'food'],
    [{ food: 'orange', packAmount: '50001' }, 'packAmount'],
    [{ farmCents: '0.49' }, 'farmCents'],
    [{ farmCents: '10,000.01' }, 'farmCents'],
  ])('%o gives a message at %s', (change, field) =>
    expect(Object.keys(errorsOf(change) ?? {})).toEqual([field]),
  );
});

describe('R4 goods are counted in whole numbers', () => {
  it('leaves out empty fields when goods move', () => {
    expect(readForm(goodsForm(1), form({ 'count-p1': '12', 'count-p2': '' })).values).toEqual([
      { productId: 'p1', quantity: 12 },
    ]);
  });

  it('takes 0 when goods are counted, because an empty box is an answer too', () => {
    expect(readForm(goodsForm(0), form({ 'count-p1': '0' })).values).toEqual([
      { productId: 'p1', quantity: 0 },
    ]);
  });

  it.each(['1.5', '-2', 'ten', '1e3'])('refuses %j', (text) =>
    expect(readForm(goodsForm(1), form({ 'count-p1': text })).errors).toEqual({
      'count-p1': 'Enter a whole number',
    }),
  );

  it('needs at least one product in a delivery of a farm', () => {
    const { errors } = readForm(bringForm, form({ warehouseId: 'w1', day: '2027-01-02', 'count-p1': '' }));
    expect(errors).toEqual({ items: 'Enter at least one' });
  });

  it('a correction of the shelf is a number other than 0, with a reason', () => {
    expect(readForm(stockForm, form({ change: '-3', reason: 'Broken' })).values?.change).toBe(-3);
    expect(Object.keys(readForm(stockForm, form({ change: '0', reason: '' })).errors ?? {})).toEqual([
      'change',
      'reason',
    ]);
  });
});

describe('R7 wrong input is stopped with a message that helps', () => {
  it.each([
    ['51824753556', true],
    ['51824753557', false],
    ['5182475355', false],
    ['abcdefghijk', false],
  ])('ABN %s is right: %s', (abn, isRight) => expect(isAbn(abn)).toBe(isRight));

  it.each([
    ['river stone ladder', undefined],
    ['short words', 'Use 12 characters or more'],
    ['x'.repeat(129), 'Use at most 128 characters'],
    ['Abababababab', 'Use more different letters'],
  ])('a new password %j: %s', (password, problem) => {
    const typed = { name: 'Emma', email: 'a@b.co', as: 'customer', password };
    expect(readForm(signUpForm, form(typed)).errors?.password).toBe(problem);
    expect(readForm(passwordForm, form({ current: 'x', next: password })).errors?.next).toBe(problem);
  });

  it('signs in with a password from before the rules, as it is', () => {
    expect(readForm(signInForm, form({ email: 'a@b.co', password: 'old' })).errors).toBeNull();
  });
});
