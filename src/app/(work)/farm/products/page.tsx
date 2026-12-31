import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import { PRODUCT_STATUSES, type ProductStatus } from '@/api/schemas';
import { getApi } from '@/api/server';
import { ProductTable } from '@/features/staff/product-table';
import { PRODUCT_NAMES } from '@/lib/labels';
import { oneOf, pageParam, type RawParams, textParam } from '@/lib/params';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { ListFilters, PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';
import { SearchForm } from '@/ui/search-form';
import { Tabs } from '@/ui/tabs';

export const metadata: Metadata = { title: 'My products' };

const PATH = '/farm/products';
const TABS: ProductStatus[] = ['draft', 'approved', 'rejected'];

export default async function OwnProductsPage({ searchParams }: { searchParams: Promise<RawParams> }) {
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
    PATH + toQuery({ q, status, ...change });

  return (
    <>
      <PageHead title="My products">
        <SearchForm action={PATH} label="Search my products" value={q} keep={{ status }} />
        <ButtonLink href="/farm/products/new" icon="add">
          Suggest a product
        </ButtonLink>
      </PageHead>
      <ListFilters>
        <Tabs
          label="State"
          entries={[
            { label: 'All', href: hrefOf({ status: undefined }), isActive: !status },
            ...TABS.map((entry) => ({
              label: PRODUCT_NAMES[entry],
              href: hrefOf({ status: entry }),
              isActive: status === entry,
            })),
          ]}
        />
      </ListFilters>
      {result.data.length === 0 ? (
        <Empty icon="box" title="No products here">
          Try another state, or suggest your first product. Our staff check it before it is in the shop.
        </Empty>
      ) : (
        <ProductTable
          products={result.data}
          caption="My products"
          columns={['yours', 'stock', 'sold', 'state']}
          actions={(product) =>
            product.status !== 'offered' &&
            product.status !== 'declined' && (
              <ButtonLink
                href={`/farm/products/${product.id}`}
                look="line"
                small
                aria-label={`Edit ${product.name}`}
              >
                Edit
              </ButtonLink>
            )
          }
        />
      )}
      <Pager {...result} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
