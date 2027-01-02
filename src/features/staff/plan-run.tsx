'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/api/browser';
import type { Driver } from '@/api/platform-schemas';
import type { Order, Vehicle } from '@/api/schemas';
import { RIDE_NAMES } from '@/features/join/words';
import { cx } from '@/lib/cx';
import { timeName } from '@/lib/delivery';
import { runForm } from '@/lib/forms';
import { needsPlate } from '@/lib/join-forms';
import { placesOf } from '@/lib/runs';
import { Select } from '@/ui/field';
import { NamedForm } from '@/ui/named-form';
import { Notice } from '@/ui/notice';
import { SubmitButton } from '@/ui/submit-button';
import { useToast } from '@/ui/toast';
import { useSubmit } from '@/ui/use-submit';

type Props = { orders: Order[]; drivers: Driver[]; vehicles: Vehicle[]; now: Date };

/** The orders of one store and one delivery time. The line about places warns before the back end refuses. */
export function PlanRun({ orders, drivers, vehicles, now }: Props) {
  const [first] = orders;
  const router = useRouter();
  const toast = useToast();
  const [left, setLeft] = useState<string[]>([]);
  const [driverId, setDriverId] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const driver = drivers.find((one) => one.id === driverId);
  // Most drivers bring their own, and somebody on foot has shown us no licence for anything else.
  const possible = driver && !needsPlate(driver.ride) ? [] : vehicles;
  const choose = (next: string) => {
    setDriverId(next);
    setVehicleId(drivers.find((one) => one.id === next)?.vehicle.id ?? '');
  };
  const chosen = orders.filter((order) => !left.includes(order.id));
  const needed = placesOf(chosen);
  const room = vehicles.find((vehicle) => vehicle.id === vehicleId)?.places;
  const isTooFull = room !== undefined && needed > room;
  const { errors, problem, isBusy, form } = useSubmit(runForm, async (who) => {
    if (!first) return;
    const run = await api.planRun({ ...who, ...first.delivery, orderIds: chosen.map((order) => order.id) });
    toast(`${run.number} is planned`);
    router.push(`/store/runs/${run.id}`);
    router.refresh();
  });
  if (!first) return null;
  const of = `${first.warehouse.id}-${first.delivery.day}-${first.delivery.window}`;
  const id = `plan-run-${of}-title`;

  return (
    <section data-testid="plan-run-section" aria-labelledby={id} className="border-t border-line pt-5">
      <h2 id={id} data-testid="plan-run-title" className="text-heading">
        <span className="whitespace-nowrap">{timeName(first.delivery, now)},</span>{' '}
        <span className="whitespace-nowrap">from {first.warehouse.name}</span>
      </h2>
      <NamedForm
        name="plan-run"
        of={of}
        {...form}
        className="mt-3 grid gap-x-12 gap-y-5 lg:grid-cols-[1.5fr_1fr]"
      >
        <ul data-testid="plan-run-orders" className="grid content-start gap-2">
          {orders.map((order) => (
            <li data-testid="plan-run-order" data-id={order.id} key={order.id}>
              <label className="choice">
                <input
                  data-testid="plan-run-order-input"
                  value={order.id}
                  type="checkbox"
                  checked={!left.includes(order.id)}
                  onChange={(event) =>
                    setLeft((now) =>
                      event.target.checked ? now.filter((entry) => entry !== order.id) : [...now, order.id],
                    )
                  }
                />
                <span className="flex-1">
                  <span className="font-semibold tabular-nums">{order.number}</span>, {order.address.city}
                  <span className="block text-[0.9375rem]">
                    {order.business?.name ?? order.address.name}, {order.km} km
                  </span>
                </span>
                <span className="text-[0.9375rem] tabular-nums">
                  {order.places} {order.places === 1 ? 'place' : 'places'}
                </span>
              </label>
            </li>
          ))}
        </ul>
        <div className="grid content-start gap-4">
          {problem && <Notice>{problem}</Notice>}
          <Select
            name="driverId"
            label="Driver"
            value={driverId}
            onChange={(event) => choose(event.target.value)}
            error={errors.driverId}
          >
            <option value="">Choose one</option>
            {drivers.map(({ id: value, name, ride, town }) => (
              <option key={value} value={value}>
                {name}, {RIDE_NAMES[ride].toLowerCase()}, {town}
              </option>
            ))}
          </Select>
          <Select
            name="vehicleId"
            label="Vehicle"
            value={vehicleId}
            onChange={(event) => setVehicleId(event.target.value)}
            error={errors.vehicleId}
          >
            <option value="">Choose one</option>
            {driver && (
              <option value={driver.vehicle.id}>
                {driver.vehicle.plate ? `${driver.vehicle.plate}, their own` : RIDE_NAMES[driver.ride]}
              </option>
            )}
            {possible.map(({ id: value, plate, type, places }) => (
              <option key={value} value={value}>
                {plate}, {type}, {places} places
              </option>
            ))}
          </Select>
          <p
            role="status"
            data-testid="plan-run-places"
            className={cx('tabular-nums', isTooFull && 'font-semibold text-error')}
          >
            {chosen.length} {chosen.length === 1 ? 'order needs' : 'orders need'} {needed}
            {room === undefined ? ' places.' : ` of ${room} places.`}
            {isTooFull && ' Take a larger vehicle, or leave an order out.'}
          </p>
          <SubmitButton busy={isBusy} disabled={isTooFull || chosen.length === 0} className="w-fit">
            Plan this run
          </SubmitButton>
        </div>
      </NamedForm>
    </section>
  );
}
