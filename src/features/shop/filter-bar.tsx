'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { SORTS, type Sort } from '@/api/schemas';
import { SORT_NAMES } from '@/lib/labels';
import type { Filters } from '@/lib/params';
import { hrefFor } from './links';

/** The categories are in the header. Here is the rest: what is in stock, and in which order. */
export function FilterBar({ filters }: { filters: Filters }) {
  const router = useRouter();
  const [isLoading, startTransition] = useTransition();
  const go = (change: Partial<Filters>) => startTransition(() => router.push(hrefFor(filters, change)));

  return (
    <div className="easy-hide flex flex-wrap items-center gap-x-6 gap-y-1" aria-busy={isLoading}>
      <label className="flex min-h-11 items-center gap-2.5 font-medium">
        <input
          data-testid="in-stock-filter"
          id="in-stock"
          name="inStock"
          type="checkbox"
          className="size-5 accent-primary"
          checked={filters.inStock}
          onChange={(event) => go({ inStock: event.target.checked })}
        />
        In stock only
      </label>
      <label className="flex items-center gap-2.5 font-medium">
        <span className="max-sm:sr-only">Sort</span>
        <select
          data-testid="sort-select"
          id="sort"
          name="sort"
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
  );
}
