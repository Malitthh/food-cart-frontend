import type { Metadata } from 'next';
import { getApi, requireRole } from '@/api/server';
import { OwnEarnings } from '@/features/earnings/own-earnings';

export const metadata: Metadata = { title: 'Earnings' };

export default async function StoreEarningsPage() {
  // The pages around this one are also for the admin, who has no store.
  await requireRole(['store']);
  const api = await getApi();
  const [earnings, { storePercent, bulkStorePercent }] = await Promise.all([api.earnings(), api.terms()]);
  const rule = [
    `You get ${storePercent}% of the food in every order that you pack,`,
    `and ${bulkStorePercent}% when a restaurant buys at the bulk price.`,
    'When you send food to another store for an order, you also get the fee for bringing it over.',
  ].join(' ');
  return <OwnEarnings earnings={earnings} rule={rule} />;
}
