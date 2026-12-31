'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { CATEGORIES, type Role } from '@/api/schemas';
import { hrefFor } from '@/features/shop/links';
import { CATEGORY_NAMES } from '@/lib/labels';
import { readFilters } from '@/lib/params';
import { Icon } from '@/ui/icon';
import { activeEntry, type Entry, WORK_MENU } from './menu';

type Tab = Entry & { isActive: boolean };

function Tabs({ label, tabs }: { label: string; tabs: Tab[] }) {
  const list = useRef<HTMLUListElement>(null);
  const active = tabs.find((tab) => tab.isActive)?.href;

  // biome-ignore lint/correctness/useExhaustiveDependencies: another tab is the reason to look again
  useEffect(() => {
    const row = list.current;
    const current = row?.querySelector<HTMLElement>('[aria-current]');
    if (row && current) row.scrollLeft = current.offsetLeft - (row.clientWidth - current.offsetWidth) / 2;
  }, [active]);

  return (
    <nav aria-label={label} className="min-w-0">
      <ul ref={list} className="head-tabs relative">
        {tabs.map(({ href, label: name, icon, isActive }) => (
          <li key={name}>
            <Link href={href} aria-current={isActive ? 'page' : undefined}>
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
    label: category ? CATEGORY_NAMES[category] : 'All food',
    icon: category ?? ('all' as const),
    isActive: (isList || path === '/') && filters.category === category,
  }));
  return <Tabs label="Categories" tabs={tabs} />;
}

export function WorkTabs({ role }: { role: Role }) {
  const active = activeEntry(WORK_MENU[role], usePathname());
  return (
    <Tabs
      label="Work"
      tabs={WORK_MENU[role].map((entry) => ({ ...entry, isActive: entry.href === active }))}
    />
  );
}
