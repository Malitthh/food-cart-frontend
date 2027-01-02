import type { Run, Stop } from '@/api/schemas';
import type { MapPlace } from '@/features/map/places-map';
import { cx } from '@/lib/cx';
import { formatMoment } from '@/lib/dates';
import { formatMoney } from '@/lib/money';

/** The stops in the order in which the driver makes them. */
export function StopList({ stops }: Pick<Run, 'stops'>) {
  return (
    <ol data-testid="stop-list" className="divide-y divide-line border-y border-line">
      {stops.map((stop, index) => (
        <li
          data-testid="stop"
          key={stopKey(stop)}
          className="stop grid grid-cols-[2rem_minmax(0,1fr)_auto] gap-x-3 py-3.5"
        >
          <span
            className={cx(
              'grid size-7 place-items-center rounded-full text-[0.875rem] font-bold tabular-nums',
              stop.doneAt ? 'bg-leaf-soft text-on-leaf-soft' : 'bg-surface-high',
            )}
          >
            {index + 1}
          </span>
          <div>
            <p className="font-semibold">
              {stop.kind === 'warehouse' ? `Load at ${stop.name}` : (stop.name ?? 'A home')}
            </p>
            <p className="text-[0.9375rem] text-ink-soft">
              {[stop.line1, stop.line2, `${stop.city} ${stop.postalCode}`].filter(Boolean).join(', ')}
            </p>
            <p className="text-[0.9375rem] text-ink-soft tabular-nums">
              {stop.orders.map((order) => (
                <span key={order.id} className="mr-3 inline-block">
                  {order.number}
                </span>
              ))}
            </p>
          </div>
          <div className="text-right text-[0.9375rem]">
            {stop.cashCents !== null && (
              <p className="font-semibold tabular-nums">{formatMoney(stop.cashCents)}</p>
            )}
            <p className="text-ink-soft">{stop.doneAt ? formatMoment(stop.doneAt) : 'Not yet'}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Homes of a finished run have no point any more, so they are not on the map. */
export const stopPoints = (stops: Stop[]): MapPlace[] =>
  stops.flatMap(({ lat, lng, ...stop }, index) =>
    lat === null || lng === null
      ? []
      : [{ id: stopKey(stop), name: stop.name ?? '', kind: stop.kind, lat, lng, number: index + 1 }],
  );

/** One stop has all orders of one door, so its first order names it. */
export const stopKey = ({ kind, orders }: Pick<Stop, 'kind' | 'orders'>) => `${kind} ${orders[0]?.id}`;
