import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CalendarEntry } from '@/api/schemas';
import type { Shown } from '@/features/calendar/address';
import { Calendar } from '@/features/calendar/calendar';
import { makeEntry } from '../support/make';

const push = vi.fn();
let search = new URLSearchParams();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }), useSearchParams: () => search }));

const MONTH: Shown = { view: 'month', day: '2026-12-31' };
const place = { path: '/drive/calendar', usual: 'week', today: '2026-12-31' } as const;
const page = (shown: Shown, entries: CalendarEntry[] = [makeEntry('run')]) => (
  <Calendar place={place} shown={shown} entries={entries} viewer="driver" />
);
const day = (name: string) => screen.getByRole('link', { name: new RegExp(`^${name},`) });

beforeEach(() => {
  push.mockClear();
  search = new URLSearchParams();
  vi.spyOn(window.history, 'pushState').mockImplementation((_state, _title, url) => {
    search = new URL(String(url), 'http://shop.test').searchParams;
  });
});

describe('R11 the calendar', () => {
  it('names each day with what is on it, and marks today and the chosen day', () => {
    render(page(MONTH));
    const today = day('Thursday 31 December');
    expect(today).toHaveAccessibleName('Thursday 31 December, run: 3 homes');
    expect(today).toHaveAttribute('aria-current', 'date');
    expect(today.closest('td')).toHaveAttribute('aria-selected', 'true');
    expect(day('Wednesday 30 December')).toHaveAccessibleName('Wednesday 30 December, nothing planned');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('December 2026');
  });

  it('shows another day of the month without asking the server', async () => {
    const shop = render(page(MONTH));
    await userEvent.click(day('Tuesday 29 December'));
    shop.rerender(page(MONTH));
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Tuesday 29 December');
    expect(screen.getByText('Nothing on this day.')).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it('has one tab stop, and the arrows walk from day to day', async () => {
    render(page(MONTH));
    const grid = screen.getByRole('grid', { name: 'December 2026' });
    const stops = within(grid)
      .getAllByRole('link')
      .filter((link) => link.tabIndex === 0);
    expect(stops).toEqual([day('Thursday 31 December')]);
    act(() => day('Thursday 31 December').focus());
    await userEvent.keyboard('{ArrowUp}{ArrowLeft}');
    expect(day('Wednesday 23 December')).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(day('Monday 21 December')).toHaveFocus();
  });

  it('loads the next month when an arrow leaves this one, and the focus goes along', async () => {
    const shop = render(page(MONTH));
    act(() => day('Thursday 31 December').focus());
    await userEvent.keyboard('{ArrowRight}');
    expect(push).toHaveBeenCalledWith('/drive/calendar?view=month&day=2027-01-01', { scroll: false });
    search = new URLSearchParams('view=month&day=2027-01-01');
    shop.rerender(page({ view: 'month', day: '2027-01-01' }, []));
    expect(day('Friday 1 January')).toHaveFocus();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('January 2027');
  });

  it('shows a week with one line for each delivery time', () => {
    render(page({ ...MONTH, view: 'week' }));
    const table = within(screen.getByRole('table', { name: 'The week, by delivery time' }));
    const times = table.getAllByRole('rowheader').map((cell) => cell.textContent);
    expect(times).toEqual(['8 to 11 am', '11 am to 2 pm', '2 to 5 pm', '5 to 8 pm']);
    const evening = table.getByRole('row', { name: /^5 to 8 pm/ });
    const run = within(evening).getByRole('link', { name: /3 homes/ });
    expect(run).toHaveAttribute('href', '/drive/r1');
    // Monday is the first cell after the time, so Thursday is the fourth.
    expect(within(evening).getAllByRole('cell')[3]).toContainElement(run);
  });

  it('gives what has no time a line of its own, and folds a long list', () => {
    const goods = ['a', 'b', 'c', 'd'].map((id) => makeEntry('transfer', { id }));
    render(page({ ...MONTH, view: 'week' }, goods));
    const row = within(screen.getByRole('row', { name: /^All day/ }));
    expect(row.getByRole('link', { name: '2 more' })).toHaveAttribute('href', '/drive/calendar?view=month');
  });
});
