import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import { PRODUCT_STATUSES } from '@/api/schemas';
import { getApi, requireRole } from '@/api/server';
import { ProductTable } from '@/features/staff/product-table';
import { StockButton } from '@/features/supplier/stock-button';
import { PRODUCT_NAMES } from '@/lib/labels';
import { oneOf, pageParam, type RawParams, textParam } from '@/lib/params';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { FilterLinks } from '@/ui/filter-links';
import { Pager } from '@/ui/pager';
import { SearchForm } from '@/ui/search-form';

export const metadata: Metadata = { title: 'My products' };

export default async function SupplierPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  await requireRole(['supplier'], '/supplier');
  const params = await searchParams;
  const q = textParam(params.q);
  const status = oneOf(PRODUCT_STATUSES, params.status);
  const result = await (await getApi()).ownProducts({
    q,
    status,
    page: pageParam(params.page),
    pageSize: 24,
  });
  const hrefOf = (change: Record<string, string | number | undefined>) =>
    `/supplier${toQuery({ q, status, ...change })}`;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-title">My products</h1>
        <ButtonLink href="/supplier/new" icon="add">
          Add a product
        </ButtonLink>
      </div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <FilterLinks
          label="State"
          entries={[
            { label: 'All', href: hrefOf({ status: undefined }), isActive: !status },
            ...PRODUCT_STATUSES.map((entry) => ({
              label: PRODUCT_NAMES[entry],
              href: hrefOf({ status: entry }),
              isActive: status === entry,
            })),
          ]}
        />
        <SearchForm action="/supplier" label="Search my products" value={q} keep={{ status }} />
      </div>
      {result.data.length === 0 ? (
        <Empty icon="box" title="No products here">
          Try another state, or add your first product.
        </Empty>
      ) : (
        <ProductTable
          products={result.data}
          caption="My products"
          actions={(product) => (
            <>
              <StockButton product={product} />
              <ButtonLink
                href={`/supplier/${product.id}`}
                look="line"
                small
                aria-label={`Edit ${product.name}`}
              >
                Edit
              </ButtonLink>
            </>
          )}
        />
      )}
      <Pager {...result} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
