'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { messageOf } from '@/api/client';
import { CATEGORIES, type Food, type OwnProduct, type Placed, type Terms } from '@/api/schemas';
import { uploadProductPhoto } from '@/api/upload';
import { offerForm, productForm } from '@/lib/forms';
import { CATEGORY_NAMES } from '@/lib/labels';
import { digitsFor, LENGTHS, lengthHint, moneyHint, NUMBERS, shown } from '@/lib/limits';
import { formatMoney, moneyForInput, parseMoney, withShare } from '@/lib/money';
import { NO_PICTURE } from '@/lib/pictures';
import { Field, Select, TextArea } from '@/ui/field';
import { NamedForm } from '@/ui/named-form';
import { Notice } from '@/ui/notice';
import { SubmitButton } from '@/ui/submit-button';
import { useToast } from '@/ui/toast';
import { useSubmit } from '@/ui/use-submit';
import { type NewPhoto, PictureField } from './picture-field';
import { FARM, FRESHBEE } from './sides';

const PIECE = { g: 'grams', ml: 'millilitres', piece: 'pieces' };

/** "You get $4.00, customers pay $4.80." While somebody types, half an amount says nothing yet. */
function priceLine(who: string, typed: string, percent: number) {
  const cents = parseMoney(typed);
  if (cents === null) return undefined;
  return `${who} ${formatMoney(cents)}, customers pay ${formatMoney(withShare(cents, percent))}.`;
}

/** Customers read these numbers on the page of the product, so the farmer sees them first. */
const foodLine = (food: Food | undefined) =>
  food?.nutrition
    ? `Customers then see ${food.nutrition.kcal ?? '–'} kcal per ${food.nutrition.per} and the rest of the label.`
    : 'Then our menus can put this product in the basket.';

type Props = {
  product?: OwnProduct;
  terms: Terms;
  foods: Food[];
  /** The name of the farm that fills in this form. */
  farm?: string;
  /** Only for Freshbee: which farms it can ask. */
  farms?: Placed[];
};

/** One form for a farm that suggests a product and for Freshbee that asks for one. Stock comes with the goods. */
export function ProductForm({ product, terms, foods, farm = product?.farm.name, farms }: Props) {
  const router = useRouter();
  const toast = useToast();
  const side = farms ? FRESHBEE : FARM;
  const who = farms ? 'The farm gets' : 'You get';
  const [image, setImage] = useState(product?.image ?? NO_PICTURE);
  const [photo, setPhoto] = useState<NewPhoto | null>(null);
  const [words, setWords] = useState({ name: product?.name ?? '', unit: product?.unit ?? '' });
  const [farmId, setFarmId] = useState('');
  const [price, setPrice] = useState(product ? moneyForInput(product.farmCents) : '');
  const [bulkPrice, setBulkPrice] = useState(product?.bulk ? moneyForInput(product.bulk.farmCents) : '');
  const [foodKey, setFood] = useState(product?.food ?? '');
  const food = foods.find(({ key }) => key === foodKey);
  const cents = parseMoney(price);

  const schema = farms && !product ? offerForm : productForm;
  const { errors, problem, isBusy, form } = useSubmit(schema, async (values) => {
    const saved = product ?? (await side.add(values));
    if (product) await side.change(product.id, values);
    try {
      if (photo) await uploadProductPhoto(side.by, saved.id, photo.cut);
    } catch (error) {
      // The product is saved. Sending all of it again would make a second one.
      toast(`Everything is saved, only the photo is not. ${messageOf(error)}`, true);
      router.replace(`${side.path}/${saved.id}`);
      return router.refresh();
    }
    toast(product ? side.changed : side.added);
    router.push(side.list);
    router.refresh();
  });

  return (
    <NamedForm name="product" {...form} className="grid max-w-4xl gap-x-12 gap-y-8 md:grid-cols-[1fr_15rem]">
      <div className="grid content-start gap-5">
        {problem && <Notice>{problem}</Notice>}
        {farms && !product && (
          <Select
            name="farmId"
            label="Which farm do we ask?"
            value={farmId}
            onChange={(event) => setFarmId(event.target.value)}
            error={errors.farmId}
          >
            <option value="">Choose one</option>
            {farms.map(({ id, name, town }) => (
              <option key={id} value={id}>
                {name}, {town}
              </option>
            ))}
          </Select>
        )}
        <Field
          name="name"
          label="Name"
          maxLength={LENGTHS.name.max}
          value={words.name}
          onChange={(event) => setWords({ ...words, name: event.target.value })}
          error={errors.name}
        />
        <TextArea
          name="description"
          label="Description"
          hint={`Where it comes from and how it tastes. ${lengthHint(LENGTHS.description)}`}
          defaultValue={product?.description}
          error={errors.description}
        />
        <div className="field-row">
          <Select
            name="category"
            label="Category"
            defaultValue={product?.category ?? ''}
            error={errors.category}
          >
            {!product && <option value="">Choose one</option>}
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
            value={words.unit}
            onChange={(event) => setWords({ ...words, unit: event.target.value })}
            error={errors.unit}
          />
          <Field
            name="farmCents"
            label={farms ? 'What the farm gets, in dollars' : 'What you get, in dollars'}
            inputMode="decimal"
            hint={
              priceLine(who, price, terms.sharePercent) ??
              `${moneyHint(NUMBERS.farmCents)} You see here what customers pay.`
            }
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            error={errors.farmCents}
          />
          <Field
            name="lowStockAt"
            label={farms ? 'Counts as low at' : 'Warn me at'}
            inputMode="numeric"
            hint={`A store with this many left counts as low. Up to ${shown(NUMBERS.lowStock.max)}.`}
            maxLength={digitsFor(NUMBERS.lowStock)}
            defaultValue={product?.lowStockAt ?? 10}
            error={errors.lowStockAt}
          />
        </div>
        <fieldset className="field-row border-t border-line pt-5">
          <legend className="float-left mb-3.5 font-head text-heading font-bold sm:col-span-2">
            Offer for restaurants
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
            label={farms ? 'What the farm gets for one' : 'What you get for one'}
            optional
            inputMode="decimal"
            hint={priceLine(who, bulkPrice, terms.bulkSharePercent) ?? 'Less than for one alone.'}
            value={bulkPrice}
            onChange={(event) => setBulkPrice(event.target.value)}
            error={errors.bulkCents}
          />
        </fieldset>
        <fieldset className="field-row border-t border-line pt-5">
          <legend className="float-left mb-3.5 font-head text-heading font-bold sm:col-span-2">
            For our recipes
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
            hint={`A bag of 1 kg has 1,000 grams. Up to ${shown(NUMBERS.pack.max)}.`}
            maxLength={digitsFor(NUMBERS.pack)}
            defaultValue={product?.packAmount ?? undefined}
            error={errors.packAmount}
          />
        </fieldset>
      </div>
      <PictureField
        side={side}
        product={product}
        image={image}
        onImage={setImage}
        photo={photo}
        onPhoto={setPhoto}
        error={errors.image}
        words={{
          ...words,
          farm: farm ?? farms?.find(({ id }) => id === farmId)?.name ?? 'Farm',
          priceCents: cents === null ? null : withShare(cents, terms.sharePercent),
        }}
      />
      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton busy={isBusy}>{product ? 'Save changes' : side.submit}</SubmitButton>
        {product?.status === 'approved' && (
          <p className="max-w-md text-[0.9375rem] text-ink-soft">
            A new name, pack, price or food takes it out of the shop until Freshbee has checked it again.
          </p>
        )}
      </div>
    </NamedForm>
  );
}
