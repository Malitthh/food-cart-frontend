import type { Metadata } from 'next';
import { getApi, orNotFound } from '@/api/server';
import { DeleteProduct } from '@/features/farm/delete-product';
import { ProductForm } from '@/features/farm/product-form';
import { Notice } from '@/ui/notice';
import { ProductTag } from '@/ui/tag';

export const metadata: Metadata = { title: 'Edit a product' };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const api = await getApi();
  const [product, prices, foods] = await Promise.all([
    orNotFound(api.ownProduct(id)),
    api.prices(),
    api.foods(),
  ]);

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
      <ProductForm product={product} prices={prices} foods={foods} />
    </>
  );
}
