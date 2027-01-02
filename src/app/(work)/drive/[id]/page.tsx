import type { Metadata } from 'next';
import { getApi, orNotFound } from '@/api/server';
import { GiveBack } from '@/features/jobs/give-back';
import { PlacesMap } from '@/features/map/places-map';
import { NextStop, StartRun } from '@/features/runs/drive';
import { StopList, stopPoints } from '@/features/runs/stop-list';
import { plainDay } from '@/lib/dates';
import { timeName } from '@/lib/delivery';
import { formatMoney } from '@/lib/money';
import { comesHow } from '@/lib/rides';
import { nextStop } from '@/lib/runs';
import { Notice } from '@/ui/notice';
import { PageHead } from '@/ui/page-head';
import { RunTag } from '@/ui/tag';

export const metadata: Metadata = { title: 'Run' };

export default async function DriverRunPage({ params }: { params: Promise<{ id: string }> }) {
  const run = await orNotFound((await getApi()).driverRun((await params).id));
  const now = new Date();
  const index = nextStop(run);
  const stop = run.stops[index];
  const isLater = run.day > plainDay(now);
  return (
    <div className="max-w-2xl">
      <PageHead title={timeName(run, now)} back={{ href: '/drive', label: 'Jobs' }}>
        <RunTag status={run.status} />
      </PageHead>
      <p className="mb-5 tabular-nums">
        {run.number}, {comesHow(run.vehicle)}, about {run.km} km. You get {formatMoney(run.payCents)}.
      </p>
      {run.status === 'planned' &&
        (isLater ? (
          <Notice kind="info">You can start it on that day.</Notice>
        ) : (
          <StartRun id={run.id} warehouse={run.warehouse.name} />
        ))}
      {run.status === 'planned' && (
        <div className="mt-4">
          <GiveBack runId={run.id} />
        </div>
      )}
      {run.status === 'driving' && stop && (
        <NextStop key={index} runId={run.id} stop={stop} index={index} count={run.stops.length} />
      )}
      {run.status === 'done' && <Notice kind="good">You are done. Thank you.</Notice>}
      <section data-testid="stops-section" aria-labelledby="stops" className="mt-9">
        <h2 id="stops" className="mb-3 text-heading">
          Order of stops
        </h2>
        <StopList stops={run.stops} />
        {run.status !== 'done' && (
          <PlacesMap
            places={stopPoints(run.stops)}
            isRoute
            label="The stops of this run"
            className="mt-5 h-80"
          />
        )}
      </section>
    </div>
  );
}
