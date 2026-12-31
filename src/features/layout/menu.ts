import type { Role } from '@/api/schemas';
import type { IconName } from '@/ui/icon';

export type Entry = { href: string; label: string; icon: IconName };
/** What waits for somebody, by the address of its page. */
export type Counts = Record<string, number>;
type Group = { title?: string; entries: Entry[] };

/** `name` stands next to the logo. `onPhone` are the places of the bar at the bottom; "More" has all of them. */
export type Area = { name: string; home: string; groups: Group[]; onPhone: string[] };

const OFFICE: Entry[] = [
  { href: '/office', label: 'Today', icon: 'clock' },
  { href: '/office/calendar', label: 'Calendar', icon: 'calendar' },
  { href: '/office/orders', label: 'Orders', icon: 'receipt' },
  { href: '/office/runs', label: 'Runs', icon: 'wheel' },
  { href: '/office/stock', label: 'Stock', icon: 'warehouse' },
  { href: '/office/transfers', label: 'Transfers', icon: 'transfer' },
  { href: '/office/products', label: 'Products', icon: 'box' },
  { href: '/office/photos', label: 'Photos', icon: 'images' },
  { href: '/office/vehicles', label: 'Vehicles', icon: 'van' },
];

/** The work places of the roles. It only decides what is shown; every page and the back end check the role again. */
export const AREAS: Partial<Record<Role, Area>> = {
  farmer: {
    name: 'Farm',
    home: '/farm',
    groups: [
      {
        entries: [
          { href: '/farm', label: 'Overview', icon: 'home' },
          { href: '/farm/products', label: 'Products', icon: 'box' },
          { href: '/farm/stock', label: 'Stock', icon: 'warehouse' },
          { href: '/farm/deliveries', label: 'Bring goods', icon: 'van' },
          { href: '/farm/calendar', label: 'Calendar', icon: 'calendar' },
          { href: '/farm/earnings', label: 'Earnings', icon: 'coins' },
          { href: '/farm/profile', label: 'My farm', icon: 'barn' },
        ],
      },
    ],
    onPhone: ['/farm', '/farm/products', '/farm/deliveries', '/farm/earnings'],
  },
  driver: { name: 'Drive', home: '/drive', groups: [], onPhone: [] },
  employee: {
    name: 'Office',
    home: '/office',
    groups: [{ entries: OFFICE }],
    onPhone: ['/office', '/office/orders', '/office/runs', '/office/stock'],
  },
  admin: {
    name: 'Admin',
    home: '/admin',
    groups: [
      {
        entries: [
          { href: '/admin', label: 'Overview', icon: 'home' },
          { href: '/admin/revenue', label: 'Revenue', icon: 'chart' },
          { href: '/admin/payouts', label: 'Payouts', icon: 'coins' },
          { href: '/admin/warehouses', label: 'Warehouses', icon: 'warehouse' },
          { href: '/admin/users', label: 'Users and roles', icon: 'users' },
        ],
      },
      { title: 'Office', entries: OFFICE },
    ],
    onPhone: ['/admin', '/admin/revenue', '/admin/payouts', '/office'],
  },
};

export const FAVOURITES: Entry = { href: '/favourites', label: 'Favourites', icon: 'heart' };
export const ORDERS: Entry = { href: '/orders', label: 'Orders', icon: 'receipt' };
export const MENUS: Entry = { href: '/menus', label: 'Menus', icon: 'pot' };
export const MY_MENUS: Entry = { href: '/my-menus', label: 'My menus', icon: 'pot' };
export const BASKET: Entry = { href: '/basket', label: 'Basket', icon: 'basket' };

/** Guests can shop too. They sign in when they pay, or when they want to keep something. */
export const canBuy = (role: Role | undefined) => role === undefined || AREAS[role] === undefined;

/** Who looks at the shop: nobody can put something in a basket from a work account. */
export type Buyer = 'home' | 'restaurant' | null;
export function buyerOf(visitor: { role: Role } | null): Buyer {
  if (!canBuy(visitor?.role)) return null;
  return visitor?.role === 'restaurant' ? 'restaurant' : 'home';
}

/** Where a person lands after signing in. */
export const homeOf = (role: Role) => AREAS[role]?.home ?? '/';

/** The longest matching entry wins, or "/office" would also light up on "/office/orders". */
export function activeEntry(entries: { href: string }[], path: string): string | undefined {
  return entries
    .map((entry) => entry.href)
    .filter((href) => path === href || path.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
}
