'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { z } from 'zod';
import { api } from '@/api/browser';
import type { Order, OrderStatus, Vehicle } from '@/api/schemas';
import { Ask } from '@/ui/ask';
import { Button } from '@/ui/button';
import { Confirm } from '@/ui/confirm';
import { Select } from '@/ui/field';
import { useToast } from '@/ui/toast';
import { useAction } from '@/ui/use-action';

type Props = { order: Pick<Order, 'id' | 'number' | 'status'>; freeVehicles: Vehicle[]; small?: boolean };

const vehicleChoice = z.object({ vehicleId: z.string().min(1, 'Choose a vehicle') });

/** Exactly one next step per state. The back end refuses any other. */
const NEXT: Partial<Record<OrderStatus, { status: OrderStatus; button: string; done: string }>> = {
  pending: { status: 'processing', button: 'Start packing', done: 'is being packed' },
  shipped: { status: 'delivered', button: 'Mark delivered', done: 'is delivered' },
};

export function MoveOrder({ order, freeVehicles, small }: Props) {
  const { run, isBusy } = useAction();
  const { id, number, status } = order;
  if (status === 'processing') return <Ship order={order} freeVehicles={freeVehicles} small={small} />;
  const next = NEXT[status];
  if (!next) return null;
  return (
    <Button
      small={small}
      busy={isBusy}
      aria-label={`${next.button}, order ${number}`}
      onClick={() => run(() => api.moveOrder(id, next.status), `Order ${number} ${next.done}`)}
    >
      {next.button}
    </Button>
  );
}

function Ship({ order, freeVehicles, small }: Props) {
  const [isOpen, setOpen] = useState(false);
  const router = useRouter();
  const toast = useToast();
  const { id, number } = order;
  return (
    <>
      <Button small={small} aria-label={`Ship, order ${number}`} onClick={() => setOpen(true)}>
        Ship
      </Button>
      <Ask
        open={isOpen}
        onClose={() => setOpen(false)}
        title={`Ship order ${number}`}
        schema={vehicleChoice}
        submit="Send it out"
        send={async ({ vehicleId }) => {
          await api.moveOrder(id, 'shipped', vehicleId);
          toast(`Order ${number} is on its way`);
          router.refresh();
        }}
      >
        {(errors) =>
          freeVehicles.length === 0 ? (
            <p>No vehicle is free now. Mark a delivery as done first, or free one under Vehicles.</p>
          ) : (
            <Select name="vehicleId" label="Which vehicle takes it?" defaultValue="" error={errors.vehicleId}>
              <option value="">Choose one</option>
              {freeVehicles.map(({ id: vehicleId, plate, make, model, type }) => (
                <option key={vehicleId} value={vehicleId}>
                  {plate}, {make} {model} ({type})
                </option>
              ))}
            </Select>
          )
        }
      </Ask>
    </>
  );
}

export function StaffCancel({ order }: { order: Pick<Order, 'id' | 'number' | 'status'> }) {
  const { run, isBusy } = useAction();
  if (order.status !== 'pending' && order.status !== 'processing') return null;
  return (
    <Confirm
      button="Cancel order"
      title={`Cancel order ${order.number}?`}
      yes="Yes, cancel it"
      isBusy={isBusy}
      onYes={() => run(() => api.moveOrder(order.id, 'cancelled'), `Order ${order.number} is cancelled`)}
    >
      The food goes back on the shelf and the customer sees that it was cancelled. You cannot undo this.
    </Confirm>
  );
}
