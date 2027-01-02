'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { Role, User } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { ROLE_NAMES } from '@/lib/labels';
import { Icon } from '@/ui/icon';
import { useDismiss } from '@/ui/use-dismiss';
import { AREAS, type Entry, FAVOURITES, JOIN, MY_MENUS, ORDERS, PAPERS, type Who } from './menu';
import { SignOutButton } from './sign-out';

const BUYER: Entry[] = [{ ...ORDERS, label: 'My orders' }, MY_MENUS, FAVOURITES];
const BUSINESS: Entry = { href: '/business', label: 'Business details', icon: 'kitchen' };

const SHOP: Entry = { href: '/', label: 'See the shop', icon: 'store' };
const WITHOUT_PAPERS: Role[] = ['customer', 'admin'];

/** Somebody at work goes to the shop from here, and back. Who sent us papers can always look at them. */
function linksOf({ role, approved }: Who, isAtWork: boolean): Entry[] {
  if (!approved) return [JOIN, SHOP];
  const area = AREAS[role];
  const papers = WITHOUT_PAPERS.includes(role) ? [] : [PAPERS];
  if (isAtWork) return [SHOP, ...papers];
  if (area) return [{ href: area.home, label: `Go to ${area.name}`, icon: 'store' }, ...papers];
  return role === 'restaurant' ? [...BUYER, BUSINESS, ...papers] : BUYER;
}

/** Beside the search, the favourites and the basket of the shop there is no room for a name. */
const NARROW = 'md:max-lg:sr-only';

type Props = { user: Pick<User, 'name' | 'role' | 'approved'>; isAtWork?: boolean };

/** A button that opens a list of links. Not an ARIA menu: plain links keep Tab and "open in a new tab" working. */
export function AccountMenu({ user, isAtWork = false }: Props) {
  const [isOpen, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const path = usePathname();

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new page closes the list
  useEffect(() => setOpen(false), [path]);

  useDismiss(ref, isOpen, () => setOpen(false));

  const row = 'state flex items-center gap-3 min-h-11 rounded-md px-3 py-2 text-left';
  return (
    <div ref={ref} className="relative">
      <button
        data-testid="account-button"
        id="account-button"
        type="button"
        aria-expanded={isOpen}
        aria-controls="account-menu"
        onClick={() => setOpen(!isOpen)}
        className="head-link state"
      >
        <Icon name="person" size={24} />
        <span
          className={cx(
            'max-w-16 truncate min-[22.5rem]:max-w-22 sm:max-w-32',
            isAtWork ? 'max-sm:sr-only' : NARROW,
          )}
        >
          {user.name.split(' ')[0]}
        </span>
      </button>
      <div
        id="account-menu"
        data-testid="account-menu"
        hidden={!isOpen}
        className="absolute right-0 z-50 mt-2 w-60 rounded-lg border border-line bg-surface p-2 shadow-floating"
      >
        <p className="px-3 pt-1.5 pb-2.5 text-[0.9375rem] text-ink-soft">
          {user.name}, {ROLE_NAMES[user.role].toLowerCase()}
        </p>
        <ul>
          {linksOf(user, isAtWork).map(({ href, label, icon }) => (
            <li data-testid="account-item" key={href}>
              <Link data-testid="account-link" data-id={href} href={href} className={row}>
                <Icon name={icon} />
                {label}
              </Link>
            </li>
          ))}
          <li>
            <Link data-testid="account-link" data-id="/account" href="/account" className={row}>
              <Icon name="person" />
              Profile and password
            </Link>
          </li>
          <li>
            <SignOutButton className={`${row} w-full`} />
          </li>
        </ul>
      </div>
    </div>
  );
}
