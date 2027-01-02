'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/api/browser';
import { Confirm } from '@/ui/confirm';
import { useAction } from '@/ui/use-action';

export function DeleteRun({ id, number }: { id: string; number: string }) {
  const { run, isBusy } = useAction();
  const router = useRouter();
  const remove = async () => {
    if (await run(() => api.deleteRun(id), `${number} is taken back`)) router.replace('/store/runs/new');
  };
  return (
    <Confirm
      testId="delete-run"
      button="Take back"
      title={`Take ${number} back?`}
      yes="Yes, take it back"
      isBusy={isBusy}
      onYes={remove}
    >
      The orders stay accepted and wait for a new run.
    </Confirm>
  );
}
