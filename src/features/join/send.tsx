'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/api/browser';
import { Button } from '@/ui/button';
import { useAction } from '@/ui/use-action';

/** The last click of an application. */
export function SendApplication({ isReady }: { isReady: boolean }) {
  const { run, isBusy } = useAction();
  const router = useRouter();
  const send = async () => {
    // Without the step in the address, the page shows how the application stands.
    if (await run(() => api.sendApplication(), 'We have your application')) router.replace('/join');
  };
  return (
    <Button data-testid="send-application" busy={isBusy} disabled={!isReady} onClick={send} className="w-fit">
      Send my application
    </Button>
  );
}

export function TakeBack() {
  const { run, isBusy } = useAction();
  return (
    <Button
      data-testid="change-application"
      look="line"
      busy={isBusy}
      onClick={() => run(() => api.takeBackApplication(), 'You can change it now')}
      className="w-fit"
    >
      Change something
    </Button>
  );
}
