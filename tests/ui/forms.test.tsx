import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/api/browser';
import { ApiError } from '@/api/client';
import { SignInForm } from '@/features/account/sign-forms';
import { BringForm } from '@/features/farm/bring-form';
import { ProductForm } from '@/features/farm/product-form';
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
    await userEvent.selectOptions(field('To which warehouse?'), 'w2');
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
    await press('Tell the warehouse');
    expectMistake(field('Navel Orange'), typed, 'Enter a whole number from 1 to 2,000');
    expect(send).not.toHaveBeenCalled();
  });

  it.each([1, 2000])('sends %i, once, also when the button is pressed twice', async (packs) => {
    const send = await bring();
    send.mockReturnValue(new Promise(() => {}));
    await userEvent.type(field('Navel Orange'), String(packs));
    await userEvent.dblClick(screen.getByRole('button', { name: 'Tell the warehouse' }));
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
    await press('Tell the warehouse');
    await waitFor(() => expectMistake(field('Butter Lettuce'), '7', message));
    expect(field('Navel Orange')).toHaveValue('5');
    expect(router.push).not.toHaveBeenCalled();
  });
});

describe('R5, R7 a farmer offers food', () => {
  const terms = { sharePercent: 20, bulkSharePercent: 10, bonus: { percent: 0, aboveCents: 0 } };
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

describe('R4, R7 the office corrects a shelf', () => {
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

describe('R5 the office decides about a product', () => {
  const buttons = () => screen.getAllByRole('button').map((button) => button.textContent);

  it('approves or rejects what waits, and takes out only what is in the shop', () => {
    const { unmount } = open(<ReviewButtons product={makeOwnProduct({ status: 'draft' })} />);
    expect(buttons()).toEqual(['Reject', 'Approve']);
    unmount();
    open(<ReviewButtons product={makeOwnProduct({ status: 'approved' })} />);
    expect(buttons()).toEqual(['Take out']);
  });

  it.each(['offered', 'declined'] as const)('has nothing to decide when it is %s', (status) => {
    open(<ReviewButtons product={makeOwnProduct({ status })} />);
    expect(screen.queryByRole('button')).toBeNull();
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
