'use client';

import { api } from '@/api/browser';
import type { Stop } from '@/api/schemas';
import { formatMoney } from '@/lib/money';
import { BigMoney } from '@/ui/big-money';
import { Button } from '@/ui/button';
import { Confirm } from '@/ui/confirm';
import { Icon } from '@/ui/icon';
import { useAction } from '@/ui/use-action';

export function StartRun({ id, warehouse }: { id: string; warehouse: string }) {
  const { run, isBusy } = useAction();
  return (
    <Button
      data-testid="start-run"
      icon="wheel"
      busy={isBusy}
      onClick={() => run(() => api.startRun(id), `Go to ${warehouse} first`)}
    >
      Start this run
    </Button>
  );
}

/**
 * The point is the middle of the suburb. A marker there would look like the door, so there is none,
 * and it is rounded to about a kilometre: another website must not learn where somebody lives.
 */
export const suburbMap = ({ lat, lng }: Pick<Stop, 'lat' | 'lng'>) =>
  `https://www.openstreetmap.org/#map=14/${(lat ?? 0).toFixed(2)}/${(lng ?? 0).toFixed(2)}`;

type Props = { runId: string; stop: Stop; index: number; count: number };

/** The one place that matters now, in large letters: a driver looks at it for a second. */
export function NextStop({ runId, stop, index, count }: Props) {
  const { run, isBusy } = useAction();
  const { kind, name, line1, line2, city, postalCode, phone, orders, cashCents } = stop;
  const cash = cashCents === null ? '' : ` and you have ${formatMoney(cashCents)}`;
  const isWarehouse = kind === 'warehouse';
  const finish = () =>
    run(() => api.finishStop(runId, index), isWarehouse ? 'Loaded. Have a good trip.' : `${name} is done`);
  return (
    <section
      data-testid="next-section"
      aria-labelledby="next"
      className="rounded-lg border-2 border-primary p-5"
    >
      <p className="font-semibold text-primary">
        Stop {index + 1} of {count}
      </p>
      <h2 id="next" className="mt-1 text-title">
        {isWarehouse ? `Load at ${name}` : name}
      </h2>
      <address className="mt-2 text-lg not-italic wrap-anywhere">
        {[line1, line2, `${city} ${postalCode}`].filter(Boolean).map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </address>
      <div className="mt-4 flex flex-wrap gap-3">
        {phone && (
          <a
            data-testid="call-customer"
            href={`tel:${phone.replaceAll(' ', '')}`}
            className="btn btn-line state"
          >
            <Icon name="phone" size={20} />
            {phone}
          </a>
        )}
        <a
          data-testid="open-map"
          href={suburbMap(stop)}
          target="_blank"
          rel="noreferrer"
          className="btn btn-line state"
        >
          <Icon name="pin" size={20} />
          Map of the suburb
        </a>
      </div>
      {orders.map((order) => (
        <div key={order.id} className="mt-5 border-t border-line pt-4">
          <h3 className="font-bold tabular-nums">{order.number}</h3>
          <ul data-testid="stop-products" className="mt-1">
            {order.items.map((item) => (
              <li data-testid="stop-product" key={item.name} className="tabular-nums">
                {item.quantity} × {item.name}, {item.unit}
              </li>
            ))}
          </ul>
        </div>
      ))}
      {cashCents !== null && (
        <p className="mt-5 border-t border-line pt-4 text-lg">
          Take <BigMoney cents={cashCents} className="text-title" /> in cash
        </p>
      )}
      <Confirm
        testId="stop-done"
        className="mt-5 w-full"
        look="filled"
        button={isWarehouse ? 'Everything is loaded' : 'Delivered'}
        title={isWarehouse ? 'Do you have everything?' : `Is ${name} done?`}
        yes={isWarehouse ? 'Yes, go on' : 'Yes, delivered'}
        isBusy={isBusy}
        onYes={finish}
      >
        {isWarehouse
          ? 'All customers of this run then see that their food is on its way.'
          : `The food is at the door${cash}. You cannot undo this.`}
      </Confirm>
    </section>
  );
}
