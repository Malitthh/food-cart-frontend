'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { CATEGORIES, SORTS, type Sort } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { CATEGORY_NAMES, SORT_NAMES } from '@/lib/labels';
import type { Filters } from '@/lib/params';
import { Icon } from '@/ui/icon';
import { hrefFor } from './links';

export function FilterBar({ filters }: { filters: Filters }) {
  const router = useRouter();
  const [isLoading, startTransition] = useTransition();
  const go = (change: Partial<Filters>) => startTransition(() => router.push(hrefFor(filters, change)));

  return (
    <div className="flex flex-wrap items-center gap-x-8 gap-y-4 border-b border-line" aria-busy={isLoading}>
      <nav aria-label="Categories" className="-mb-px">
        <ul className="flex flex-wrap gap-x-6">
          {[undefined, ...CATEGORIES].map((category) => {
            const isActive = filters.category === category;
            return (
              <li key={category ?? 'all'}>
                <Link
                  href={hrefFor(filters, { category })}
                  aria-current={isActive ? 'page' : undefined}
                  className={cx(
                    'flex items-center gap-2 border-b-3 py-2.5 font-semibold hover:text-primary',
                    isActive ? 'border-primary text-primary' : 'border-transparent',
                  )}
                >
                  <Icon name={category ?? 'all'} size={20} />
                  {category ? CATEGORY_NAMES[category] : 'All food'}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pb-3 lg:ml-auto">
        <label className="flex items-center gap-2.5 font-medium">
          <input
            type="checkbox"
            className="size-5 accent-primary"
            checked={filters.inStock}
            onChange={(event) => go({ inStock: event.target.checked })}
          />
          In stock only
        </label>
        <label className="flex items-center gap-2.5 font-medium">
          Sort
          <select
            className="control w-auto"
            value={filters.sort}
            onChange={(event) => go({ sort: event.target.value as Sort })}
          >
            {SORTS.map((sort) => (
              <option key={sort} value={sort}>
                {SORT_NAMES[sort]}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
