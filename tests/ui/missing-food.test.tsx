import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/api/browser';
import type { Quote } from '@/api/schemas';
import type { Area } from '@/features/area/place';
import { BasketContents } from '@/features/basket/contents';
import { BasketProvider } from '@/features/basket/provider';
import { basket } from '@/features/basket/store';
import { ToastProvider } from '@/ui/toast';
import { makeQuote, makeWay, WAREHOUSES } from '../support/make';

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

const { BRISBANE, IPSWICH } = WAREHOUSES;
const mandarin = {
  ...{ productId: 'p2', name: 'Imperial Mandarin', unit: '1 kg', image: 'mandarin', photoId: null },
  ...{ priceCents: 440, normalCents: 480 },
};
const lacking = (here: number): Partial<Quote> => ({
  missing: [{ productId: 'p1', name: 'Navel Orange', wanted: 3, here, similar: [mandarin] }],
  ways: [makeWay({ kind: 'transfer', from: IPSWICH, transferKm: 38, transferCents: 276 })],
});
const area: Area = {
  ...{ to: { city: 'Chermside', postalCode: '4032' }, km: 12, delivers: true, isSaved: false },
  warehouse: { ...BRISBANE, postalCode: '4005', lat: 0, lng: 0, rating: { average: null, count: 0 } },
  farFromCents: null,
};

async function open(quote: Partial<Quote>) {
  vi.spyOn(api, 'quote').mockResolvedValue(makeQuote(quote));
  render(
    <ToastProvider>
      <BasketProvider area={area} isBusiness={false}>
        <BasketContents isPage />
      </BasketProvider>
    </ToastProvider>,
  );
  await waitFor(() => expect(api.quote).toHaveBeenCalled());
  return userEvent.setup();
}
const inBasket = () => basket.read().lines;

beforeEach(() => {
  basket.empty();
  basket.set('p1', 3, 450);
});

describe('R2 the customer decides about food that the store lacks', () => {
  it('takes something like it, as many as before, and remembers the price in the shop', async () => {
    const user = await open(lacking(0));
    const choices = await screen.findByRole('list', { name: 'Instead of Navel Orange' });
    expect(within(choices).getByText(/\$4\.40/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Take Imperial Mandarin instead of Navel Orange' }));
    // 480 and not 440: with a bulk price here, the basket would call the normal price news.
    expect(inBasket()).toEqual([{ productId: 'p2', quantity: 3, seenCents: 480 }]);
    expect(
      screen.getByText('Imperial Mandarin is in the basket instead of Navel Orange'),
    ).toBeInTheDocument();
  });

  it('takes what is there, when some of it is', async () => {
    const user = await open(lacking(2));
    await user.click(await screen.findByRole('button', { name: 'Take only 2 Navel Orange' }));
    expect(inBasket()).toEqual([{ productId: 'p1', quantity: 2, seenCents: 450 }]);
  });

  it('leaves it out, and never offers to take none', async () => {
    const user = await open(lacking(0));
    await user.click(await screen.findByRole('button', { name: 'Leave out Navel Orange' }));
    expect(inBasket()).toEqual([]);
    expect(screen.queryByRole('button', { name: /^Take only/ })).toBeNull();
  });

  it('can still wait for it, and nothing is chosen before', async () => {
    const user = await open(lacking(0));
    const wait = await screen.findByRole('radio', { name: /^Wait for it, from Brisbane/ });
    expect(wait).not.toBeChecked();
    await user.click(wait);
    expect(wait).toBeChecked();
  });
});

describe('R2 a place that is far from every store', () => {
  const nobody = { warehouse: null, ways: [] };

  it('is told at once that nobody comes', async () => {
    await open({ ...nobody, problem: 'TOO_FAR' });
    expect(await screen.findByText(/^Chermside is too far from all our stores/)).toBeInTheDocument();
  });

  it('hears how much more a restaurant has to order', async () => {
    await open({ ...nobody, problem: 'TOO_SMALL_FOR_FAR', goodsCents: 24_000 });
    expect(
      await screen.findByText(/orders from \$300\.00\. Add \$60\.00 more/),
    ).toBeInTheDocument();
  });

  it('sees why the way costs more, and no promise of a free one', async () => {
    await open({ warehouse: { ...BRISBANE, km: 43 } });
    expect(await screen.findByText(/Each km after the first 20 costs extra/)).toBeInTheDocument();
    expect(screen.queryByText(/free delivery/)).toBeNull();
  });
});
