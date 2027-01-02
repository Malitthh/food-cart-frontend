import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/api/browser';
import { ApiError } from '@/api/client';
import type { Job } from '@/api/platform-schemas';
import { GiveBack } from '@/features/jobs/give-back';
import { JobList } from '@/features/jobs/job-list';
import { OrderSteps } from '@/features/orders/order-steps';
import { RateForm } from '@/features/ratings/rate-form';
import { ToastProvider } from '@/ui/toast';
import { makeOrder } from '../support/make';

const router = { refresh: vi.fn(), push: vi.fn() };
vi.mock('next/navigation', () => ({ useRouter: () => router }));
beforeEach(() => vi.clearAllMocks());

const NOW = new Date('2027-01-02T02:00:00.000Z');
const job = (index: number): Job => ({
  id: `o${index}`,
  day: '2027-01-02',
  window: '17-20',
  store: { name: 'Riverside Fresh', town: 'New Farm' },
  suburb: `Suburb ${index}`,
  toStoreKm: 0.3,
  toDoorKm: 0.5,
  packs: index,
  payCents: 490,
});
const show = (children: React.ReactNode) => render(<ToastProvider>{children}</ToastProvider>);

describe('R13 a driver near the store', () => {
  const jobs = Array.from({ length: 8 }, (_, index) => job(index + 1));

  it('sees six jobs first and the rest on demand, so the page stays short', async () => {
    show(<JobList jobs={jobs} now={NOW} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
    await userEvent.click(screen.getByRole('button', { name: 'Show 2 more' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(8);
    expect(screen.queryByRole('button', { name: /^Show/ })).toBeNull();
  });

  it('says what the job pays before anybody says yes', () => {
    show(<JobList jobs={jobs.slice(0, 1)} now={NOW} />);
    expect(screen.getByText('$4.90')).toBeInTheDocument();
  });

  it('takes exactly the job that was pressed', async () => {
    const take = vi.spyOn(api, 'takeJob').mockResolvedValue({ id: 'r1' });
    show(<JobList jobs={jobs} now={NOW} />);
    const button = { name: 'Take the job from Riverside Fresh to Suburb 2' };
    await userEvent.click(screen.getByRole('button', button));
    expect(take).toHaveBeenCalledExactlyOnceWith('o2');
    expect(await screen.findByText(/^The job is yours/)).toBeInTheDocument();
  });

  it('hears it when somebody else was faster', async () => {
    const late = new ApiError('Somebody else took this job a moment ago.', 409, { code: 'CONFLICT' });
    vi.spyOn(api, 'takeJob').mockRejectedValue(late);
    show(<JobList jobs={jobs.slice(0, 1)} now={NOW} />);
    await userEvent.click(screen.getByRole('button'));
    expect(await screen.findByText(/Somebody else took this job/)).toBeInTheDocument();
  });

  it('gives a job back only after a second question', async () => {
    const give = vi.spyOn(api, 'giveBackRun').mockResolvedValue(null);
    show(<GiveBack runId="r1" />);
    await userEvent.click(screen.getByRole('button', { name: 'I cannot do this one' }));
    expect(give).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Yes, give it back' }));
    expect(give).toHaveBeenCalledExactlyOnceWith('r1');
    expect(router.push).toHaveBeenCalledWith('/drive');
  });
});

describe('R13 the steps of an order', () => {
  const at = '2027-01-02T02:00:00.000Z';
  const by = { name: null, role: 'store' as const };
  const draw = (change: Parameters<typeof makeOrder>[0]) => {
    render(<OrderSteps order={makeOrder(change)} />);
    return screen.getAllByRole('listitem');
  };

  it('show what is done, where it is now, and what comes', () => {
    const history = [
      { status: 'pending' as const, at, by },
      { status: 'processing' as const, at, by },
    ];
    const steps = draw({ status: 'processing', history });
    expect(steps.map((step) => step.dataset.state)).toEqual(['done', 'now', 'next', 'next']);
    expect(steps[1]).toHaveAttribute('aria-current', 'step');
    expect(steps[2]).toHaveTextContent('Not yet');
  });

  it('end with the day when it was cancelled, and promise nothing after that', () => {
    const history = [
      { status: 'pending' as const, at, by },
      { status: 'cancelled' as const, at, by },
    ];
    const steps = draw({ status: 'cancelled', history });
    expect(steps).toHaveLength(2);
    expect(steps[1]).not.toHaveTextContent('Not yet');
  });
});

describe('R13 a review after the delivery', () => {
  const ask = (own: { stars: number; text: string; at: string } | null) =>
    show(<RateForm orderId="o1" about="driver" rated={{ name: 'Mia', own }} />);

  it('needs stars, and goes to the one who was asked about', async () => {
    const rate = vi.spyOn(api, 'rateOrder').mockResolvedValue(null);
    ask(null);
    await userEvent.click(screen.getByRole('button', { name: 'Send review' }));
    expect(rate).not.toHaveBeenCalled();
    const stars = within(screen.getByRole('radiogroup', { name: 'Stars' })).getAllByRole('radio');
    await userEvent.click(stars[3] as HTMLElement);
    await userEvent.click(screen.getByRole('button', { name: 'Send review' }));
    expect(rate).toHaveBeenCalledExactlyOnceWith(
      'o1',
      expect.objectContaining({ about: 'driver', stars: 4 }),
    );
  });

  it('shows the own review again, and can be changed', () => {
    ask({ stars: 2, text: 'Late.', at: '2027-01-02T02:00:00.000Z' });
    expect(screen.getByLabelText(/In your words/)).toHaveValue('Late.');
    expect(screen.getByRole('button', { name: 'Save the change' })).toBeInTheDocument();
  });
});
