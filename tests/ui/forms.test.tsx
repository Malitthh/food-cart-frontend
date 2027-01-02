import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/api/browser';
import { ApiError } from '@/api/client';
import { SignInForm } from '@/features/account/sign-forms';
import { BringForm } from '@/features/farm/bring-form';
import { ProductForm } from '@/features/products/product-form';
import { ReviewButtons } from '@/features/staff/review-buttons';
import { StockButton } from '@/features/staff/stock-buttons';
import { ToastProvider } from '@/ui/toast';
import { makeOwnProduct, makeProduct, WAREHOUSES } from '../support/make';

const router = { push: vi.fn(), replace: vi.fn(), refresh: vi.fn() };
vi.mock('next/navigation', () => ({ useRouter: () => router }));
beforeEach(() => Object.values(router).forEach((step) => void step.mockClear()));

const open = (page: React.ReactNode) => render(<ToastProvider>{page}</ToastProvider>);
const field = (name: string | RegExp) => screen.getByLabelText(name);
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }));

/** What a person needs after a mistake: the words at the field, the keyboard there, and what they typed. */
function expectMistake(at: HTMLElement, typed: string, message: string) {
  expect(at).toBeInvalid();
  expect(at).toHaveFocus();
  expect(at).toHaveValue(typed);
  expect(at).toHaveAccessibleDescription(expect.stringContaining(message));
}

describe('R4, R7 a farm says what it brings', () => {
  const lettuce = makeProduct({ id: 'p2', name: 'Butter Lettuce', unit: '1 head', food: null });
  const bring = async () => {
    const { BRISBANE, IPSWICH } = WAREHOUSES;
    const products = [makeProduct({ unit: '350 g', food: null }), lettuce];
    open(<BringForm products={products} warehouses={[BRISBANE, IPSWICH]} foods={[]} today="2027-01-04" />);
    await userEvent.selectOptions(field('To which store?'), 'w2');
    return vi.spyOn(api, 'bringGoods').mockResolvedValue({} as never);
  };

  it('knows what a pack is before anybody types, and what the number comes to', async () => {
    await bring();
    expect(field('Navel Orange')).toHaveAccessibleDescription('Sold in packs of 350 g');
    await userEvent.type(field('Navel Orange'), '40');
    expect(screen.getByText('= 14 kg')).toBeInTheDocument();
    expect(screen.getByText('1 product, 40 packs, 14 kg')).toBeInTheDocument();
  });

  it.each(['0', '2001', '2.5', '350g'])('stops %s at its field and sends nothing', async (typed) => {
    const send = await bring();
    await userEvent.type(field('Navel Orange'), typed);
    await press('Tell the store');
    expectMistake(field('Navel Orange'), typed, 'Enter a whole number from 1 to 2,000');
    expect(send).not.toHaveBeenCalled();
  });

  it.each([1, 2000])('sends %i, once, also when the button is pressed twice', async (packs) => {
    const send = await bring();
    send.mockReturnValue(new Promise(() => {}));
    await userEvent.type(field('Navel Orange'), String(packs));
    await userEvent.dblClick(screen.getByRole('button', { name: 'Tell the store' }));
    expect(send).toHaveBeenCalledExactlyOnceWith({
      warehouseId: 'w2',
      day: '2027-01-04',
      items: [{ productId: 'p1', quantity: packs }],
    });
  });

  it('puts what the back end says about one product at that product', async () => {
    const send = await bring();
    const message = 'Butter Lettuce is not in the shop any more';
    send.mockRejectedValue(
      new ApiError('Please look again.', 400, { code: 'INVALID', fields: { 'items.1.quantity': message } }),
    );
    await userEvent.type(field('Navel Orange'), '5');
    await userEvent.type(field('Butter Lettuce'), '7');
    await press('Tell the store');
    await waitFor(() => expectMistake(field('Butter Lettuce'), '7', message));
    expect(field('Navel Orange')).toHaveValue('5');
    expect(router.push).not.toHaveBeenCalled();
  });
});

describe('R7 a field speaks when somebody leaves it', () => {
  const DAY = 'Choose today or a day in the next 60 days';
  const leave = async (text: string) => {
    const { BRISBANE } = WAREHOUSES;
    open(<BringForm products={[makeProduct()]} warehouses={[BRISBANE]} foods={[]} today="2026-12-31" />);
    await userEvent.clear(field('On which day?'));
    if (text) await userEvent.type(field('On which day?'), text);
    await userEvent.tab();
    // The button of the calendar belongs to the field.
    expect(field('On which day?')).toBeValid();
    await userEvent.tab();
  };

  it.each([
    ['yesterday', '30 Dec 2026', DAY],
    ['today', '31 Dec 2026', null],
    ['the last day', '1 Mar 2027', null],
    ['one day later', '2 Mar 2027', DAY],
    ['a day that does not exist', '30 Feb 2027', DAY],
    ['words', 'rubbish', DAY],
    ['nothing', '', DAY],
  ])('says it for a day: %s', async (_name, typed, message) => {
    await leave(typed);
    const day = field('On which day?');
    if (message) expect(day).toHaveAccessibleDescription(expect.stringContaining(message));
    expect(day.matches('[aria-invalid="true"]')).toBe(message !== null);
    // Whoever goes on typing somewhere else is not called back.
    expect(day).not.toHaveFocus();
  });

  it('takes the words away as soon as a good day is chosen in the calendar', async () => {
    await leave('rubbish');
    await press('Choose a day');
    await press('Thursday 31 December');
    await waitFor(() => expect(field('On which day?')).toBeValid());
  });

  it('is quiet about a field that was only passed, and speaks after a change', async () => {
    const { BRISBANE } = WAREHOUSES;
    open(<BringForm products={[makeProduct()]} warehouses={[BRISBANE]} foods={[]} today="2026-12-31" />);
    await userEvent.click(field('To which store?'));
    await userEvent.tab();
    expect(field('To which store?')).toBeValid();
    await userEvent.type(field('Navel Orange'), '2001');
    await userEvent.tab();
    expect(field('Navel Orange')).toHaveAccessibleDescription(/from 1 to 2,000/);
    await userEvent.clear(field('Navel Orange'));
    await userEvent.tab();
    expect(field('Navel Orange')).toBeValid();
  });

  it('waits until a pressed button is released, because the words would move it away', async () => {
    const user = userEvent.setup();
    const { BRISBANE } = WAREHOUSES;
    open(<BringForm products={[makeProduct()]} warehouses={[BRISBANE]} foods={[]} today="2026-12-31" />);
    await user.type(field('Navel Orange'), '0');
    await user.pointer({
      keys: '[MouseLeft>]',
      target: screen.getByRole('button', { name: 'Choose a day' }),
    });
    expect(field('Navel Orange')).toBeValid();
    await user.pointer('[/MouseLeft]');
    await waitFor(() => expect(field('Navel Orange')).toBeInvalid());
  });
});

