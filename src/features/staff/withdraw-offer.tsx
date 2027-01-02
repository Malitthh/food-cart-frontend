'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/api/browser';
import { Confirm } from '@/ui/confirm';
import { useAction } from '@/ui/use-action';

export function WithdrawOffer({ id, name }: { id: string; name: string }) {
  const { run, isBusy } = useAction();
  const router = useRouter();
  const withdraw = async () => {
    if (await run(() => api.withdrawOffer(id), `The offer of ${name} is gone`))
      router.replace('/admin/products?view=asked');
  };
  return (
    <Confirm
      testId="withdraw-offer"
      button="Withdraw"
      title={`Withdraw the offer of ${name}?`}
      yes="Withdraw it"
      isBusy={isBusy}
      onYes={withdraw}
      className="ml-auto"
    >
      The farm can no longer accept it, and the offer is deleted.
    </Confirm>
  );
}
