import Link from 'next/link';
import type { User } from '@/api/schemas';
import { AreaButton } from '@/features/area/area-button';
import { type Area, storeFor } from '@/features/area/place';
import { BasketButton } from '@/features/basket/basket-button';
import { NextDelivery } from '@/features/delivery/next-delivery';
import { EasyLink } from '@/features/easy/link';
import { canBeEasy } from '@/features/easy/view';
import { FavouritesLink } from '@/features/favourites/link';
import { Bell } from '@/features/notices/bell';
import { SearchBox } from '@/features/shop/search-box';
import { BRAND } from '@/lib/brand';
import { Icon } from '@/ui/icon';
import { Logo } from '@/ui/logo';
import { AccountMenu } from './account-menu';
import { FoldingHeader } from './fold';
import { CategoryTabs } from './head-tabs';
import { canBuy } from './menu';
import { ThemeButton } from './theme';

function HomeLink() {
  return (
    <Link data-testid="logo-link" href="/" aria-label={`${BRAND}, home`} className="rounded-sm">
      <Logo className="h-8.5 w-auto min-[22.5rem]:h-9.5 lg:h-12.5" />
    </Link>
  );
}

/** All that the menu of a page needs to know about somebody. The rest stays on the server. */
const pick = ({ name, role, approved }: User) => ({ name, role, approved });

function Account({ visitor }: { visitor: User | null }) {
  if (visitor) return <AccountMenu user={pick(visitor)} />;
  return (
    <Link data-testid="sign-in-link" href="/sign-in" className="head-link state">
      <Icon name="person" size={24} />
      Sign in
    </Link>
  );
}

const TOP_ROW =
  'flex h-15 items-center justify-between gap-2 md:h-21 md:justify-start md:gap-3 lg:gap-5 xl:gap-8';

/** On a phone the search has its own row. The rows marked `data-fold` hide while somebody scrolls down. */
export function ShopHeader({ visitor, area }: { visitor: User | null; area: Area | null }) {
  const isShopper = canBuy(visitor);
  return (
    <FoldingHeader>
      <div className="head-top">
        <div className="wrap grid md:block">
          <div className={TOP_ROW}>
            <div data-fold className="contents">
              <HomeLink />
              {isShopper && <AreaButton area={area} className="max-xl:hidden" />}
            </div>
            <SearchBox
              shelf={storeFor(area)?.id}
              className="max-md:absolute max-md:inset-x-4 max-md:top-15 md:min-w-54 md:max-w-130 md:flex-1"
            />
            <div data-fold className="flex items-center md:ml-auto md:gap-1 lg:gap-3">
              {isShopper && <FavouritesLink />}
              {canBeEasy(visitor) && <EasyLink className="max-xl:hidden" />}
              <ThemeButton />
              {visitor && <Bell role={visitor.role} />}
              <Account visitor={visitor} />
            </div>
            {isShopper && <BasketButton />}
          </div>
          <div aria-hidden="true" className="h-15 md:hidden" />
        </div>
      </div>
      {isShopper && (
        <div data-fold className="head-area xl:hidden">
          <div className="wrap flex items-center justify-between gap-2">
            <AreaButton area={area} className="-ml-2.5 min-w-0" />
            {canBeEasy(visitor) && <EasyLink withWords className="-mr-2.5 shrink-0" />}
          </div>
        </div>
      )}
      <div data-fold className="head-links">
        <div className="wrap flex items-center justify-between gap-8">
          <CategoryTabs />
          <NextDelivery className="shrink-0 max-[100rem]:hidden" />
        </div>
      </div>
    </FoldingHeader>
  );
}