describe('R5, R7 a farmer offers food', () => {
  const terms = {
    sharePercent: 20,
    bulkSharePercent: 10,
    storePercent: 10,
    bulkStorePercent: 5,
    bonus: { percent: 0, aboveCents: 0 },
  };
  const offer = () => open(<ProductForm product={makeOwnProduct()} terms={terms} foods={[]} />);
  const PRICE = 'What you get, in dollars';

  it('says the range before the mistake, and what customers pay while the farmer types', async () => {
    offer();
    await userEvent.clear(field(PRICE));
    expect(field(PRICE)).toHaveAccessibleDescription(/From \$0\.50 to \$1,000\.00/);
    await userEvent.type(field(PRICE), '4');
    expect(field(PRICE)).toHaveAccessibleDescription('You get $4.00, customers pay $4.80.');
  });

  it.each(['0.49', '1000.01', 'abc'])('stops the price %s at its field', async (typed) => {
    const change = vi.spyOn(api, 'changeProduct');
    offer();
    await userEvent.clear(field(PRICE));
    await userEvent.type(field(PRICE), typed);
    await press('Save changes');
    expectMistake(field(PRICE), typed, '$0.50 to $1,000.00');
    expect(change).not.toHaveBeenCalled();
  });
});

describe('R4, R7 a store corrects a shelf', () => {
  const shelf = {
    product: { ...makeProduct(), lowStockAt: 5 },
    warehouse: WAREHOUSES.BRISBANE,
    quantity: 9,
  };
  it.each([
    ['0', 'other than 0'],
    ['2001', 'from -2,000 to 2,000'],
    ['-2001', 'from -2,000 to 2,000'],
  ])('stops %s and keeps the window open', async (typed, message) => {
    const send = vi.spyOn(api, 'changeStock');
    open(<StockButton shelf={shelf as never} />);
    await press('Correct Navel Orange in Brisbane');
    await userEvent.type(field('How many more or fewer?'), typed);
    await userEvent.type(field('Why?'), 'Counted again');
    await press('Correct the number');
    expectMistake(field('How many more or fewer?'), typed, message);
    expect(send).not.toHaveBeenCalled();
  });
});

describe('R5 the admin decides about a product', () => {
  const buttons = () => screen.getAllByRole('button').map((button) => button.textContent);

  it('approves or declines what waits, and takes out only what is in the shop', () => {
    const { unmount } = open(<ReviewButtons product={makeOwnProduct({ status: 'draft' })} />);
    expect(buttons()).toEqual(['Decline', 'Approve']);
    unmount();
    open(<ReviewButtons product={makeOwnProduct({ status: 'approved' })} />);
    expect(buttons()).toEqual(['Take out']);
  });

  it('needs a reason that the farmer can use', async () => {
    const reject = vi.spyOn(api, 'rejectProduct').mockResolvedValue(null);
    open(<ReviewButtons product={makeOwnProduct({ status: 'approved' })} />);
    await press('Take out Navel Orange');
    await press('Take it out of the shop');
    const why = field('Why does it leave the shop?');
    expectMistake(why, '', 'The farmer reads this text');
    expect(reject).not.toHaveBeenCalled();
    await userEvent.type(why, 'Out of season');
    await press('Take it out of the shop');
    expect(reject).toHaveBeenCalledExactlyOnceWith('p1', 'Out of season');
  });
});

describe('R3 somebody signs in', () => {
  it('reads what is wrong and keeps the email', async () => {
    const wrong = new ApiError('This email and password do not fit.', 401, { code: 'UNAUTHORIZED' });
    vi.spyOn(api, 'signIn').mockRejectedValue(wrong);
    open(<SignInForm next="/orders" />);
    await userEvent.type(field('Email'), 'grace@foodcart.example');
    await userEvent.type(field('Password'), 'not my password');
    await press('Sign in');
    expect(await screen.findByRole('alert')).toHaveTextContent('This email and password do not fit.');
    expect(field('Email')).toHaveValue('grace@foodcart.example');
  });
});
