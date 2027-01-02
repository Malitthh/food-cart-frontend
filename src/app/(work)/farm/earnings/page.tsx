import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { OwnEarnings } from '@/features/earnings/own-earnings';
import { formatMoney } from '@/lib/money';

export const metadata: Metadata = { title: 'Earnings' };

export default async function FarmEarningsPage() {
  const api = await getApi();
  const [earnings, { bonus, sharePercent }] = await Promise.all([api.earnings(), api.terms()]);
  const rule = [
    `You always get the price you named. Customers pay ${sharePercent}% on top,`,
    'and that pays the store, the driver and us.',
    `When a payout is over ${formatMoney(bonus.aboveCents)}, you get ${bonus.percent}% more on what is above it.`,
  ].join(' ');
  return <OwnEarnings earnings={earnings} rule={rule} withBonus />;
}
