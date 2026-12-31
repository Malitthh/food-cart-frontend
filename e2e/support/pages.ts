import type { Role } from '@/api/schemas';
import type { Actor } from './test';

type Who = Role | 'guest';

const idOf = (page: { data: { id: string }[] }) => page.data[0]?.id ?? 'missing';

/** Every page of the shop, seen by somebody who may see it. A new page belongs in here. */
export const PAGES: Record<Who, (actor: Actor) => Promise<string[]>> = {
  guest: async ({ api }) => {
    const [farm] = await api.farms();
    return [
      '/',
      '/products',
      '/products?q=nothing-like-this',
      `/products/${idOf(await api.products({ q: 'milk' }))}`,
      '/menus',
      '/menus/baked-salmon?people=4',
      '/farms',
      `/farms/${farm?.id}`,
      '/how-it-works',
      '/photo-credits',
      '/basket',
      '/sign-in',
      '/sign-up',
      '/no-such-page',
    ];
  },
  customer: async ({ api }) => [
    '/checkout',
    '/orders',
    `/orders/${idOf(await api.orders({}))}`,
    '/favourites',
    '/account',
    '/office',
  ],
  restaurant: async () => ['/business', '/products?category=vegetables', '/orders'],
  farmer: async ({ api }) => [
    '/farm',
    '/farm/products',
    '/farm/products/new',
    `/farm/products/${idOf(await api.ownProducts({}))}`,
    '/farm/stock',
    '/farm/deliveries',
    '/farm/deliveries/new',
    '/farm/earnings',
    '/farm/profile',
  ],
  driver: async ({ api }) => ['/drive', `/drive/${idOf(await api.driverRuns({}))}`],
  employee: async ({ api }) => [
    '/office',
    '/office/orders',
    '/office/orders?status=delivered',
    `/office/orders/${idOf(await api.staffOrders({}))}`,
    '/office/products?view=all',
    '/office/stock',
    '/office/transfers',
    '/office/runs',
    `/office/runs/${idOf(await api.runs({}))}`,
    '/office/runs/new',
    '/office/vehicles',
  ],
  admin: async () => ['/admin', '/admin/revenue', '/admin/payouts', '/admin/users', '/admin/warehouses'],
};

export const PEOPLE = Object.keys(PAGES) as Who[];
