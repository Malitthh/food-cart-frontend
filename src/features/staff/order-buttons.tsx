'use client';

import { api } from '@/api/browser';
import type { Order } from '@/api/schemas';
import { Button } from '@/ui/button';
import { Confirm } from '@/ui/confirm';
import { useAction } from '@/ui/use-action';

type Props = { order: Pick<Order, 'id' | 'number' | 'status'>; small?: boolean };

/** Staff only accept. The other steps happen on the road, so the driver makes them. */
export function AcceptOrder({ order: { id, number, status }, small }: Props) {
  const { run, isBusy } = useAction();
  if (status !== 'pending') return null;
  return (
    <Button
      data-testid="accept-order"
      small={small}
      busy={isBusy}
      aria-label={`Accept order ${number}`}
      onClick={() => run(() => api.moveOrder(id, 'processing'), `Order ${number} is accepted`)}
    >
      Accept
    </Button>
  );
}

export function StaffCancel({ order }: Props) {
  const { run, isBusy } = useAction();
  if (order.status !== 'pending' && order.status !== 'processing') return null;
  return (
    <Confirm
      testId="cancel-order"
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
