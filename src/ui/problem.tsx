'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { Button } from './button';
import { Empty } from './empty';

export type ProblemProps = { error: Error & { digest?: string }; reset: () => void };

/** Says what a person can do. What went wrong inside stays in the log of the server. */
export function Problem({ error, reset }: ProblemProps) {
  const router = useRouter();
  const [isTrying, startTrying] = useTransition();
  // Only a new answer from the server helps. `reset` alone draws the failed one again.
  const tryAgain = () =>
    startTrying(() => {
      router.refresh();
      reset();
    });
  const isTooFast = error.digest === 'TOO_MANY_REQUESTS';
  return (
    <Empty
      icon={isTooFast ? 'clock' : 'warning'}
      as="h1"
      title={isTooFast ? 'That was a lot at once' : 'The shop does not answer'}
      action={
        <Button data-testid="try-again" busy={isTrying} onClick={tryAgain}>
          Try again
        </Button>
      }
      className="py-24"
    >
      {isTooFast
        ? 'We only take so many requests a minute from one place. Wait a minute, then try again.'
        : 'We could not load this page. Wait a moment and try again. Your basket is safe in this browser.'}
    </Empty>
  );
}
