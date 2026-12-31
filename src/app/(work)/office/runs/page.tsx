import type { Metadata } from 'next';
import Link from 'next/link';
import { toQuery } from '@/api/client';
import { RUN_STATUSES } from '@/api/schemas';
import { getApi } from '@/api/server';
import { WarehouseLinks, warehouseParam } from '@/features/staff/warehouse-links';
import { timeName } from '@/lib/delivery';
import { oneOf, pageParam, type RawParams } from '@/lib/params';
import { homesOf, RUN_NAMES } from '@/lib/runs';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { FilterLinks } from '@/ui/filter-links';
import { PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';
import { RunTag } from '@/ui/tag';

export const metadata: Metadata = { title: 'Runs' };

export default async function RunsPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const status = oneOf(RUN_STATUSES, params.status);
  const warehouseId = warehouseParam(params);
  const api = await getApi();
  const [runs, warehouses] = await Promise.all([
    api.runs({ status, warehouseId, page: pageParam(params.page), pageSize: 24 }),
    api.warehouses(),
  ]);
  const hrefOf = (change: Record<string, string | number | undefined>) =>
    `/office/runs${toQuery({ status, warehouseId, ...change })}`;
  const now = new Date();

  return (
    <>
      <PageHead title="Runs">
        <ButtonLink href={`/office/runs/new${toQuery({ warehouseId })}`} icon="add">
          Plan a run
        </ButtonLink>
      </PageHead>
      <div className="mb-4 grid gap-3">
        <WarehouseLinks
          warehouses={warehouses}
          chosen={warehouseId}
          hrefOf={(id) => hrefOf({ warehouseId: id })}
        />
        <FilterLinks
          label="State"
          entries={[
            { label: 'All', href: hrefOf({ status: undefined }), isActive: !status },
            ...RUN_STATUSES.map((entry) => ({
              label: RUN_NAMES[entry],
              href: hrefOf({ status: entry }),
              isActive: status === entry,
            })),
          ]}
        />
      </div>
      {runs.data.length === 0 ? (
        <Empty icon="wheel" title="No runs here">
          Accept some orders first, then plan who drives them.
        </Empty>
      ) : (
        <table className="stack-table">
          <caption className="sr-only">Runs</caption>
          <thead>
            <tr>
              <th scope="col">Run</th>
              <th scope="col">When</th>
              <th scope="col">Warehouse</th>
              <th scope="col">Driver</th>
              <th scope="col">Vehicle</th>
              <th scope="col" className="num">
                Homes
              </th>
              <th scope="col" className="num">
                Way
              </th>
              <th scope="col">State</th>
            </tr>
          </thead>
          <tbody>
            {runs.data.map((run) => (
              <tr key={run.id}>
                <th scope="row">
                  <Link href={`/office/runs/${run.id}`} className="text-primary tabular-nums hover:underline">
                    {run.number}
                  </Link>
                </th>
                <td data-label="When">{timeName(run, now)}</td>
                <td data-label="Warehouse">{run.warehouse.name}</td>
                <td data-label="Driver">{run.driver.name}</td>
                <td data-label="Vehicle" className="tabular-nums">
                  {run.vehicle.plate}
                </td>
                <td data-label="Homes" className="num">
                  {homesOf(run)}
                </td>
                <td data-label="Way" className="num">
                  {run.km} km
                </td>
                <td data-label="State">
                  <RunTag status={run.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Pager {...runs} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
