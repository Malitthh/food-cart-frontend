'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import type { Application } from '@/api/platform-schemas';
import { ButtonLink } from '@/ui/button';
import { Icon } from '@/ui/icon';
import { PaperCard } from './paper-card';

type Props = { first: Application; today: string; isOpen?: boolean };

/** The second step, and later the page where somebody sends a newer document. */
export function Papers({ first, today, isOpen }: Props) {
  const router = useRouter();
  const [application, setApplication] = useState(first);
  const { wanted, documents, problems } = application;
  const change = useCallback(
    (next: Application) => {
      setApplication(next);
      // The steps above and the page after this one are made on the server.
      router.refresh();
    },
    [router],
  );
  const needed = wanted.filter((one) => one.needed);
  const ready = needed.filter(({ kind }) => !problems[kind]).length;
  return (
    <div className="grid gap-5">
      <p className="flex items-start gap-2.5 text-ink-soft">
        <Icon name="lock" />
        Only you and the team of Freshbee can see these. They are locked in our safe, and they go when you
        close your account.
      </p>
      <ul data-testid="paper-list" className="grid gap-5">
        {wanted.map((one) => (
          <PaperCard
            key={one.kind}
            wanted={one}
            paper={documents.find(({ kind }) => kind === one.kind)}
            problem={problems[one.kind]}
            today={today}
            isOpen={isOpen}
            onChange={change}
          />
        ))}
      </ul>
      {!isOpen && (
        <div className="flex flex-wrap items-center gap-4">
          <ButtonLink data-testid="join-continue" href="/join?step=3">
            Go on
          </ButtonLink>
          <p role="status" className="text-ink-soft">
            {ready} of {needed.length} ready
          </p>
        </div>
      )}
    </div>
  );
}
