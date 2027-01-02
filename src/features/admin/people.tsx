import Link from 'next/link';
import type { Overview } from '@/api/platform-schemas';
import type { Role } from '@/api/schemas';
import { Icon, type IconName } from '@/ui/icon';

const NAMES: Record<Role, { icon: IconName; name: string }> = {
  customer: { icon: 'home', name: 'Homes' },
  restaurant: { icon: 'kitchen', name: 'Restaurants' },
  farmer: { icon: 'barn', name: 'Farms' },
  store: { icon: 'store', name: 'Stores' },
  driver: { icon: 'wheel', name: 'Drivers' },
  admin: { icon: 'lock', name: 'Admins' },
};

type Row = Overview['people'][number];

/** Who sent an application waits for an admin, so that is a link of its own. The others still fill it in. */
function Joining({ role, waiting, toRead }: Pick<Row, 'role' | 'waiting' | 'toRead'>) {
  if (toRead > 0)
    return (
      <Link
        data-testid="people-to-approve"
        data-id={role}
        href={`/admin/applications?role=${role}`}
        className="people-new"
      >
        {toRead} to approve
      </Link>
    );
  return <span className="text-[0.9375rem] text-ink-soft">{waiting > 0 && `${waiting} joining`}</span>;
}

/** How many of each kind are with us, and how many are on their way in. All tiles have the same size. */
export const People = ({ people }: Pick<Overview, 'people'>) => (
  <ul data-testid="people-list" className="people-row">
    {people.map(({ role, approved, ...joining }) => (
      <li data-testid="people-item" data-id={role} key={role} className="people-tile">
        <Link
          data-testid="people-link"
          href={`/admin/users?role=${role}`}
          className="cover-link flex items-center gap-2 font-semibold"
        >
          <span className="text-primary">
            <Icon name={NAMES[role].icon} size={22} />
          </span>
          {NAMES[role].name}
        </Link>
        <span className="font-head text-title leading-none font-bold tabular-nums">{approved}</span>
        <Joining role={role} {...joining} />
      </li>
    ))}
  </ul>
);
