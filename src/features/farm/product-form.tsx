'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/api/browser';
import { CATEGORIES, type Food, type OwnProduct, type Terms } from '@/api/schemas';
import { productForm } from '@/lib/forms';
import { CATEGORY_NAMES } from '@/lib/labels';
import { digitsFor, LENGTHS, lengthHint, moneyHint, NUMBERS, shown } from '@/lib/limits';
import { formatMoney, moneyForInput, parseMoney, withShare } from '@/lib/money';
import { NO_PICTURE, PICTURES, pictureName } from '@/lib/pictures';
import { Field, Select, TextArea } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { Photo } from '@/ui/photo';
import { SubmitButton } from '@/ui/submit-button';
import { useToast } from '@/ui/toast';
import { useSubmit } from '@/ui/use-submit';

const PIECE = { g: 'grams', ml: 'millilitres', piece: 'pieces' };

/** "You get $4.00, customers pay $4.80." While somebody types, half an amount says nothing yet. */
function priceLine(typed: string, percent: number) {
  const cents = parseMoney(typed);
  if (cents === null) return undefined;
  return `You get ${formatMoney(cents)}, customers pay ${formatMoney(withShare(cents, percent))}.`;
}

/** Customers read these numbers on the page of the product, so the farmer sees them first. */
const foodLine = (food: Food | undefined) =>
  food?.nutrition
    ? `Customers then see ${food.nutrition.kcal ?? '–'} kcal per ${food.nutrition.per} and the rest of the label.`
    : 'Then our menus can put your product in the basket.';

type Props = { product?: OwnProduct; terms: Terms; foods: Food[] };

/** One form for a new product and for an old one. Stock is not in it: it comes when the farmer brings goods. */
export function ProductForm({ product, terms, foods }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [image, setImage] = useState(product?.image ?? NO_PICTURE);
  const [price, setPrice] = useState(product ? moneyForInput(product.farmCents) : '');
  const [bulkPrice, setBulkPrice] = useState(product?.bulk ? moneyForInput(product.bulk.farmCents) : '');
  const [foodKey, setFood] = useState(product?.food ?? '');
  const food = foods.find(({ key }) => key === foodKey);
  const { errors, problem, isBusy, form } = useSubmit(productForm, async (values) => {
    if (product) await api.changeProduct(product.id, values);
    else await api.addProduct(values);
    toast(product ? 'Your changes are saved' : 'Added. Our staff will check it.');
    router.push('/farm/products');
    router.refresh();
  });

  return (
    <form {...form} className="grid max-w-4xl gap-x-12 gap-y-8 md:grid-cols-[1fr_15rem]">
      <div className="grid content-start gap-5">
        {problem && <Notice>{problem}</Notice>}
        <Field
          name="name"
          label="Name"
          maxLength={LENGTHS.name.max}
          defaultValue={product?.name}
          error={errors.name}
        />
        <TextArea
          name="description"
          label="Description"
          hint={`Where it comes from and how it tastes. ${lengthHint(LENGTHS.description)}`}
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
            hint="What one pack holds, like 350 g, 3 pack or 1 bunch. Customers buy whole packs."
            maxLength={LENGTHS.unit.max}
            defaultValue={product?.unit}
            error={errors.unit}
          />
          <Field
            name="farmCents"
            label="What you get, in dollars"
            inputMode="decimal"
            hint={
              priceLine(price, terms.sharePercent) ??
              `${moneyHint(NUMBERS.farmCents)} You see here what customers pay.`
            }
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            error={errors.farmCents}
          />
          <Field
            name="lowStockAt"
            label="Warn me at"
            inputMode="numeric"
            hint={`A warehouse with this many left counts as low. Up to ${shown(NUMBERS.lowStock.max)}.`}
            maxLength={digitsFor(NUMBERS.lowStock)}
            defaultValue={product?.lowStockAt ?? 10}
            error={errors.lowStockAt}
          />
        </div>
        <fieldset className="grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
          <legend className="float-left font-head text-heading font-bold sm:col-span-2">
            Offer for restaurants, if you like
          </legend>
          <Field
            name="bulkFrom"
            label="From how many"
            optional
            inputMode="numeric"
            hint={`${NUMBERS.bulkFrom.min} to ${NUMBERS.bulkFrom.max} of one product.`}
            maxLength={digitsFor(NUMBERS.bulkFrom)}
            defaultValue={product?.bulk?.from}
            error={errors.bulkFrom}
          />
          <Field
            name="bulkCents"
            label="What you get for one"
            optional
            inputMode="decimal"
            hint={priceLine(bulkPrice, terms.bulkSharePercent) ?? 'Less than for one alone.'}
            value={bulkPrice}
            onChange={(event) => setBulkPrice(event.target.value)}
            error={errors.bulkCents}
          />
        </fieldset>
        <fieldset className="grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
          <legend className="float-left font-head text-heading font-bold sm:col-span-2">
            For our recipes, if you like
          </legend>
          <Select
            name="food"
            label="Which food is it"
            optional
            value={foodKey}
            onChange={(event) => setFood(event.target.value)}
            hint={foodLine(food)}
            error={errors.food}
          >
            <option value="">None of these</option>
            {foods.map(({ key, name }) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
          </Select>
          <Field
            name="packAmount"
            label={`How much is in it${food ? `, in ${PIECE[food.unit]}` : ''}`}
            optional
            inputMode="numeric"
            hint="A bag of 1 kg has 1000 grams."
            maxLength={digitsFor(NUMBERS.pack)}
            defaultValue={product?.packAmount ?? undefined}
            error={errors.packAmount}
          />
        </fieldset>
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
        <SubmitButton busy={isBusy}>{product ? 'Save changes' : 'Add product'}</SubmitButton>
        {product?.status === 'approved' && (
          <p className="max-w-md text-[0.9375rem] text-ink-soft">
            A new name, unit or price takes it out of the shop until our staff have checked it again.
          </p>
        )}
      </div>
    </form>
  );
}
