import type { Metadata } from 'next';
import { getApi, getVisitor } from '@/api/server';
import { FilterBar } from '@/features/shop/filter-bar';
import { hrefFor } from '@/features/shop/links';
import { ProductTile } from '@/features/shop/product-tile';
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
const FIRST_SCREEN = 6;

export default async function ProductsPage({ searchParams }: Props) {
  const filters = readFilters(await searchParams);
  const [api, visitor] = await Promise.all([getApi(), getVisitor()]);
  const { data, total, page, pageSize } = await api.products({ ...filters, pageSize: PAGE_SIZE });
  const canBuy = visitor === null || visitor.role === 'customer';

  return (
    <div className="wrap pt-10">
      <div className="mb-5 flex flex-wrap items-baseline gap-x-4">
        <h1 className="text-title">{titleOf(filters)}</h1>
        <p role="status" className="text-ink-soft tabular-nums">
          {total} {total === 1 ? 'product' : 'products'}
        </p>
      </div>
      <FilterBar filters={filters} />
      {data.length === 0 ? (
        <Empty
          icon="search"
          title="Nothing matches"
          action={
            <ButtonLink href="/products" look="line">
              Show all food
            </ButtonLink>
          }
        >
          Try a shorter word, or another category.
        </Empty>
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-9 pt-8 sm:grid-cols-3 lg:grid-cols-6 lg:gap-x-5">
          {data.map((product, index) => (
            <li key={product.id}>
              <ProductTile product={product} canBuy={canBuy} eager={index < FIRST_SCREEN} />
            </li>
          ))}
        </ul>
      )}
      <Pager
        page={page}
        pageSize={pageSize}
        total={total}
        hrefOf={(next) => hrefFor(filters, { page: next })}
      />
    </div>
  );
}
