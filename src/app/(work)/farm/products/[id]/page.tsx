import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getApi, orNotFound } from '@/api/server';
import { DeleteProduct } from '@/features/farm/delete-product';
import { ProductForm } from '@/features/products/product-form';
import { isOffer, mayDelete } from '@/lib/products';
import { Notice } from '@/ui/notice';
import { ProductTag } from '@/ui/tag';

export const metadata: Metadata = { title: 'Edit a product' };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const api = await getApi();
  const [product, terms, foods] = await Promise.all([
    orNotFound(api.ownProduct(id)),
    api.terms(),
    api.foods(),
  ]);

  // An offer of Freshbee is answered in the list. It cannot be changed here.
  if (isOffer(product)) redirect('/farm/products');

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 id="page-title" data-testid="page-title" className="text-title">
          {product.name}
        </h1>
        <ProductTag status={product.status} />
        {mayDelete(product) && <DeleteProduct id={product.id} name={product.name} />}
      </div>
      {product.rejectionReason && (
        <Notice className="mb-6 max-w-4xl">
          Freshbee declined: {product.rejectionReason} Change it and save, and we look again.
        </Notice>
      )}
      <ProductForm product={product} terms={terms} foods={foods} />
    </>
  );
}
