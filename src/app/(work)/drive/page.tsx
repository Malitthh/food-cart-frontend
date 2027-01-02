import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { JobList } from '@/features/jobs/job-list';
import { RunLink } from '@/features/runs/run-link';
import { Empty } from '@/ui/empty';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'Jobs' };

export default async function DrivePage() {
  const api = await getApi();
  const [jobs, driving, planned, done] = await Promise.all([
    api.jobs(),
    api.driverRuns({ status: 'driving' }),
    api.driverRuns({ status: 'planned', pageSize: 24 }),
    api.driverRuns({ status: 'done', pageSize: 5 }),
  ]);
  const now = new Date();
  // The back end sorts the newest first, but a driver starts with the earliest.
  const next = [...driving.data, ...planned.data.toReversed()];
  return (
    <div className="max-w-5xl">
      <PageHead title="Jobs" />
      {next.length > 0 && (
        <section data-testid="mine-section" aria-labelledby="mine">
          <h2 id="mine" className="mb-3 text-heading">
            You have said yes
          </h2>
          <ul data-testid="my-run-list" className="job-list">
            {next.map((run) => (
              <li data-testid="my-run" data-id={run.id} key={run.id}>
                <RunLink run={run} now={now} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <section data-testid="open-section" aria-labelledby="open" className="mt-9 first:mt-0">
        <h2 id="open" className="mb-3 text-heading">
          Near you now
        </h2>
        {jobs.length === 0 ? (
          <Empty icon="bell" title="Nobody waits at the moment" className="py-8">
            We tell you here as soon as a store near you has an order to bring.
          </Empty>
        ) : (
          <JobList jobs={jobs} now={now} />
        )}
      </section>
      {done.data.length > 0 && (
        <section data-testid="done-section" aria-labelledby="done" className="mt-9">
          <h2 id="done" className="mb-3 text-heading">
            Finished
          </h2>
          <ul data-testid="done-run-list" className="job-list">
            {done.data.map((run) => (
              <li data-testid="done-run" data-id={run.id} key={run.id}>
                <RunLink run={run} now={now} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
