'use client';

import { Problem, type ProblemProps } from '@/ui/problem';

/** For when even the header could not be made, usually because the back end does not run. */
export default function ErrorPage(props: ProblemProps) {
  return (
    <main data-testid="main" id="content" className="m-auto">
      <Problem {...props} />
    </main>
  );
}
