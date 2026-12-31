'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import type { Role } from '@/api/schemas';
import { spokenCount } from '@/features/basket/basket-button';
import { useLandedCount } from '@/features/basket/flight';
import { useBasketState } from '@/features/basket/provider';
import { SEARCH_FIELD } from '@/features/shop/search-box';
import { cx } from '@/lib/cx';
import { Cart } from '@/ui/cart';
import { Icon } from '@/ui/icon';
import { activeEntry, BASKET, canBuy, type Entry, FAVOURITES, homeOf, ORDERS, WORK_MENU } from './menu';

const HOME: Entry = { href: '/', label: 'Home', icon: 'home' };

const place = (isActive: boolean) =>
  cx(
    'flex h-14 w-full flex-col items-center justify-center gap-0.5 text-center text-xs leading-tight font-semibold',
    isActive ? 'text-primary' : 'text-ink-soft',
  );

function Place({ entry, isActive }: { entry: Entry; isActive: boolean }) {
  return (
    <Link href={entry.href} aria-current={isActive ? 'page' : undefined} className={place(isActive)}>
      <Icon name={entry.icon} size={24} />
      {entry.label}
    </Link>
  );
}

function BasketPlace({ isActive }: { isActive: boolean }) {
  const { count } = useBasketState();
  const shown = useLandedCount(count);
  return (
    <Link
      href={BASKET.href}
      data-basket
      aria-label={spokenCount(count)}
      aria-current={isActive ? 'page' : undefined}
      className={place(isActive)}
    >
      <span className="relative">
        <Cart width={29} data-cart />
        {shown > 0 && (
          <span className="absolute -top-1.5 left-5 min-w-5 rounded-full bg-primary px-1 text-center leading-5 font-bold text-on-primary tabular-nums">
            {shown}
          </span>
        )}
      </span>
      {BASKET.label}
    </Link>
  );
}

/** The search field is always at the top, so this only brings the cursor and the keyboard there. */
function SearchPlace() {
  return (
    <button
      type="button"
      className={place(false)}
      onClick={() => document.getElementById(SEARCH_FIELD)?.focus({ preventScroll: true })}
    >
      <Icon name="search" size={24} />
      Search
    </button>
  );
}

function Bar({ label, children }: { label: string; children: ReactNode[] }) {
  return (
    <nav aria-label={label} className="bottom-bar md:hidden">
      <ul className="flex">
        {children.map((child, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: the places of a bar never move
          <li key={index} className="min-w-0 flex-1">
            {child}
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The menu of a phone, where a thumb reaches it. It takes its own space at the end of the page. */
export function ShopBar({ role }: { role: Role | undefined }) {
  const path = usePathname();
  const entry = (item: Entry) => <Place entry={item} isActive={activeEntry([item], path) !== undefined} />;
  const home = <Place entry={HOME} isActive={path === HOME.href} />;
  if (role && !canBuy(role)) {
    return (
      <Bar label="Shop">
        {[home, <SearchPlace key="search" />, entry({ href: homeOf(role), label: 'Work', icon: 'store' })]}
      </Bar>
    );
  }
  return (
    <Bar label="Shop">
      {[
        home,
        <SearchPlace key="search" />,
        entry(FAVOURITES),
        entry(ORDERS),
        <BasketPlace key="basket" isActive={path === BASKET.href} />,
      ]}
    </Bar>
  );
}

export function WorkBar({ role }: { role: Role }) {
  const active = activeEntry(WORK_MENU[role], usePathname());
  return (
    <Bar label="Work on a phone">
      {WORK_MENU[role].map((entry) => (
        <Place key={entry.href} entry={entry} isActive={entry.href === active} />
      ))}
    </Bar>
  );
}
