import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/api/browser';
import { ApiError } from '@/api/client';
import type { Way } from '@/api/schemas';
import { BasketProvider } from '@/features/basket/provider';
import { basket } from '@/features/basket/store';
import { Checkout } from '@/features/checkout/checkout';
import { makeOrder, makeQuote, makeWay } from '../support/make';

const replace = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));

const { address } = makeOrder();
const customer = { name: address.name, phone: address.phone, address, role: 'customer' as const };
const NOW = new Date('2027-01-01T01:00:00.000Z');

const costs = (change: Partial<Way>) =>
  vi.spyOn(api, 'quote').mockResolvedValue(makeQuote({ ways: [makeWay(change)] }));

/** The page as it is after the first price came. */
async function open() {
  render(
    <BasketProvider area={null} isBusiness={false}>
      <Checkout customer={customer} now={NOW} />
    </BasketProvider>,
  );
  await waitFor(() => expect(order()).toBeEnabled());
  return userEvent.setup();
}
const order = () => screen.getByRole('button', { name: /^Order/ });
const chooseTime = () => userEvent.click(screen.getByRole('radio'));

beforeEach(() => {
  replace.mockClear();
  basket.empty();
  basket.set('p1', 2, 450);
  costs({ totalCents: 1390 });
});

describe('R2 the customer pays what the screen said', () => {
  it('sends the price that stood on the button, once, also when it is pressed twice', async () => {
    let arrive = () => {};
    const place = vi.spyOn(api, 'placeOrder').mockImplementation(
      () =>
        new Promise((done) => {
          arrive = () => done(makeOrder());
        }),
    );
    await open();
    await chooseTime();
    expect(order()).toHaveTextContent('Order for $13.90');
    await userEvent.dblClick(order());
    expect(screen.getByRole('button', { name: /Placing your order/ })).toBeDisabled();
    expect(place).toHaveBeenCalledOnce();
    expect(place.mock.calls[0]?.[0]).toMatchObject({
      expectedCents: 1390,
      items: [{ productId: 'p1', quantity: 2 }],
      delivery: { day: '2027-01-02', window: '14-17' },
    });
    arrive();
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/orders/o1?placed=yes'));
  });

  it('shows a new price, both the old and the new, and waits for the customer', async () => {
    const place = vi
      .spyOn(api, 'placeOrder')
      .mockRejectedValue(new ApiError('The price has changed.', 409, { code: 'PRICE_CHANGED' }));
    await open();
    await chooseTime();
    costs({ totalCents: 1590 });
    await userEvent.click(order());
    expect(await screen.findByText(/It was \$13\.90, and now it is \$15\.90\./)).toBeInTheDocument();
    expect(order()).toHaveTextContent('Order for $15.90');
    expect(place).toHaveBeenCalledOnce();
    expect(replace).not.toHaveBeenCalled();
  });

  it('says that nobody knows when the answer is lost, and asks again with the same key', async () => {
    const place = vi.spyOn(api, 'placeOrder').mockRejectedValueOnce(new Error('lost'));
    place.mockResolvedValueOnce(makeOrder());
    await open();
    await chooseTime();
    await userEvent.click(order());
    expect(await screen.findByText(/we do not know if your order arrived/)).toBeInTheDocument();
    await userEvent.click(order());
    await waitFor(() => expect(place).toHaveBeenCalledTimes(2));
    expect(place.mock.calls[1]?.[1]).toBe(place.mock.calls[0]?.[1]);
  });

  it('puts a mistake at its field, goes there, keeps the rest and sends nothing', async () => {
    const place = vi.spyOn(api, 'placeOrder');
    await open();
    const street = screen.getByLabelText('Street and number');
    await userEvent.clear(street);
    await userEvent.click(order());
    expect(street).toBeInvalid();
    expect(street).toHaveFocus();
    expect(street).toHaveAccessibleDescription(/./);
    expect(screen.getByLabelText('Name')).toHaveValue('Emma Clarke');
    expect(place).not.toHaveBeenCalled();
  });

  it('asks for another time when the chosen one is full now', async () => {
    const full = new ApiError('This time is full now.', 409, { code: 'SLOT_FULL' });
    vi.spyOn(api, 'placeOrder').mockRejectedValue(full);
    await open();
    await chooseTime();
    await userEvent.click(order());
    expect(await screen.findByText('This time is full now.')).toBeInTheDocument();
    expect(screen.getByLabelText('Street and number')).toHaveValue('24 Example Street');
  });
});
