import type { Metadata } from 'next';
import { requireRole } from '@/api/server';
import { ProductForm } from '@/features/supplier/product-form';

export const metadata: Metadata = { title: 'Add a product' };

export default async function NewProductPage() {
  await requireRole(['supplier'], '/supplier/new');
  return (
    <>
      <h1 className="text-title">Add a product</h1>
      <p className="mt-1 mb-7 text-ink-soft">Our staff check it first. Then it is in the shop.</p>
      <ProductForm />
    </>
  );
}
