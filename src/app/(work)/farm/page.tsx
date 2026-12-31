import type { Metadata } from 'next';
import Link from 'next/link';
import { getApi } from '@/api/server';
import { CancelDelivery } from '@/features/farm/cancel-delivery';
import { ShelfTable } from '@/features/staff/shelf-table';
import { TransferTable } from '@/features/staff/transfer-table';
import { formatMoney } from '@/lib/money';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { Figures } from '@/ui/figures';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'Overview' };

export default async function FarmOverviewPage() {
  const api = await getApi();
  const farm = await api.ownFarm();
  if (!farm) {
    return (
      <Empty
        icon="barn"
        as="h1"
        title="Welcome. First tell us about your farm"
        action={<ButtonLink href="/farm/profile">Set up my farm</ButtonLink>}
      >
        Customers read who grew their food. After that you can add your first product.
      </Empty>
    );
  }
  const [money, low, coming] = await Promise.all([
    api.earnings(),
    api.ownStock({ state: 'low', pageSize: 6 }),
    api.ownDeliveries({ status: 'on-the-way', pageSize: 6 }),
  ]);
  return (
    <>
      <PageHead title={farm.name}>
        <ButtonLink href="/farm/deliveries/new" icon="van">
          Bring goods
        </ButtonLink>
      </PageHead>
      <Figures
        figures={[
          {
            name: 'Waits for you',
            value: formatMoney(money.unpaidCents),
            note: 'We pay it with the next payout',
          },
          {
            name: 'On its way',
            value: formatMoney(money.comingCents),
            note: 'In orders that are not delivered yet',
          },
          { name: 'Paid so far', value: formatMoney(money.paidCents) },
        ]}
      />
      <section aria-labelledby="low" className="mt-9">
        <h2 id="low" className="mb-3 text-heading">
          Running low
        </h2>
        {low.data.length === 0 ? (
          <p className="text-ink-soft">All warehouses have enough of your products.</p>
        ) : (
          <ShelfTable shelves={low.data} caption="Products that run low" withWarehouse />
        )}
        {low.total > low.data.length && (
          <p className="mt-3">
            <Link href="/farm/stock" className="font-semibold text-primary hover:underline">
              See all {low.total}
            </Link>
          </p>
        )}
      </section>
      <section aria-labelledby="coming" className="mt-9">
        <h2 id="coming" className="mb-3 text-heading">
          On the way to a warehouse
        </h2>
        {coming.data.length === 0 ? (
          <p className="text-ink-soft">Nothing at the moment.</p>
        ) : (
          <TransferTable
            transfers={coming.data}
            caption="Goods on the way"
            now={new Date()}
            actions={(transfer) => <CancelDelivery transfer={transfer} />}
          />
        )}
      </section>
    </>
  );
}
