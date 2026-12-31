import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import { TRANSFER_STATUSES } from '@/api/schemas';
import { getApi } from '@/api/server';
import { TransferButtons } from '@/features/staff/transfer-buttons';
import { TransferTable } from '@/features/staff/transfer-table';
import { WarehouseLinks, warehouseParam } from '@/features/staff/warehouse-links';
import { TRANSFER_NAMES } from '@/lib/labels';
import { oneOf, pageParam, type RawParams } from '@/lib/params';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { FilterLinks } from '@/ui/filter-links';
import { PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';

export const metadata: Metadata = { title: 'Transfers' };

export default async function TransfersPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const status = oneOf(TRANSFER_STATUSES, params.status);
  const warehouseId = warehouseParam(params);
  const api = await getApi();
  const [transfers, warehouses] = await Promise.all([
    api.transfers({ status, warehouseId, page: pageParam(params.page), pageSize: 24 }),
    api.warehouses(),
  ]);
  const hrefOf = (change: Record<string, string | number | undefined>) =>
    `/office/transfers${toQuery({ status, warehouseId, ...change })}`;

  return (
    <>
      <PageHead title="Transfers">
        <ButtonLink href={`/office/stock${toQuery({ warehouseId })}`} look="line">
          Move stock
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
            ...TRANSFER_STATUSES.map((entry) => ({
              label: TRANSFER_NAMES[entry],
              href: hrefOf({ status: entry }),
              isActive: status === entry,
            })),
          ]}
        />
      </div>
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
