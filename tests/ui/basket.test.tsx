import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/api/browser';
import { AddToBasket } from '@/features/basket/add-to-basket';
import { BasketIcon, useBasketWords } from '@/features/basket/basket-icon';
import { BasketProvider, useBasketState } from '@/features/basket/provider';
import { basket } from '@/features/basket/store';
import { StockNote } from '@/features/shop/stock-note';
import { ToastProvider } from '@/ui/toast';
import { makeProduct, makeQuote } from '../support/make';

function Header() {
  const { isChecking } = useBasketState();
  const { count, sum, spoken } = useBasketWords();
  return (
    <a href="/basket" aria-label={spoken}>
      <BasketIcon count={count} />
      {isChecking ? 'counting' : sum}
    </a>
  );
}

function open(product = makeProduct(), isBusiness = false) {
  render(
    <ToastProvider>
      <BasketProvider area={null} isBusiness={isBusiness}>
        <Header />
        <AddToBasket product={product} />
      </BasketProvider>
    </ToastProvider>,
  );
  return userEvent.setup();
}

const add = () => screen.getByRole('button', { name: 'Add Navel Orange to basket' });
const stepper = () => within(screen.getByRole('group', { name: 'Quantity of Navel Orange' }));

beforeEach(() => {
  basket.empty();
  vi.spyOn(api, 'quote').mockResolvedValue(makeQuote());
});

describe('R1 adding food to the basket', () => {
  it('turns the button into a stepper, counts in the header, and tells a screen reader', async () => {
    const user = open();
    await user.click(add());
    expect(stepper().getByRole('status')).toHaveTextContent('1');
    expect(screen.getByRole('link', { name: 'Basket, 1 item' })).toBeInTheDocument();
    expect(screen.getByText('1 × Navel Orange in the basket')).toHaveAttribute('role', 'status');
  });

  it('keeps the keyboard where it was, in both directions', async () => {
    const user = open();
    add().focus();
    await user.keyboard('{Enter}');
    expect(stepper().getByRole('button', { name: 'One more' })).toHaveFocus();
    await user.click(stepper().getByRole('button', { name: 'Remove Navel Orange' }));
    expect(add()).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Basket, 0 items' })).toBeInTheDocument();
  });

  it('stops at what is in stock, and keeps the button reachable to say why', async () => {
    const user = open(makeProduct({ stock: 2 }));
    await user.click(add());
    await user.click(stepper().getByRole('button', { name: 'One more' }));
    const full = stepper().getByRole('button', { name: 'One more. There are no more than 2' });
    expect(full).toHaveAttribute('aria-disabled', 'true');
    await user.click(full);
    expect(basket.read().lines[0]?.quantity).toBe(2);
  });

  it.each([
    ['1', 1],
    ['500', 500],
    [' 20 ', 20],
    ['501', null],
    ['0', null],
    ['-3', null],
    ['2.5', null],
    ['1e2', null],
    ['ten', null],
    ['', null],
  ])('lets a restaurant type "%s" or says what is allowed, up to the limit', async (typed, saved) => {
    const user = open(makeProduct({ stock: 10 }), true);
    await user.click(add());
    await user.click(stepper().getByRole('button', { name: 'One more' }));
    const field = () => screen.getByRole('textbox', { name: 'Quantity of Navel Orange' });
    await user.clear(field());
    if (typed) await user.type(field(), typed);
    await user.keyboard('{Enter}');
    expect(basket.read().lines[0]?.quantity).toBe(saved ?? 2);
    expect(field()).toHaveValue(String(saved ?? 2));
    const help = screen.queryByText('Enter a whole number from 1 to 500');
    expect(help !== null).toBe(saved === null);
  });

  it('asks the back end once for the price after three quick clicks', async () => {
    const user = open();
    await user.click(add());
    await user.click(stepper().getByRole('button', { name: 'One more' }));
    await user.click(stepper().getByRole('button', { name: 'One more' }));
    expect(await screen.findByText('$9.00')).toBeInTheDocument();
    expect(api.quote).toHaveBeenCalledTimes(1);
    expect(api.quote).toHaveBeenCalledWith([{ productId: 'p1', quantity: 3 }], undefined);
  });
});

describe('R1 one key for one order', () => {
  const more = () => basket.set('p1', basket.read().lines.length + 1, 450);

  it('makes a new key when the basket changes', () => {
    more();
    const before = basket.read().orderKey;
    more();
    expect(basket.read().orderKey).not.toBe(before);
  });

  it('keeps the key while nobody knows if the order arrived, also when the basket changes', () => {
    more();
    const { orderKey } = basket.read();
    basket.sending();
    more();
    expect(basket.read().orderKey).toBe(orderKey);
    basket.settled();
    expect(basket.read().orderKey).not.toBe(orderKey);
  });
});

describe('R3 the shelf', () => {
  it('says how many are left only when there are few', () => {
    const { rerender } = render(<StockNote product={{ stock: 9, here: 9 }} place="Brisbane" />);
    expect(screen.getByText('Only 9 left')).toBeInTheDocument();
    rerender(<StockNote product={{ stock: 10, here: 10 }} place="Brisbane" />);
    expect(screen.getByText('In stock')).toBeInTheDocument();
  });
});

describe('R2 food that is not here is not sold as if it were', () => {
  it('keeps the button when nobody has it, says why, and does nothing', async () => {
    const user = open(makeProduct({ stock: 0, here: 0 }));
    const button = screen.getByRole('button', { name: 'Add Navel Orange, sold out' });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    await user.tab();
    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.click(button);
    expect(basket.read().lines).toEqual([]);
  });

  it('shows the way to the choices when only another warehouse has it', () => {
    open(makeProduct({ stock: 5, here: 0 }));
    expect(screen.getByRole('link', { name: 'See your options' })).toHaveAttribute('href', '/products/p1');
  });
});
