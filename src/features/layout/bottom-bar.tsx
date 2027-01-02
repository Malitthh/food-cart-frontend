'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BasketIcon, useBasketWords } from '@/features/basket/basket-icon';
import { SEARCH_FIELD } from '@/features/shop/search-box';
import { Icon } from '@/ui/icon';
import { Bar, barPlace, Place } from './bar';
import { activeEntry, BASKET, canBuy, type Entry, FAVOURITES, homeOf, ORDERS, type Who } from './menu';

const HOME: Entry = { href: '/', label: 'Home', icon: 'home' };

function BasketPlace({ isActive }: { isActive: boolean }) {
  const { count, spoken } = useBasketWords();
  return (
    <Link
      data-testid="bottom-bar-basket"
      href={BASKET.href}
      aria-label={spoken}
      aria-current={isActive ? 'page' : undefined}
      className={barPlace(isActive)}
    >
      <BasketIcon count={count} />
      {BASKET.label}
    </Link>
  );
}

/** The search field is always at the top, so this only brings the cursor and the keyboard there. */
function SearchPlace() {
  return (
    <button
      data-testid="bottom-bar-search"
      type="button"
      className={barPlace(false)}
      onClick={() => document.getElementById(SEARCH_FIELD)?.focus({ preventScroll: true })}
    >
      <Icon name="search" size={24} />
      Search
    </button>
  );
}

export function ShopBar({ visitor }: { visitor: Who | null }) {
  const path = usePathname();
  const entry = (item: Entry) => <Place entry={item} isActive={activeEntry([item], path) !== undefined} />;
  const home = <Place entry={HOME} isActive={path === HOME.href} />;
  if (visitor && !canBuy(visitor)) {
    const label = visitor.approved ? 'Work' : 'My application';
    return (
      <Bar label="Shop" className="md:hidden">
        {[home, <SearchPlace key="search" />, entry({ href: homeOf(visitor), label, icon: 'store' })]}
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
