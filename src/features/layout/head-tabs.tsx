'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { CATEGORIES } from '@/api/schemas';
import { hrefFor } from '@/features/shop/links';
import { CATEGORY_TABS } from '@/lib/labels';
import { readFilters } from '@/lib/params';
import { Icon } from '@/ui/icon';
import { useActiveInView } from '@/ui/use-active-in-view';
import { type Entry, MENUS } from './menu';

type Tab = Entry & { isActive: boolean };

function Tabs({ label, tabs }: { label: string; tabs: Tab[] }) {
  const list = useActiveInView(tabs.find((tab) => tab.isActive)?.href);

  return (
    <nav data-testid="shop-nav" aria-label={label} className="min-w-0">
      <ul ref={list} className="head-tabs relative">
        {tabs.map(({ href, label: name, icon, isActive }) => (
          <li data-testid="shop-nav-item" key={name}>
            <Link
              data-testid="shop-nav-link"
              data-id={href}
              href={href}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon name={icon} />
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const CATALOGUE = '/products';

/** Another category keeps the search and the sorting. The home page shows all food, so that tab is on there too. */
export function CategoryTabs() {
  const path = usePathname();
  const params = useSearchParams();
  const isList = path === CATALOGUE;
  const filters = readFilters(isList ? Object.fromEntries(params) : {});
  const tabs = [undefined, ...CATEGORIES].map((category) => ({
    href: hrefFor(filters, { category }),
    label: category ? CATEGORY_TABS[category] : 'All food',
    icon: category ?? ('all' as const),
    isActive: (isList || path === '/') && filters.category === category,
  }));
  const menus = { ...MENUS, isActive: path.startsWith(MENUS.href) };
  return <Tabs label="Food" tabs={[...tabs, menus]} />;
}
