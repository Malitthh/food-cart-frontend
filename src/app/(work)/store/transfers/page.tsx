import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import { TRANSFER_STATUSES } from '@/api/schemas';
import { getApi } from '@/api/server';
import { TransferButtons } from '@/features/staff/transfer-buttons';
import { TransferTable } from '@/features/staff/transfer-table';
import { warehouseFilter, warehouseParam } from '@/features/staff/warehouse-filter';
import { TRANSFER_NAMES } from '@/lib/labels';
import { oneOf, pageParam, type RawParams } from '@/lib/params';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { FilterSelects } from '@/ui/filter-selects';
import { ListFilters, PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';
import { Tabs } from '@/ui/tabs';

export const metadata: Metadata = { title: 'Transfers' };

const PATH = '/store/transfers';

export default async function TransfersPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const status = oneOf(TRANSFER_STATUSES, params.status);
  const warehouseId = warehouseParam(params);
  const api = await getApi();
  const [transfers, warehouses] = await Promise.all([
    api.transfers({ status, warehouseId, page: pageParam(params.page), pageSize: 24 }),
    api.staffWarehouses(),
  ]);
  const hrefOf = (change: Record<string, string | number | undefined>) =>
    PATH + toQuery({ status, warehouseId, ...change });

  return (
    <>
      <PageHead title="Transfers">
        <ButtonLink data-testid="move-stock" href={`/store/stock${toQuery({ warehouseId })}`} look="line">
          Move stock
        </ButtonLink>
      </PageHead>
      <ListFilters>
        <Tabs
          testId="transfer-tabs"
          label="State"
          entries={[
            { key: 'all', label: 'All', href: hrefOf({ status: undefined }), isActive: !status },
            ...TRANSFER_STATUSES.map((entry) => ({
              key: entry,
              label: TRANSFER_NAMES[entry],
              href: hrefOf({ status: entry }),
              isActive: status === entry,
            })),
          ]}
        />
        <FilterSelects action={PATH} keep={{ status }} filters={warehouseFilter(warehouses, warehouseId)} />
      </ListFilters>
      {transfers.data.length === 0 ? (
        <Empty icon="transfer" title="No transfers here">
          Farmers announce what they bring, and stock moves from the page Stock.
        </Empty>
      ) : (
        <TransferTable
          transfers={transfers.data}
          caption="Transfers"
          now={new Date()}
          actions={(transfer) => <TransferButtons transfer={transfer} />}
        />
      )}
      <Pager {...transfers} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
