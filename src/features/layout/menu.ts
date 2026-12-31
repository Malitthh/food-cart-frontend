import type { Role } from '@/api/schemas';
import type { IconName } from '@/ui/icon';

type Entry = { href: string; label: string; icon: IconName };

const ORDER_BOARD: Entry = { href: '/staff', label: 'Orders', icon: 'receipt' };
const STAFF: Entry[] = [
  ORDER_BOARD,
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

/** Where a person lands after signing in. */
export const homeOf = (role: Role) => WORK_MENU[role][0]?.href ?? '/';

/** The longest matching entry wins, or "/staff" would also light up on "/staff/products". */
export function activeEntry(entries: { href: string }[], path: string): string | undefined {
  return entries
    .map((entry) => entry.href)
    .filter((href) => path === href || path.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
}
