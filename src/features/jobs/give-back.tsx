'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/api/browser';
import { Confirm } from '@/ui/confirm';
import { useAction } from '@/ui/use-action';

/** Something came up. Said early, somebody else can still bring the food in time. */
export function GiveBack({ runId }: { runId: string }) {
  const { run, isBusy } = useAction();
  const router = useRouter();
  const give = async () => {
    if (await run(() => api.giveBackRun(runId), 'Given back. Others near you see it now.'))
      router.push('/drive');
  };
  return (
    <Confirm
      testId="give-job-back"
      look="line"
      button="I cannot do this one"
      title="Give this job back?"
      yes="Yes, give it back"
      isBusy={isBusy}
      onYes={give}
    >
      Other drivers near the store see it at once, and the store knows too.
    </Confirm>
  );
}
