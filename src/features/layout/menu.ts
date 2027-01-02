import type { Role } from '@/api/schemas';
import type { IconName } from '@/ui/icon';

export type Entry = { href: string; label: string; icon: IconName };
/** What waits for somebody, by the address of its page. */
export type Counts = Record<string, number>;
type Group = { title?: string; entries: Entry[] };

/** `name` stands next to the logo. `onPhone` are the places of the bar at the bottom; "More" has all of them. */
export type Area = { name: string; home: string; groups: Group[]; onPhone: string[] };

/** One store sees only its own. The admin has the same lists for all of them. */
const STORE: Entry[] = [
  { href: '/store', label: 'Today', icon: 'clock' },
  { href: '/store/calendar', label: 'Calendar', icon: 'calendar' },
  { href: '/store/orders', label: 'Orders', icon: 'receipt' },
  { href: '/store/runs', label: 'Runs', icon: 'wheel' },
  { href: '/store/stock', label: 'Stock', icon: 'warehouse' },
  { href: '/store/transfers', label: 'Transfers', icon: 'transfer' },
  { href: '/store/vehicles', label: 'Vehicles', icon: 'van' },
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
  driver: {
    name: 'Drive',
    home: '/drive',
    groups: [
      {
        entries: [
          { href: '/drive', label: 'Jobs', icon: 'wheel' },
          { href: '/drive/calendar', label: 'Calendar', icon: 'calendar' },
          { href: '/drive/earnings', label: 'Earnings', icon: 'coins' },
          { href: '/drive/reviews', label: 'Reviews', icon: 'star' },
        ],
      },
    ],
    onPhone: ['/drive', '/drive/calendar', '/drive/earnings', '/drive/reviews'],
  },
  store: {
    name: 'Store',
    home: '/store',
    groups: [
      {
        entries: [
          ...STORE,
          { href: '/store/earnings', label: 'Earnings', icon: 'coins' },
          { href: '/store/reviews', label: 'Reviews', icon: 'star' },
        ],
      },
    ],
    onPhone: ['/store', '/store/orders', '/store/runs', '/store/stock'],
  },
  admin: {
    name: 'Admin',
    home: '/admin',
    groups: [
      {
        entries: [
          { href: '/admin', label: 'Overview', icon: 'home' },
          { href: '/admin/applications', label: 'Applications', icon: 'paper' },
          { href: '/admin/products', label: 'Products', icon: 'box' },
          { href: '/admin/photos', label: 'Photos', icon: 'images' },
          { href: '/admin/reviews', label: 'Reviews', icon: 'star' },
          { href: '/admin/revenue', label: 'Revenue', icon: 'chart' },
          { href: '/admin/payouts', label: 'Payouts', icon: 'coins' },
          { href: '/admin/warehouses', label: 'Stores', icon: 'warehouse' },
          { href: '/admin/users', label: 'Users and roles', icon: 'users' },
        ],
      },
      { title: 'All stores', entries: STORE },
    ],
    onPhone: ['/admin', '/admin/applications', '/admin/products', '/store/orders'],
  },
};

export const FAVOURITES: Entry = { href: '/favourites', label: 'Favourites', icon: 'heart' };
export const ORDERS: Entry = { href: '/orders', label: 'Orders', icon: 'receipt' };
export const MENUS: Entry = { href: '/menus', label: 'Menus', icon: 'pot' };
export const MY_MENUS: Entry = { href: '/my-menus', label: 'My menus', icon: 'pot' };
export const BASKET: Entry = { href: '/basket', label: 'Basket', icon: 'basket' };

/** An account as the menus see it. Without `approved` it waits for an admin, and can only work on its papers. */
export type Who = { role: Role; approved: boolean };

/** Where somebody tells us who they are, and sends their papers. */
export const JOIN: Entry = { href: '/join', label: 'My application', icon: 'paper' };
export const PAPERS: Entry = { ...JOIN, label: 'My papers' };

/** Guests can shop too. They sign in when they pay, or when they want to keep something. */
export const canBuy = (visitor: Who | null | undefined) =>
  !visitor || (visitor.approved && AREAS[visitor.role] === undefined);

/** Who looks at the shop: nobody can put something in a basket from a work account. */
export type Buyer = 'home' | 'restaurant' | null;
export function buyerOf(visitor: Who | null): Buyer {
  if (!canBuy(visitor)) return null;
  return visitor?.role === 'restaurant' ? 'restaurant' : 'home';
}

/** Where a person lands after signing in. */
export const homeOf = ({ role, approved }: Who) => (approved ? (AREAS[role]?.home ?? '/') : JOIN.href);

/** The longest matching entry wins, or "/store" would also light up on "/store/orders". */
export function activeEntry(entries: { href: string }[], path: string): string | undefined {
  return entries
    .map((entry) => entry.href)
    .filter((href) => path === href || path.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
}
