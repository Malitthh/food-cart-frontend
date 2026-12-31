'use client';

import { api } from '@/api/browser';
import { formatMoney } from '@/lib/money';
import { Confirm } from '@/ui/confirm';
import { useAction } from '@/ui/use-action';

type Props = { farm: { id: string; name: string }; unpaidCents: number };

export function RecordPayout({ farm: { id, name }, unpaidCents }: Props) {
  const { run, isBusy } = useAction();
  return (
    <Confirm
      button="Record payout"
      label={`Record payout, ${name}`}
      title={`Did you pay ${name}?`}
      yes="Yes, it is paid"
      small
      isBusy={isBusy}
      onYes={() => run(() => api.recordPayout(id), `The payout to ${name} is written down`)}
    >
      {formatMoney(unpaidCents)} and the bonus, if there is one, then count as paid. The farm sees it at once.
      You cannot undo this.
    </Confirm>
  );
}
