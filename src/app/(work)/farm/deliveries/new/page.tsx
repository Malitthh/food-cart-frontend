import type { Metadata } from 'next';
import { allPages } from '@/api/pages';
import { getApi } from '@/api/server';
import { BringForm } from '@/features/farm/bring-form';
import { plainDay } from '@/lib/dates';
import { dayParam, type RawParams } from '@/lib/params';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'Tell us what you bring' };

type Props = { searchParams: Promise<RawParams> };

export default async function NewDeliveryPage({ searchParams }: Props) {
  const day = dayParam((await searchParams).day);
  const api = await getApi();
  const [products, warehouses, foods] = await Promise.all([
    allPages((page) => api.ownProducts({ ...page, status: 'approved' })),
    api.warehouses(),
    api.foods(),
  ]);
  return (
    <>
      <PageHead title="Tell us what you bring" back={{ href: '/farm/deliveries', label: 'Bring goods' }} />
      {products.length === 0 ? (
        <Empty
          icon="box"
          title="None of your products is in the shop yet"
          action={
            <ButtonLink data-testid="to-farm-products" href="/farm/products">
              My products
            </ButtonLink>
          }
        >
          Freshbee checks every new product first. Then you can bring it.
        </Empty>
      ) : (
        <BringForm
          products={products}
          warehouses={warehouses}
          foods={foods}
          today={plainDay(new Date())}
          day={day}
        />
      )}
    </>
  );
}
