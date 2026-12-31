import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getApi } from '@/api/server';
import { ProductForm } from '@/features/farm/product-form';

export const metadata: Metadata = { title: 'Add a product' };

export default async function NewProductPage() {
  const api = await getApi();
  const [farm, prices, foods] = await Promise.all([api.ownFarm(), api.prices(), api.foods()]);
  if (!farm) redirect('/farm');
  return (
    <>
      <h1 className="text-title">Add a product</h1>
      <p className="mt-1 mb-7 text-ink-soft">Our staff check it first. Then it is in the shop.</p>
      <ProductForm prices={prices} foods={foods} />
    </>
  );
}
