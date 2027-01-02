'use client';

import { api } from '@/api/browser';
import type { Transfer } from '@/api/schemas';
import { Confirm } from '@/ui/confirm';
import { useAction } from '@/ui/use-action';

/** Only what is not counted yet can be called off. */
export function CancelDelivery({ transfer: { id, number, status } }: { transfer: Transfer }) {
  const { run, isBusy } = useAction();
  if (status !== 'on-the-way') return null;
  return (
    <Confirm
      testId="cancel-delivery"
      button="Cancel"
      label={`Cancel ${number}`}
      title={`Cancel ${number}?`}
      yes="Yes, cancel it"
      small
      isBusy={isBusy}
      onYes={() => run(() => api.cancelDelivery(id), `${number} is cancelled`)}
    >
      The store no longer waits for these goods.
    </Confirm>
  );
}
