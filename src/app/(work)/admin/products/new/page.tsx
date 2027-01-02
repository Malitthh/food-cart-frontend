import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { ProductForm } from '@/features/products/product-form';

export const metadata: Metadata = { title: 'New product' };

export default async function NewOfferPage() {
  const api = await getApi();
  const [farms, terms, foods] = await Promise.all([api.staffFarms(), api.terms(), api.foods()]);
  return (
    <>
      <h1 id="page-title" data-testid="page-title" className="text-title">
        New product
      </h1>
      <p className="mt-1 mb-7 text-ink-soft">
        We ask the farm first. When it accepts, the product is in the shop.
      </p>
      <ProductForm terms={terms} foods={foods} farms={farms} />
    </>
  );
}
