import type { Metadata } from 'next';
import Link from 'next/link';
import type { Run } from '@/api/schemas';
import { getApi } from '@/api/server';
import { timeName } from '@/lib/delivery';
import { homesOf } from '@/lib/runs';
import { Empty } from '@/ui/empty';
import { Icon } from '@/ui/icon';
import { RunTag } from '@/ui/tag';

export const metadata: Metadata = { title: 'My runs' };

function RunLink({ run, now }: { run: Run; now: Date }) {
  const homes = homesOf(run);
  return (
    <Link
      href={`/drive/${run.id}`}
      className="state flex items-center gap-4 rounded-lg border border-line p-4"
    >
      <span className="flex-1">
        <span className="block font-head text-heading font-bold">{timeName(run, now)}</span>
        <span className="mt-1 block">
          {run.warehouse.name}, {homes} {homes === 1 ? 'home' : 'homes'}, about {run.km} km
        </span>
        <span className="mt-2 flex items-center gap-3 tabular-nums">
          <RunTag status={run.status} /> {run.vehicle.plate}
        </span>
      </span>
      <Icon name="next" />
    </Link>
  );
}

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
      <h1 className="mb-4 text-title">My runs</h1>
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
