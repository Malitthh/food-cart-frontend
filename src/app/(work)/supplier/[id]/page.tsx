import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { allPages } from '@/api/pages';
import { getApi, requireRole } from '@/api/server';
import { DeleteProduct } from '@/features/supplier/delete-product';
import { ProductForm } from '@/features/supplier/product-form';
import { Notice } from '@/ui/notice';
import { ProductTag } from '@/ui/tag';

export const metadata: Metadata = { title: 'Edit a product' };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole(['supplier'], `/supplier/${id}`);
  const api = await getApi();
  // The back end has no "one of my products", and the public one hides drafts.
  const product = (await allPages(api.ownProducts)).find((entry) => entry.id === id);
  if (!product) notFound();

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-title">{product.name}</h1>
        <ProductTag status={product.status} />
        <DeleteProduct id={product.id} name={product.name} />
      </div>
      {product.rejectionReason && (
        <Notice className="mb-6 max-w-4xl">
          Rejected: {product.rejectionReason} Change it and save, and our staff will look again.
        </Notice>
      )}
      <ProductForm product={product} />
    </>
  );
}
