'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/api/browser';
import type { Job } from '@/api/platform-schemas';
import { timeName } from '@/lib/delivery';
import { formatMoney } from '@/lib/money';
import { Button } from '@/ui/button';
import { Icon } from '@/ui/icon';
import { useAction } from '@/ui/use-action';

const packs = (count: number) => `${count} ${count === 1 ? 'item' : 'items'}`;

const FIRST = 6;

/** Deliveries around the driver: what is due today, then the shortest way. Who says yes first has the job. */
export function JobList({ jobs, now }: { jobs: Job[]; now: Date }) {
  const { run, isBusy } = useAction();
  const [asked, setAsked] = useState('');
  const [areAllShown, showAll] = useState(false);
  const shown = areAllShown ? jobs : jobs.slice(0, FIRST);
  const rest = jobs.length - shown.length;
  const router = useRouter();
  const take = async (id: string) => {
    setAsked(id);
    if (await run(() => api.takeJob(id), 'The job is yours. The store knows that you come.'))
      router.refresh();
  };
  return (
    <>
      <ul data-testid="job-list" className="job-list">
        {shown.map(({ id, store, suburb, toStoreKm, toDoorKm, packs: count, payCents, ...time }) => (
          <li data-testid="job-card" data-id={id} key={id} className="job-card">
            <div className="min-w-0 flex-1">
              <h3 className="text-heading">{timeName(time, now)}</h3>
              <p className="mt-2 flex items-start gap-2.5">
                <Icon name="store" />
                <span>
                  <span className="font-semibold">{store.name}</span>, {toStoreKm} km from you
                </span>
              </p>
              <p className="mt-1 flex items-start gap-2.5">
                <Icon name="pin" />
                <span>
                  <span className="font-semibold">{suburb}</span>, {toDoorKm} km from the store
                </span>
              </p>
              <p className="mt-1 flex items-start gap-2.5">
                <Icon name="basket" />
                {packs(count)}
              </p>
              <p className="mt-1 flex items-start gap-2.5">
                <Icon name="coins" />
                <span>
                  You get <span className="font-semibold tabular-nums">{formatMoney(payCents)}</span>
                </span>
              </p>
            </div>
            <Button
              data-testid="take-job"
              busy={isBusy && asked === id}
              disabled={isBusy}
              aria-label={`Take the job from ${store.name} to ${suburb}`}
              onClick={() => take(id)}
            >
              Take this job
            </Button>
          </li>
        ))}
      </ul>
      {rest > 0 && (
        <Button data-testid="more-jobs" look="line" className="mt-4" onClick={() => showAll(true)}>
          Show {rest} more
        </Button>
      )}
    </>
  );
}
