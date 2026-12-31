import type { Role } from '@/api/schemas';
import type { IconName } from '@/ui/icon';

export type Entry = { href: string; label: string; icon: IconName };

const STAFF: Entry[] = [
  { href: '/staff', label: 'Orders', icon: 'receipt' },
  { href: '/staff/products', label: 'Products', icon: 'box' },
  { href: '/staff/vehicles', label: 'Vehicles', icon: 'van' },
];

/** The places of each role. It only decides what is shown; every page and the back end check the role again. */
export const WORK_MENU: Record<Role, Entry[]> = {
  customer: [],
  supplier: [
    { href: '/supplier', label: 'My products', icon: 'box' },
    { href: '/supplier/new', label: 'Add a product', icon: 'add' },
  ],
  employee: STAFF,
  admin: [
    ...STAFF,
    { href: '/admin/users', label: 'Users', icon: 'users' },
    { href: '/admin/report', label: 'Sales', icon: 'chart' },
  ],
};

export const FAVOURITES: Entry = { href: '/favourites', label: 'Favourites', icon: 'heart' };
export const ORDERS: Entry = { href: '/orders', label: 'Orders', icon: 'receipt' };
export const BASKET: Entry = { href: '/basket', label: 'Basket', icon: 'basket' };

/** Guests can shop too. They sign in when they pay, or when they want to keep something. */
export const canBuy = (role: Role | undefined) => role === undefined || role === 'customer';

/** Where a person lands after signing in. */
export const homeOf = (role: Role) => WORK_MENU[role][0]?.href ?? '/';

/** The longest matching entry wins, or "/staff" would also light up on "/staff/products". */
export function activeEntry(entries: { href: string }[], path: string): string | undefined {
  return entries
    .map((entry) => entry.href)
    .filter((href) => path === href || path.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
}
