import type { Role } from '@/api/schemas';
import { getApi } from '@/api/server';
import type { Counts } from './menu';

/** What waits for this person. When the back end does not say, the menu still works without the numbers. */
export async function countWaiting(role: Role): Promise<Counts> {
  if (role === 'farmer') {
    const offers = await (await getApi()).ownProducts({ status: 'offered', pageSize: 1 }).catch(() => null);
    return { '/farm/products': offers?.total ?? 0 };
  }
  if (role !== 'employee' && role !== 'admin') return {};
  const api = await getApi();
  const first = { status: 'draft', pageSize: 1 };
  const [products, photos] = await Promise.all([
    api.staffProducts(first).catch(() => null),
    api.staffPhotos(first).catch(() => null),
  ]);
  return { '/office/products': products?.total ?? 0, '/office/photos': photos?.total ?? 0 };
}
