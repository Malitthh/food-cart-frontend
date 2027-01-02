import { getApi } from '@/api/server';
import type { Counts, Who } from './menu';

/** What waits for this person. When the back end does not say, the menu still works without the numbers. */
export async function countWaiting({ role, approved }: Who): Promise<Counts> {
  if (!approved) return {};
  if (role === 'farmer') {
    const offers = await (await getApi()).ownProducts({ status: 'offered', pageSize: 1 }).catch(() => null);
    return { '/farm/products': offers?.total ?? 0 };
  }
  if (role === 'store') {
    const summary = await (await getApi()).summary().catch(() => null);
    return { '/store/orders': summary?.pending ?? 0 };
  }
  if (role === 'driver') {
    const jobs = await (await getApi()).jobs().catch(() => []);
    return { '/drive': jobs.length };
  }
  if (role !== 'admin') return {};
  const overview = await (await getApi()).overview().catch(() => null);
  return {
    '/admin/applications': overview?.tasks.applications ?? 0,
    '/admin/products': overview?.tasks.products ?? 0,
    '/admin/photos': overview?.tasks.photos ?? 0,
    '/admin/payouts': overview?.tasks.payouts ?? 0,
  };
}
