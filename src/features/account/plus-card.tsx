'use client';

import { api } from '@/api/browser';
import type { Prices, User } from '@/api/schemas';
import { BRAND } from '@/lib/brand';
import { formatDay } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import { Button } from '@/ui/button';
import { useAction } from '@/ui/use-action';

/** Plus costs nothing at this moment: the back end puts it on the next order, and the driver takes the cash. */
export function PlusCard({ plus, prices }: { plus: User['plus']; prices: Prices }) {
  const { run, isBusy } = useAction();
  const { cents, days, freeFromCents } = prices.plus;
  const change = (active: boolean) =>
    run(() => api.savePlus(active), active ? `${BRAND} Plus is on` : `${BRAND} Plus is off`);
  return (
    <section data-testid="plus-section" aria-labelledby="plus" className="self-start">
      <h2 id="plus" className="text-heading">
        {BRAND} Plus
      </h2>
      <p className="mt-2">
        Free delivery near our stores from {formatMoney(freeFromCents)} of food, and not only from{' '}
        {formatMoney(prices.freeFromCents)}. It costs {formatMoney(cents)} for {days} days and comes on your
        next order.
      </p>
      {plus.until && (
        <p className="mt-3 font-semibold">
          {plus.active ? 'Paid' : 'Switched off, but paid'} until {formatDay(plus.until)}
        </p>
      )}
      <Button
        data-testid="plus-switch"
        className="mt-5"
        look={plus.active ? 'line' : 'filled'}
        busy={isBusy}
        onClick={() => change(!plus.active)}
      >
        {plus.active ? 'Switch Plus off' : 'Try Plus'}
      </Button>
    </section>
  );
}
