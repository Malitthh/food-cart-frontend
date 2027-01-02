import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { WINDOWS } from '@/api/schemas';
import { DeliveryTimes } from '@/features/delivery/delivery-times';
import { Ways } from '@/features/delivery/ways';
import { EatingOut } from '@/features/menus/eating-out';
import { ServingsField } from '@/features/menus/servings';
import { Button } from '@/ui/button';
import { NutritionTable } from '@/ui/nutrition-table';
import { makeNeed, makeWay, NUTRITION, WAREHOUSES } from '../support/make';

const { BRISBANE, IPSWICH } = WAREHOUSES;

describe('R2 the ways to deliver missing food', () => {
  const ways = [
    makeWay({ kind: 'transfer', from: IPSWICH, transferKm: 38, transferCents: 600, totalCents: 1990 }),
    makeWay({ kind: 'next', warehouse: IPSWICH, km: 35, totalCents: 2890 }),
  ];
  const quote = {
    warehouse: { ...BRISBANE, km: 8 },
    missing: [{ productId: 'p1', name: 'Salmon', wanted: 2, here: 0 }],
    ways,
  };

  it('says what is missing and chooses nothing for the customer', async () => {
    const onChoose = vi.fn();
    render(<Ways quote={quote} chosen={undefined} onChoose={onChoose} error="Choose how we bring it" />);
    const group = screen.getByRole('radiogroup', { name: 'Not everything is in Brisbane today' });
    expect(group).toHaveAccessibleDescription('Choose how we bring it');
    expect(screen.getByText('Brisbane has no Salmon today.')).toBeInTheDocument();
    for (const radio of within(group).getAllByRole('radio')) expect(radio).not.toBeChecked();

    await userEvent.click(within(group).getByRole('radio', { name: /^All from Ipswich/ }));
    expect(onChoose).toHaveBeenCalledExactlyOnceWith('next:w2:');
  });

  it('shows the price of each way before the choice', () => {
    render(<Ways quote={quote} chosen={undefined} onChoose={vi.fn()} />);
    expect(screen.getAllByText(/^\$(19\.90|28\.90)$/)).toHaveLength(2);
    expect(screen.getByText('Bringing it over').nextSibling).toHaveTextContent('$6.00');
  });

  it('is not there when nothing is missing', () => {
    const { container } = render(<Ways quote={{ ...quote, missing: [] }} chosen={ways[0]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('R2 the times to choose from', () => {
  it('warns only when a time is nearly gone', () => {
    const windows = [3, 2, 1, 0].map((left, index) => ({
      window: WINDOWS[index] ?? '08-11',
      left,
      open: true,
    }));
    render(<DeliveryTimes days={[{ day: '2026-05-02', windows }]} now={new Date()} error={undefined} />);
    expect(screen.getAllByText(/ left$|^Full$/).map(({ textContent }) => textContent)).toEqual([
      'Only 2 left',
      'Only 1 left',
      'Full',
    ]);
  });

  const NOON = new Date('2026-05-02T12:00:00+10:00');
  const showTimes = (day: string, open: boolean[]) => {
    const windows = WINDOWS.map((window, index) => ({ window, left: 3, open: open[index] ?? false }));
    render(<DeliveryTimes days={[{ day, windows }]} now={NOON} error={undefined} />);
    return screen.getAllByRole('radio').map((radio) => radio.closest('label')?.lastChild?.textContent);
  };
  const NO_ROOM = 'Not enough room for this basket';

  it('tells a time that is over from a time without room for this basket', () => {
    expect(showTimes('2026-05-02', [false, false, true, false])).toEqual(['Closed', 'Closed', '', NO_ROOM]);
  });

  it('never calls a time full when only this basket is too big for it', () => {
    expect(showTimes('2026-05-03', [])).toEqual([NO_ROOM, NO_ROOM, NO_ROOM, NO_ROOM]);
    expect(screen.getByRole('status')).toHaveTextContent('No time has enough room for this basket.');
  });
});

describe('R2 a button that is working cannot be pressed twice', () => {
  it('is disabled, says what it does, and has both texts in it so that its width stays', () => {
    const { rerender } = render(
      <Button data-testid="order" busyText="Placing your order…">
        Order for $13.90
      </Button>,
    );
    expect(screen.getByRole('button')).toBeEnabled();
    rerender(
      <Button data-testid="order" busy busyText="Placing your order…">
        Order for $13.90
      </Button>,
    );
    expect(screen.getByRole('button')).toBeDisabled();
    expect(screen.getByRole('button')).toHaveTextContent('Order for $13.90Placing your order…');
    expect(screen.getByText('Order for $13.90')).toHaveClass('invisible');
  });
});

describe('R8 the menu says what a person needs to know', () => {
  it('counts from 1 to 20 people', async () => {
    const onChange = vi.fn();
    const { rerender } = render(<ServingsField people={1} portion="normal" onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'One person less' }));
    expect(onChange).not.toHaveBeenCalled();
    rerender(<ServingsField people={20} portion="normal" onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'One person more' }));
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('radio', { name: 'Large' }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ portion: 'large' });
  });

  it('has a label with a dash where nobody knows the value', () => {
    render(<NutritionTable nutrition={{ ...NUTRITION, sugars: null }} title="Nutrition" per="per 100 g" />);
    expect(screen.getByRole('row', { name: 'sugars –' })).toBeInTheDocument();
    expect(screen.getByRole('row', { name: 'Energy 1,000 kJ (239 kcal)' })).toBeInTheDocument();
    expect(screen.getByText(/USDA FoodData Central, for the raw food/)).toBeInTheDocument();
  });

  it('names the source of each restaurant price once', () => {
    const eatingOut = {
      cents: 2248,
      dish: 'A pub meal',
      source: 'A newspaper',
      url: 'https://news.example/a',
    };
    const needs = {
      items: [makeNeed({}, 1)],
      missing: [],
      atHome: [],
      goodsCents: 3575,
      costCents: 1959,
      eatingOutCents: 4496,
      savedCents: 2537,
    };
    const { rerender } = render(<EatingOut needs={needs} dishes={[{ eatingOut }, { eatingOut }]} />);
    expect(screen.getByRole('link', { name: 'A newspaper' })).toHaveAttribute('rel', 'noopener');
    expect(screen.getByText('You save').nextSibling).toHaveTextContent('$25.37');

    rerender(<EatingOut needs={{ ...needs, costCents: null, savedCents: null }} dishes={[{ eatingOut }]} />);
    expect(screen.queryByText(/Eating out/)).not.toBeInTheDocument();
  });
});
