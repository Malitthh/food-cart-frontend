import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import { RUN_STATUSES } from '@/api/schemas';
import { getApi } from '@/api/server';
import { RunTable } from '@/features/staff/run-table';
import { warehouseFilter, warehouseParam } from '@/features/staff/warehouse-filter';
import { oneOf, pageParam, type RawParams } from '@/lib/params';
import { RUN_NAMES } from '@/lib/runs';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { FilterSelects } from '@/ui/filter-selects';
import { ListFilters, PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';
import { Tabs } from '@/ui/tabs';

export const metadata: Metadata = { title: 'Runs' };

const PATH = '/store/runs';

export default async function RunsPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const status = oneOf(RUN_STATUSES, params.status);
  const warehouseId = warehouseParam(params);
  const api = await getApi();
  const [runs, warehouses] = await Promise.all([
    api.runs({ status, warehouseId, page: pageParam(params.page), pageSize: 24 }),
    api.staffWarehouses(),
  ]);
  const hrefOf = (change: Record<string, string | number | undefined>) =>
    PATH + toQuery({ status, warehouseId, ...change });

  return (
    <>
      <PageHead title="Runs">
        <ButtonLink data-testid="plan-run" href={`/store/runs/new${toQuery({ warehouseId })}`} icon="add">
          Plan a run
        </ButtonLink>
      </PageHead>
      <ListFilters>
        <Tabs
          testId="run-tabs"
          label="State"
          entries={[
            { key: 'all', label: 'All', href: hrefOf({ status: undefined }), isActive: !status },
            ...RUN_STATUSES.map((entry) => ({
              key: entry,
              label: RUN_NAMES[entry],
              href: hrefOf({ status: entry }),
              isActive: status === entry,
            })),
          ]}
        />
        <FilterSelects action={PATH} keep={{ status }} filters={warehouseFilter(warehouses, warehouseId)} />
      </ListFilters>
      {runs.data.length === 0 ? (
        <Empty icon="wheel" title="No runs here">
          Accept some orders first, then plan who drives them.
        </Empty>
      ) : (
        <RunTable runs={runs.data} now={new Date()} />
      )}
      <Pager {...runs} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
