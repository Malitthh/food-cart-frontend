import Link from 'next/link';
import type { User } from '@/api/schemas';
import { BasketButton } from '@/features/basket/basket-button';
import { NextDelivery } from '@/features/delivery/next-delivery';
import { FavouritesLink } from '@/features/favourites/link';
import { SearchBox } from '@/features/shop/search-box';
import { BRAND } from '@/lib/brand';
import { Icon } from '@/ui/icon';
import { Logo } from '@/ui/logo';
import { AccountMenu } from './account-menu';
import { FoldingHeader } from './fold';
import { CategoryTabs, WorkTabs } from './head-tabs';
import { canBuy } from './menu';

function HomeLink() {
  return (
    <Link href="/" aria-label={`${BRAND}, home`} className="rounded-sm">
      <Logo className="h-9.5 w-auto lg:h-12.5" />
    </Link>
  );
}

function Account({ visitor }: { visitor: User | null }) {
  if (visitor) return <AccountMenu user={{ name: visitor.name, role: visitor.role }} />;
  return (
    <Link href="/sign-in" className="head-link state">
      <Icon name="person" size={24} />
      Sign in
    </Link>
  );
}

const TOP_ROW = 'flex h-15 items-center justify-between gap-2 md:h-21 md:justify-start md:gap-5 lg:gap-8';

/** On a phone the search has its own row. The rows marked `data-fold` hide while somebody scrolls down. */
export function ShopHeader({ visitor }: { visitor: User | null }) {
  const isShopper = canBuy(visitor?.role);
  return (
    <FoldingHeader>
      <div className="head-top">
        <div className="wrap grid md:block">
          <div className={TOP_ROW}>
            <div data-fold className="contents">
              <HomeLink />
            </div>
            <SearchBox className="max-md:absolute max-md:inset-x-4 max-md:top-15 md:max-w-130 md:flex-1" />
            <div data-fold className="flex items-center gap-1 md:ml-auto lg:gap-3">
              {isShopper && <FavouritesLink />}
              <Account visitor={visitor} />
            </div>
            {isShopper && <BasketButton />}
          </div>
          <div aria-hidden="true" className="h-15 md:hidden" />
        </div>
      </div>
      <div data-fold className="head-links">
        <div className="wrap flex items-center justify-between gap-8">
          <CategoryTabs />
          <NextDelivery className="shrink-0 max-xl:hidden" />
        </div>
      </div>
    </FoldingHeader>
  );
}

/** The same two rows, with the places of the role. A phone has them in the bar at the bottom. */
export function WorkHeader({ visitor }: { visitor: User | null }) {
  return (
    <FoldingHeader>
      <div className="head-top">
        <div className={`wrap ${TOP_ROW}`}>
          <HomeLink />
          <div className="md:ml-auto">
            <Account visitor={visitor} />
          </div>
        </div>
      </div>
      {visitor && (
        <div data-fold className="head-links max-md:hidden">
          <div className="wrap">
            <WorkTabs role={visitor.role} />
          </div>
        </div>
      )}
    </FoldingHeader>
  );
}
