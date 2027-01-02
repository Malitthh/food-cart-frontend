'use client';

import { api } from '@/api/browser';
import { Confirm } from '@/ui/confirm';
import { useAction } from '@/ui/use-action';

export function CancelOrder({ id, number }: { id: string; number: string }) {
  const { run, isBusy } = useAction();
  return (
    <Confirm
      testId="cancel-order"
      button="Cancel this order"
      title={`Cancel order ${number}?`}
      yes="Yes, cancel it"
      isBusy={isBusy}
      onYes={() => run(() => api.cancelOrder(id), `Order ${number} is cancelled`)}
    >
      Everything goes back on the shelf. You cannot undo this, but you can order again.
    </Confirm>
  );
}
