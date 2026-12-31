'use client';

import { Button } from '@/ui/button';
import { Empty } from '@/ui/empty';

/** Also shown when the back end does not run, which is the first thing to check on your own computer. */
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="content" className="m-auto">
      <Empty
        icon="warning"
        as="h1"
        title="The shop does not answer"
        action={<Button onClick={reset}>Try again</Button>}
      >
        We could not load this page. Your basket is safe in this browser.
      </Empty>
    </main>
  );
}
