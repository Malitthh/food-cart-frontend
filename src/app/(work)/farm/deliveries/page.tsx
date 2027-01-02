import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import { getApi } from '@/api/server';
import { CancelDelivery } from '@/features/farm/cancel-delivery';
import { TransferTable } from '@/features/staff/transfer-table';
import { pageParam, type RawParams } from '@/lib/params';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';

export const metadata: Metadata = { title: 'Bring goods' };

export default async function DeliveriesPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const page = pageParam((await searchParams).page);
  const deliveries = await (await getApi()).ownDeliveries({ page, pageSize: 24 });
  return (
    <>
      <PageHead title="Bring goods">
        <ButtonLink data-testid="announce-goods" href="/farm/deliveries/new" icon="add">
          Announce goods
        </ButtonLink>
      </PageHead>
      {deliveries.data.length === 0 ? (
        <Empty icon="van" title="You have not brought anything yet">
          Tell us what you bring, where and when. Our staff count it when you arrive.
        </Empty>
      ) : (
        <TransferTable
          transfers={deliveries.data}
          caption="What I brought"
          now={new Date()}
          actions={(transfer) => <CancelDelivery transfer={transfer} />}
        />
      )}
      <Pager {...deliveries} hrefOf={(to) => `/farm/deliveries${toQuery({ page: to })}`} />
    </>
  );
}
