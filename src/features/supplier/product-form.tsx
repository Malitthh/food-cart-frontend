'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/api/browser';
import { CATEGORIES, type OwnProduct } from '@/api/schemas';
import { newProductForm, productForm } from '@/lib/forms';
import { CATEGORY_NAMES } from '@/lib/labels';
import { moneyForInput } from '@/lib/money';
import { NO_PICTURE, PICTURES, pictureName } from '@/lib/pictures';
import { Button } from '@/ui/button';
import { Field, Select, TextArea } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { Photo } from '@/ui/photo';
import { useToast } from '@/ui/toast';
import { useSubmit } from '@/ui/use-submit';

/** One form for a new product and for an old one. Stock is asked only once: later it moves by a difference. */
export function ProductForm({ product }: { product?: OwnProduct }) {
  const router = useRouter();
  const toast = useToast();
  const [image, setImage] = useState(product?.image ?? NO_PICTURE);
  const { errors, problem, isBusy, form } = useSubmit(
    product ? productForm : newProductForm,
    async (values) => {
      if (product) await api.changeProduct(product.id, values);
      else await api.addProduct(values);
      toast(product ? 'Your changes are saved' : 'Added. Our staff will check it.');
      router.push('/supplier');
      router.refresh();
    },
  );

  return (
    <form {...form} className="grid max-w-4xl gap-x-12 gap-y-8 md:grid-cols-[1fr_15rem]">
      <div className="grid content-start gap-5">
        {problem && <Notice>{problem}</Notice>}
        <Field name="name" label="Name" defaultValue={product?.name} error={errors.name} />
        <TextArea
          name="description"
          label="Description"
          hint="Where it comes from and how it tastes. 10 to 500 letters."
          defaultValue={product?.description}
          error={errors.description}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Select name="category" label="Category" defaultValue={product?.category} error={errors.category}>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_NAMES[category]}
              </option>
            ))}
          </Select>
          <Field
            name="unit"
            label="Sold as"
            placeholder="1 kg, 6 pack, 1 piece"
            defaultValue={product?.unit}
            error={errors.unit}
          />
          <Field
            name="priceCents"
            label="Price in dollars"
            inputMode="decimal"
            defaultValue={product && moneyForInput(product.priceCents)}
            error={errors.priceCents}
          />
          <Field
            name="costCents"
            label="Your cost in dollars"
            inputMode="decimal"
            hint="Customers never see this."
            defaultValue={product && moneyForInput(product.costCents)}
            error={errors.costCents}
          />
          {!product && <Field name="stock" label="In stock" inputMode="numeric" error={errors.stock} />}
          <Field
            name="lowStockAt"
            label="Warn me at"
            inputMode="numeric"
            hint="Low stock starts at this number."
            defaultValue={product?.lowStockAt ?? 10}
            error={errors.lowStockAt}
          />
        </div>
      </div>
      <div className="grid content-start gap-4">
        <Photo image={image} sizes="240px" className="w-full rounded-lg" />
        <Select
          name="image"
          label="Picture"
          value={image}
          onChange={(event) => setImage(event.target.value)}
          error={errors.image}
        >
          {[NO_PICTURE, ...PICTURES].map((key) => (
            <option key={key} value={key}>
              {pictureName(key)}
            </option>
          ))}
        </Select>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" busy={isBusy}>
          {product ? 'Save changes' : 'Add product'}
        </Button>
        {product?.status === 'approved' && (
          <p className="max-w-md text-[0.9375rem] text-ink-soft">
            A new name, unit or price takes it out of the shop until our staff have checked it again.
          </p>
        )}
      </div>
    </form>
  );
}
