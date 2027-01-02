import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getApi, getVisitor } from '@/api/server';
import { getShelf } from '@/features/area/server';
import { buyerOf } from '@/features/layout/menu';
import { FilterBar } from '@/features/shop/filter-bar';
import { hrefFor } from '@/features/shop/links';
import { GridPlaceholder, ProductGrid } from '@/features/shop/product-grid';
import { CATEGORY_NAMES } from '@/lib/labels';
import { type Filters, type RawParams, readFilters } from '@/lib/params';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { Pager } from '@/ui/pager';

type Props = { searchParams: Promise<RawParams> };

const titleOf = ({ q, category }: Filters) =>
  q ? `Results for “${q}”` : category ? CATEGORY_NAMES[category] : 'All food';

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { title: titleOf(readFilters(await searchParams)) };
}

const PAGE_SIZE = 24;

async function Results({ filters }: { filters: Filters }) {
  const [api, visitor, shelf] = await Promise.all([getApi(), getVisitor(), getShelf()]);
  const { data, total, page, pageSize } = await api.products({
    ...filters,
    pageSize: PAGE_SIZE,
    at: shelf?.id,
  });
  if (data.length === 0) {
    return (
      <Empty
        icon="search"
        title="Nothing matches"
        action={
          <ButtonLink data-testid="show-all-products" href="/products" look="line">
            Show all food
          </ButtonLink>
        }
      >
        Try a shorter word, or another category.
      </Empty>
    );
  }
  return (
    <>
      <p role="status" className="mb-4 text-ink-soft tabular-nums">
        {total} {total === 1 ? 'product' : 'products'}
      </p>
      <ProductGrid products={data} buyer={buyerOf(visitor)} place={shelf?.name} isFirst />
      <Pager
        page={page}
        pageSize={pageSize}
        total={total}
        hrefOf={(next) => hrefFor(filters, { page: next })}
      />
    </>
  );
}

export default async function ProductsPage({ searchParams }: Props) {
  const filters = readFilters(await searchParams);
  return (
    <div className="wrap pt-8">
      <h1 id="page-title" data-testid="page-title" className="mb-4 text-title">
        {titleOf(filters)}
      </h1>
      <FilterBar filters={filters} />
      <div className="pt-6">
        <Suspense fallback={<GridPlaceholder count={PAGE_SIZE} />}>
          <Results filters={filters} />
        </Suspense>
      </div>
    </div>
  );
}
