import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/api/browser';
import type { Role } from '@/api/schemas';
import { AddToBasket } from '@/features/basket/add-to-basket';
import { BasketCount, spokenCount } from '@/features/basket/basket-count';
import { BasketProvider, useBasketState } from '@/features/basket/provider';
import { basket } from '@/features/basket/store';
import { makeProduct, makeQuote } from '../support/make';

function Header() {
  const { count, checked, isChecking } = useBasketState();
  return (
    <a href="/basket" aria-label={spokenCount(count)}>
      <BasketCount count={count} cartWidth={30} />
      {isChecking ? 'counting' : checked?.quote.goodsCents}
    </a>
  );
}

function open(product = makeProduct(), role: Role = 'customer') {
  render(
    <BasketProvider area={null} role={role}>
      <Header />
      <AddToBasket product={product} />
    </BasketProvider>,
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

  it('lets a restaurant type a large number, up to the stock', async () => {
    const user = open(makeProduct({ stock: 300 }), 'restaurant');
    await user.click(add());
    const field = screen.getByRole('textbox', { name: 'Quantity of Navel Orange' });
    await user.clear(field);
    await user.type(field, '999{Enter}');
    expect(basket.read().lines[0]?.quantity).toBe(300);
  });

  it('asks the back end once for the price after three quick clicks', async () => {
    const user = open();
    await user.click(add());
    await user.click(stepper().getByRole('button', { name: 'One more' }));
    await user.click(stepper().getByRole('button', { name: 'One more' }));
    expect(await screen.findByText('900')).toBeInTheDocument();
    expect(api.quote).toHaveBeenCalledTimes(1);
    expect(api.quote).toHaveBeenCalledWith([{ productId: 'p1', quantity: 3 }], undefined);
  });
});

describe('R2 food that is not here is not sold as if it were', () => {
  it('shows no button when nobody has it', () => {
    open(makeProduct({ stock: 0, here: 0 }));
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows the way to the choices when only another warehouse has it', () => {
    open(makeProduct({ stock: 5, here: 0 }));
    expect(screen.getByRole('link', { name: 'See your options' })).toHaveAttribute('href', '/products/p1');
  });
});
