import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getApi } from '@/api/server';
import { ProductForm } from '@/features/products/product-form';

export const metadata: Metadata = { title: 'Suggest a product' };

export default async function NewProductPage() {
  const api = await getApi();
  const [farm, terms, foods] = await Promise.all([api.ownFarm(), api.terms(), api.foods()]);
  if (!farm) redirect('/farm');
  return (
    <>
      <h1 id="page-title" data-testid="page-title" className="text-title">
        Suggest a product
      </h1>
      <p className="mt-1 mb-7 text-ink-soft">Freshbee checks it first. Then it is in the shop.</p>
      <ProductForm farm={farm.name} terms={terms} foods={foods} />
    </>
  );
}
