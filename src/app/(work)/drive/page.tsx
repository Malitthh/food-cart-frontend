import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { ListOrCalendar } from '@/features/calendar/list-or-calendar';
import { RunLink } from '@/features/runs/run-link';
import { Empty } from '@/ui/empty';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'My runs' };

export default async function DrivePage() {
  const api = await getApi();
  const [driving, planned, done] = await Promise.all([
    api.driverRuns({ status: 'driving' }),
    api.driverRuns({ status: 'planned', pageSize: 24 }),
    api.driverRuns({ status: 'done', pageSize: 5 }),
  ]);
  const now = new Date();
  // The back end sorts the newest first, but a driver starts with the earliest.
  const next = [...driving.data, ...planned.data.toReversed()];
  return (
    <div className="max-w-2xl">
      <PageHead title="My runs">
        <ListOrCalendar path="/drive" />
      </PageHead>
      {next.length === 0 ? (
        <Empty icon="wheel" title="No run for you yet">
          The office plans it. Then it is here.
        </Empty>
      ) : (
        <ul className="grid gap-3">
          {next.map((run) => (
            <li key={run.id}>
              <RunLink run={run} now={now} />
            </li>
          ))}
        </ul>
      )}
      {done.data.length > 0 && (
        <section aria-labelledby="done" className="mt-9">
          <h2 id="done" className="mb-3 text-heading">
            Finished
          </h2>
          <ul className="grid gap-3">
            {done.data.map((run) => (
              <li key={run.id}>
                <RunLink run={run} now={now} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
