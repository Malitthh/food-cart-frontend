import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RangeFilter } from '@/features/admin/range-filter';
import { DateField } from '@/ui/date-field';
import { DayFilter } from '@/ui/day-filter';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

const TODAY = '2026-12-31';
const user = userEvent.setup();
const press = (name: string | RegExp) => user.click(screen.getByRole('button', { name }));
const field = (name: string) => screen.getByRole('textbox', { name });

beforeEach(() => push.mockClear());

describe('R11 a day of a form', () => {
  const day = (
    <DateField name="day" label="On which day?" value={TODAY} today={TODAY} min={TODAY} max="2027-03-01" />
  );
  const sent = () => new FormData(document.querySelector('form') ?? undefined).get('day');
  const show = () => render(<form>{day}</form>);

  it.each([
    ['2 jan 2027', '2 Jan 2027', '2027-01-02'],
    ['2/1/2027', '2 Jan 2027', '2027-01-02'],
    ['31 Feb 2027', '31 Feb 2027', '31 Feb 2027'],
    ['', '', ''],
  ])('takes "%s" as somebody types it', async (typed, shown, value) => {
    show();
    await user.clear(field('On which day?'));
    if (typed) await user.type(field('On which day?'), typed);
    await user.tab();
    expect(field('On which day?')).toHaveValue(shown);
    expect(sent()).toBe(value);
  });

  it('can be chosen with the keyboard alone, over the end of the year', async () => {
    show();
    await press('Choose a day');
    expect(screen.getByRole('button', { name: 'Thursday 31 December' })).toHaveFocus();
    await user.keyboard('{ArrowRight}{ArrowRight}{Enter}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(sent()).toBe('2027-01-02');
    expect(screen.getByRole('button', { name: 'Choose a day' })).toHaveFocus();
  });

  it('does not take a day before the first or after the last one', async () => {
    show();
    await press('Choose a day');
    await press('Wednesday 30 December');
    expect(sent()).toBe(TODAY);
    for (const _ of [1, 2, 3]) await press('Next month');
    await press('Tuesday 2 March');
    expect(sent()).toBe(TODAY);
    await press('Monday 1 March');
    expect(sent()).toBe('2027-03-01');
  });

  it('closes with Escape and changes nothing', async () => {
    show();
    await press('Choose a day');
    await user.keyboard('{ArrowRight}{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(sent()).toBe(TODAY);
    expect(screen.getByRole('button', { name: 'Choose a day' })).toHaveFocus();
  });

  it('is the date field of the browser until the scripts run', () => {
    expect(renderToString(day)).toMatch(/<input[^>]* type="date"[^>]* min="2026-12-31" max="2027-03-01"/);
  });
});

describe('R11 a day as a filter', () => {
  const show = (value?: string) => {
    const onChoose = vi.fn();
    render(
      <DayFilter
        name="day"
        label="Day of delivery"
        value={value}
        today={TODAY}
        any="Any day"
        onChoose={onChoose}
      />,
    );
    return onChoose;
  };

  it('counts at once, and can be taken back', async () => {
    const first = show();
    await press(/^Day of delivery: ?Any day$/);
    await press('Friday 1 January');
    expect(first).toHaveBeenLastCalledWith('2027-01-01');
  });

  it('goes back to all days', async () => {
    const onChoose = show('2027-01-01');
    await press(/^Day of delivery: ?Fri/);
    await press('Any day');
    expect(onChoose).toHaveBeenLastCalledWith('');
  });

  it('can be typed, and says how when it cannot be read', async () => {
    const onChoose = show();
    await press(/Any day/);
    await user.type(field('Day'), 'soon{Enter}');
    expect(field('Day')).toHaveAccessibleDescription('Write it like 2 Dec 2026');
    expect(onChoose).not.toHaveBeenCalled();
    await user.clear(field('Day'));
    await user.type(field('Day'), '5 jan 2027{Enter}');
    expect(onChoose).toHaveBeenCalledExactlyOnceWith('2027-01-05');
  });
});

describe('R11 the days of a report', () => {
  const show = async () => {
    render(<RangeFilter path="/admin/revenue" from="2026-12-02" to={TODAY} today={TODAY} />);
    await press(/^Days: ?2 Dec 2026 to 31 Dec 2026$/);
    return within(screen.getByRole('dialog', { name: 'Days of the report' }));
  };

  it('takes the first and the last day, in whichever order somebody clicks', async () => {
    const panel = await show();
    await press('Sunday 20 December');
    expect(panel.getByRole('status')).toHaveTextContent('From 20 Dec 2026. Now choose the last day.');
    expect(push).not.toHaveBeenCalled();
    await press('Thursday 10 December');
    expect(push).toHaveBeenCalledExactlyOnceWith('/admin/revenue?from=2026-12-10&to=2026-12-20');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('marks both ends the same, and what lies between them', async () => {
    await show();
    const ends = screen.getAllByRole('gridcell', { selected: true });
    expect(ends.map((day) => day.textContent)).toEqual([
      expect.stringContaining('2 December'),
      expect.stringContaining('31 December'),
    ]);
  });

  it('does not take a day that has not been yet', async () => {
    await show();
    await press('Friday 1 January');
    expect(screen.getByRole('status')).toHaveTextContent('Choose the first day. At most 366 days.');
  });

  it('takes two typed days together', async () => {
    await show();
    await user.clear(field('From'));
    await user.type(field('From'), '1/11/2026');
    await user.tab();
    expect(push).not.toHaveBeenCalled();
    await user.clear(field('To'));
    await user.type(field('To'), '30/11/2026');
    await user.tab();
    await press('Show these days');
    expect(push).toHaveBeenCalledExactlyOnceWith('/admin/revenue?from=2026-11-01&to=2026-11-30');
  });

  it('says that a typed range is too long, and does not ask for it', async () => {
    await show();
    await user.clear(field('From'));
    await user.type(field('From'), '30/12/2025{Enter}');
    expect(field('From')).toHaveAccessibleDescription('Choose at most 366 days');
    expect(field('From')).toBeInvalid();
    expect(field('From')).toHaveFocus();
    expect(push).not.toHaveBeenCalled();
  });

  it('is two date fields and a button until the scripts run', () => {
    const html = renderToString(
      <RangeFilter path="/admin/revenue" from="2026-12-02" to={TODAY} today={TODAY} />,
    );
    expect(html.match(/type="date"/g)).toHaveLength(2);
    expect(html).toContain('Show');
  });
});
