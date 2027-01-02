import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/api/browser';
import { ApiError } from '@/api/client';
import type { Shelf } from '@/api/schemas';
import { RecordPayout } from '@/features/admin/record-payout';
import { RingChart } from '@/features/admin/ring-chart';
import { AddUser } from '@/features/admin/user-buttons';
import { LiveOrder } from '@/features/orders/live-order';
import { suburbMap } from '@/features/runs/drive';
import { AskFarm } from '@/features/staff/stock-buttons';
import { ToastProvider } from '@/ui/toast';
import { makeOrder } from '../support/make';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));
beforeEach(() => refresh.mockClear());

describe('R5 the admin pays a farm', () => {
  const payout = {
    payee: { kind: 'farm' as const, id: 'f1', name: 'Hillside Farm' },
    unpaidCents: 60000,
    bonusCents: 500,
    orders: 9,
  };
  const open = async () => {
    render(
      <ToastProvider>
        <RecordPayout payout={{ ...payout, payCents: 60500 }} />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Record payout, Hillside Farm' }));
    return screen.getByRole('dialog', { name: 'Did you pay $605.00 to Hillside Farm?' });
  };

  it('shows what the food earned, the bonus and the sum, and records exactly that sum', async () => {
    const record = vi.spyOn(api, 'recordPayout').mockResolvedValue(null);
    expect(await open()).toHaveTextContent('That is $600.00 for the food and a bonus of $5.00.');
    await userEvent.click(screen.getByRole('button', { name: 'Yes, it is paid' }));
    expect(record).toHaveBeenCalledExactlyOnceWith(payout.payee, 60500);
  });

  it('says that nothing was recorded when the farm sold more meanwhile, and loads the new amount', async () => {
    const changed = new ApiError('More was sold.', 409, { code: 'PAYOUT_CHANGED' });
    vi.spyOn(api, 'recordPayout').mockRejectedValue(changed);
    await open();
    await userEvent.click(screen.getByRole('button', { name: 'Yes, it is paid' }));
    expect(
      await screen.findByText(/^Nothing was written down: Hillside Farm earned more/),
    ).toBeInTheDocument();
    expect(refresh).toHaveBeenCalledOnce();
  });
});

describe('R5 the ring of what people bought', () => {
  const draw = (...cents: number[]) =>
    render(
      <RingChart
        title="What people bought"
        heading="Food"
        parts={['Vegetables', 'Meat & Fish'].map((name, index) => ({ name, cents: cents[index] ?? 0 }))}
        unit="food sold"
        empty="Nothing was sold in this time."
      />,
    ).container;

  it('says in a table what the ring shows', () => {
    draw(7500, 2500);
    expect(screen.getByRole('row', { name: 'Vegetables $75.00 75%' })).toBeVisible();
    expect(screen.getByRole('row', { name: 'Meat & Fish $25.00 25%' })).toBeVisible();
  });

  it('shows the chosen part in the middle, by keyboard too, and the sum again afterwards', async () => {
    const middle = draw(7500, 2500).querySelector('.share-middle');
    expect(middle).toHaveTextContent('$100.00food sold');
    await userEvent.tab();
    await userEvent.tab();
    expect(middle).toHaveTextContent('$25.00Meat & Fish25%');
    await userEvent.tab();
    expect(middle).toHaveTextContent('$100.00food sold');
  });

  it('is a calm sentence when nothing was sold', () => {
    const page = draw(0, 0);
    expect(page).toHaveTextContent('Nothing was sold in this time.');
    expect(page.querySelector('svg, table')).toBeNull();
    expect(page).not.toHaveTextContent('NaN');
  });
});

describe('R5 the admin adds a user', () => {
  it('reads the same rule for the password that the form checks', async () => {
    render(<AddUser />);
    await userEvent.click(screen.getByRole('button', { name: 'Add a user' }));
    expect(screen.getByLabelText('First password')).toHaveAccessibleDescription(/^12 characters or more/);
  });
});

describe('R4 a store asks the farm for more', () => {
  const now = new Date('2027-01-02T02:00:00.000Z');
  const shelf = {
    product: { id: 'p1', name: 'Navel Orange', unit: '1 kg', image: 'orange', category: 'fruit' as const },
    warehouse: { id: 'w1', name: 'Riverside Fresh' },
    ...{ quantity: 3, lowStockAt: 10, askedAt: null, coming: 0 },
  };
  const draw = (change: Partial<Shelf> = {}) => {
    render(
      <ToastProvider>
        <AskFarm shelf={{ ...shelf, ...change }} now={now} />
      </ToastProvider>,
    );
    return screen.queryByRole('button', { name: 'Ask the farm for more Navel Orange' });
  };

  it('with one press', async () => {
    const ask = vi.spyOn(api, 'askFarm').mockResolvedValue(null);
    await userEvent.click(draw() ?? document.body);
    expect(ask).toHaveBeenCalledExactlyOnceWith('p1', 'w1');
    expect(await screen.findByText('The farm knows that you need Navel Orange')).toBeInTheDocument();
  });

  it.each([
    ['there is enough', { quantity: 11 }, false],
    ['it is just low', { quantity: 10 }, true],
    // 00:30 in Brisbane on the same day, although it is still yesterday in London.
    ['it was asked today', { askedAt: '2027-01-01T14:30:00.000Z' }, false],
    ['it was asked yesterday', { askedAt: '2027-01-01T13:30:00.000Z' }, true],
  ])('only when that helps: %s', (_, change, isThere) => {
    expect(draw(change) !== null).toBe(isThere);
  });
});

describe('R4 a customer who watches the order', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());
  const shipped = (stopsBefore: number) =>
    makeOrder({ status: 'shipped', trip: { driver: 'Noah', plate: '123 ABC', stopsBefore } });

  it.each([
    [2, 0],
    [1, 1],
  ])('with 2 stops before and then %i, the page loads again %i times', async (stops, times) => {
    vi.spyOn(api, 'order').mockResolvedValue(shipped(stops));
    render(<LiveOrder {...shipped(2)} />);
    await act(() => vi.advanceTimersByTimeAsync(15_000));
    expect(refresh).toHaveBeenCalledTimes(times);
  });
});

describe('R3 the map of the driver', () => {
  it('sends another website only the suburb, without a marker', () => {
    expect(suburbMap({ lat: -27.468_912, lng: 153.051_234 })).toBe(
      'https://www.openstreetmap.org/#map=14/-27.47/153.05',
    );
  });
});
