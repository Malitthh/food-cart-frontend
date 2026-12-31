'use client';

import { api } from '@/api/browser';
import { ApiError } from '@/api/client';
import type { OpenPayout } from '@/api/schemas';
import { formatMoney } from '@/lib/money';
import { Confirm } from '@/ui/confirm';
import { useAction } from '@/ui/use-action';

/** The back end refuses an amount that is not true any more. The page then loads the new one by itself. */
async function record({ farm, payCents }: OpenPayout) {
  try {
    await api.recordPayout(farm.id, payCents);
  } catch (error) {
    if (!(error instanceof ApiError) || error.details.code !== 'PAYOUT_CHANGED') throw error;
    const news = `Nothing was written down: ${farm.name} sold more meanwhile. You see the new amount now.`;
    throw new ApiError(news, error.status, error.details);
  }
}

export function RecordPayout({ payout }: { payout: OpenPayout }) {
  const { run, isBusy } = useAction();
  const { farm, unpaidCents, bonusCents, payCents } = payout;
  return (
    <Confirm
      look="filled"
      button="Record payout"
      label={`Record payout, ${farm.name}`}
      title={`Did you pay ${formatMoney(payCents)} to ${farm.name}?`}
      yes="Yes, it is paid"
      small
      isBusy={isBusy}
      onYes={() => run(() => record(payout), `The payout to ${farm.name} is written down`)}
    >
      {bonusCents > 0
        ? `That is ${formatMoney(unpaidCents)} for the food and a bonus of ${formatMoney(bonusCents)}.`
        : 'That is what the food earned. There is no bonus this time.'}{' '}
      The farm sees it at once. You cannot undo this.
    </Confirm>
  );
}
