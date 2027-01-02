import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { OwnEarnings } from '@/features/earnings/own-earnings';
import { formatMoney } from '@/lib/money';

export const metadata: Metadata = { title: 'Earnings' };

export default async function DriverEarningsPage() {
  const api = await getApi();
  const [earnings, { startCents, nearKm, kmCents }] = await Promise.all([api.earnings(), api.prices()]);
  const rule = [
    `The whole delivery fee is yours: ${formatMoney(startCents)} for each order,`,
    `and ${formatMoney(kmCents)} more for each km after the first ${nearKm}.`,
    'When a customer has free delivery, we pay it instead.',
  ].join(' ');
  return <OwnEarnings earnings={earnings} rule={rule} />;
}
