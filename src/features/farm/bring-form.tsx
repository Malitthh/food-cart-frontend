'use client';

import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';
import { api } from '@/api/browser';
import type { Food, OwnProduct, Warehouse } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { bringForm, countName, lastDay } from '@/lib/forms';
import { DAYS_AHEAD, digitsFor, NUMBERS, numberHint, shown } from '@/lib/limits';
import { loadText, packAmount, packTimes, packWords } from '@/lib/packs';
import { DateField } from '@/ui/date-field';
import { ErrorText, Select } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { Photo } from '@/ui/photo';
import { SubmitButton } from '@/ui/submit-button';
import { useToast } from '@/ui/toast';
import { useSubmit } from '@/ui/use-submit';

type Product = Pick<
  OwnProduct,
  'id' | 'name' | 'unit' | 'image' | 'photoId' | 'category' | 'food' | 'packAmount'
>;
type Props = {
  products: Product[];
  warehouses: Pick<Warehouse, 'id' | 'name' | 'town'>[];
  foods: Pick<Food, 'key' | 'unit'>[];
  today: string;
  /** The day that was chosen in the calendar. */
  day?: string | undefined;
};

const count = (number: number, word: string) => `${shown(number)} ${word}${number === 1 ? '' : 's'}`;

export function BringForm({ products, warehouses, foods, today, day = today }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [typed, setTyped] = useState<Record<string, string>>({});
  const { errors, problem, isBusy, form } = useSubmit(bringForm(today), async (goods) => {
    await api.bringGoods(goods);
    toast('Thank you. The warehouse knows that you come.');
    router.push('/farm/deliveries');
    router.refresh();
  });

  const rows = products.map((product) => {
    const text = typed[product.id] ?? '';
    const packs = /^\d+$/.test(text.trim()) ? Number(text) : 0;
    return { product, text, packs, pack: packAmount(product, foods) };
  });
  const filled = rows.filter(({ packs }) => packs > 0);
  const packs = filled.reduce((sum, row) => sum + row.packs, 0);
  const load = [count(filled.length, 'product'), count(packs, 'pack'), loadText(filled)];

  return (
    <form {...form} className="grid max-w-3xl gap-6">
      {problem && <Notice>{problem}</Notice>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Select name="warehouseId" label="To which warehouse?" defaultValue="" error={errors.warehouseId}>
          <option value="">Choose one</option>
          {warehouses.map(({ id, name, town }) => (
            <option key={id} value={id}>
              {name}, {town}
            </option>
          ))}
        </Select>
        <DateField
          name="day"
          label="On which day?"
          value={day}
          today={today}
          min={today}
          max={lastDay(today)}
          hint={`Today or a day in the next ${DAYS_AHEAD} days.`}
          error={errors.day}
        />
      </div>
      <fieldset>
        <legend className="font-head text-heading font-bold">How many packs do you bring?</legend>
        <p className="mt-1 mb-3 text-ink-soft">
          {numberHint(NUMBERS.delivery)} Leave a product empty if you do not bring it.
        </p>
        <ul className="bring-rows">
          {rows.map(({ product, text, packs, pack }) => (
            <PackRow
              key={product.id}
              product={product}
              text={text}
              load={packs > 0 ? loadText([{ packs, pack }]) : null}
              onType={(next) => setTyped({ ...typed, [product.id]: next })}
              error={errors[countName(product.id)]}
            />
          ))}
        </ul>
      </fieldset>
      <div className="grid gap-3">
        <p aria-live="polite" className="min-h-[1.5em] font-semibold tabular-nums">
          {filled.length > 0 && load.filter(Boolean).join(', ')}
        </p>
        <SubmitButton busy={isBusy} className="w-fit">
          Tell the warehouse
        </SubmitButton>
      </div>
    </form>
  );
}

type RowProps = {
  product: Product;
  text: string;
  load: string | null;
  onType: (text: string) => void;
  error?: string;
};

/** Says what one pack is before anybody types, and what the number comes to while they do. */
function PackRow({ product, text, load, onType, error }: RowProps) {
  const id = useId();
  const { name, unit, image, photoId, category } = product;
  return (
    <li>
      <Photo
        image={image}
        photoId={photoId}
        category={category}
        sizes="48px"
        className="size-12 rounded-md"
      />
      <div className="min-w-0">
        <label htmlFor={id} className="block font-semibold">
          {name}
        </label>
        <p id={`${id}-pack`} className="text-[0.9375rem] text-ink-soft">
          {packWords(unit)}
        </p>
      </div>
      <div className="bring-number">
        <input
          id={id}
          name={countName(product.id)}
          inputMode="numeric"
          autoComplete="off"
          maxLength={digitsFor(NUMBERS.delivery)}
          value={text}
          onChange={(event) => onType(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={cx(`${id}-pack`, error && `${id}-error`)}
          className="control"
        />
        <span aria-hidden="true">× {packTimes(unit)}</span>
        <span className="font-semibold">{load && `= ${load}`}</span>
      </div>
      <ErrorText id={`${id}-error`}>{error}</ErrorText>
    </li>
  );
}
