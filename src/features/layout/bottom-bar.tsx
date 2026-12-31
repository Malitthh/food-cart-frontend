'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Role } from '@/api/schemas';
import { BasketCount, spokenCount } from '@/features/basket/basket-count';
import { useBasketState } from '@/features/basket/provider';
import { SEARCH_FIELD } from '@/features/shop/search-box';
import { Icon } from '@/ui/icon';
import { Bar, barPlace, Place } from './bar';
import { activeEntry, BASKET, canBuy, type Entry, FAVOURITES, homeOf, ORDERS } from './menu';

const HOME: Entry = { href: '/', label: 'Home', icon: 'home' };

function BasketPlace({ isActive }: { isActive: boolean }) {
  const { count } = useBasketState();
  return (
    <Link
      href={BASKET.href}
      aria-label={spokenCount(count)}
      aria-current={isActive ? 'page' : undefined}
      className={barPlace(isActive)}
    >
      <BasketCount count={count} cartWidth={29} />
      {BASKET.label}
    </Link>
  );
}

/** The search field is always at the top, so this only brings the cursor and the keyboard there. */
function SearchPlace() {
  return (
    <button
      type="button"
      className={barPlace(false)}
      onClick={() => document.getElementById(SEARCH_FIELD)?.focus({ preventScroll: true })}
    >
      <Icon name="search" size={24} />
      Search
    </button>
  );
}

export function ShopBar({ role }: { role: Role | undefined }) {
  const path = usePathname();
  const entry = (item: Entry) => <Place entry={item} isActive={activeEntry([item], path) !== undefined} />;
  const home = <Place entry={HOME} isActive={path === HOME.href} />;
  if (role && !canBuy(role)) {
    return (
      <Bar label="Shop" className="md:hidden">
        {[home, <SearchPlace key="search" />, entry({ href: homeOf(role), label: 'Work', icon: 'store' })]}
      </Bar>
    );
  }
  return (
    <Bar label="Shop" className="md:hidden">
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
