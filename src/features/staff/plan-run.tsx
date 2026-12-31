'use client';

import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';
import { z } from 'zod';
import { api } from '@/api/browser';
import type { Order, Vehicle } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { timeName } from '@/lib/delivery';
import { placesOf } from '@/lib/runs';
import { Select } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { SubmitButton } from '@/ui/submit-button';
import { useToast } from '@/ui/toast';
import { useSubmit } from '@/ui/use-submit';

type Driver = { id: string; name: string };
type Props = { orders: Order[]; drivers: Driver[]; vehicles: Vehicle[]; now: Date };

const runForm = z.object({
  driverId: z.string().min(1, 'Choose a driver'),
  vehicleId: z.string().min(1, 'Choose a vehicle'),
});

/** The orders of one warehouse and one delivery time. The line about places warns before the back end refuses. */
export function PlanRun({ orders, drivers, vehicles, now }: Props) {
  const [first] = orders;
  const id = useId();
  const router = useRouter();
  const toast = useToast();
  const [left, setLeft] = useState<string[]>([]);
  const [vehicleId, setVehicleId] = useState('');
  const chosen = orders.filter((order) => !left.includes(order.id));
  const needed = placesOf(chosen);
  const room = vehicles.find((vehicle) => vehicle.id === vehicleId)?.places;
  const isTooFull = room !== undefined && needed > room;
  const { errors, problem, isBusy, form } = useSubmit(runForm, async (who) => {
    if (!first) return;
    const run = await api.planRun({ ...who, ...first.delivery, orderIds: chosen.map((order) => order.id) });
    toast(`${run.number} is planned`);
    router.push(`/office/runs/${run.id}`);
    router.refresh();
  });
  if (!first) return null;

  return (
    <section aria-labelledby={id} className="border-t border-line pt-5">
      <h2 id={id} className="text-heading">
        {timeName(first.delivery, now)}, from {first.warehouse.name}
      </h2>
      <form {...form} className="mt-3 grid gap-x-12 gap-y-5 lg:grid-cols-[1.5fr_1fr]">
        <ul className="grid content-start gap-2">
          {orders.map((order) => (
            <li key={order.id}>
              <label className="choice">
                <input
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
          <Select name="driverId" label="Driver" defaultValue="" error={errors.driverId}>
            <option value="">Choose one</option>
            {drivers.map((driver) => (
              <option key={driver.id} value={driver.id}>
                {driver.name}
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
            {vehicles.map(({ id: value, plate, type, places }) => (
              <option key={value} value={value}>
                {plate}, {type}, {places} places
              </option>
            ))}
          </Select>
          <p role="status" className={cx('tabular-nums', isTooFull && 'font-semibold text-error')}>
            {chosen.length} {chosen.length === 1 ? 'order needs' : 'orders need'} {needed}
            {room === undefined ? ' places.' : ` of ${room} places.`}
            {isTooFull && ' Take a larger vehicle, or leave an order out.'}
          </p>
          <SubmitButton busy={isBusy} disabled={isTooFull || chosen.length === 0} className="w-fit">
            Plan this run
          </SubmitButton>
        </div>
      </form>
    </section>
  );
}
