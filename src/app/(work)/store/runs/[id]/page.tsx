import type { Metadata } from 'next';
import { getApi, orNotFound } from '@/api/server';
import { PlacesMap } from '@/features/map/places-map';
import { StopList, stopPoints } from '@/features/runs/stop-list';
import { DeleteRun } from '@/features/staff/delete-run';
import { timeName } from '@/lib/delivery';
import { comesHow } from '@/lib/rides';
import { homesOf } from '@/lib/runs';
import { PageHead } from '@/ui/page-head';
import { RunTag } from '@/ui/tag';

export const metadata: Metadata = { title: 'Run' };

export default async function RunPage({ params }: { params: Promise<{ id: string }> }) {
  const run = await orNotFound((await getApi()).run((await params).id));
  const homes = homesOf(run);
  return (
    <>
      <PageHead title={run.number} back={{ href: '/store/runs', label: 'Runs' }}>
        <RunTag status={run.status} />
        {run.status === 'planned' && <DeleteRun id={run.id} number={run.number} />}
      </PageHead>
      <p className="mb-6 text-lg">
        {timeName(run, new Date())}. {run.driver.name} comes {comesHow(run.vehicle)} to {run.warehouse.name},
        then about {run.km} km to {homes} {homes === 1 ? 'home' : 'homes'}.
      </p>
      <section data-testid="stops-section" aria-labelledby="stops" className="max-w-3xl">
        <h2 id="stops" className="mb-3 text-heading">
          Order of stops
        </h2>
        <StopList stops={run.stops} />
        <PlacesMap
          places={stopPoints(run.stops)}
          isRoute
          label="The stops of this run"
          className="mt-5 h-96"
        />
      </section>
    </>
  );
}
