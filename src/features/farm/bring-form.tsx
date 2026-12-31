'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/api/browser';
import type { OwnProduct, Warehouse } from '@/api/schemas';
import { bringForm } from '@/lib/forms';
import { Field, Select } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { SubmitButton } from '@/ui/submit-button';
import { useToast } from '@/ui/toast';
import { useSubmit } from '@/ui/use-submit';

type Props = {
  products: Pick<OwnProduct, 'id' | 'name' | 'unit'>[];
  warehouses: Pick<Warehouse, 'id' | 'name' | 'town'>[];
  today: string;
};

export function BringForm({ products, warehouses, today }: Props) {
  const router = useRouter();
  const toast = useToast();
  const { errors, problem, isBusy, form } = useSubmit(bringForm, async (goods) => {
    await api.bringGoods(goods);
    toast('Thank you. The warehouse knows that you come.');
    router.push('/farm/deliveries');
    router.refresh();
  });
  return (
    <form {...form} className="grid max-w-2xl gap-6">
      {(problem ?? errors.items) && <Notice>{problem ?? errors.items}</Notice>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Select name="warehouseId" label="To which warehouse?" defaultValue="" error={errors.warehouseId}>
          <option value="">Choose one</option>
          {warehouses.map(({ id, name, town }) => (
            <option key={id} value={id}>
              {name}, {town}
            </option>
          ))}
        </Select>
        <Field
          name="day"
          label="On which day?"
          type="date"
          min={today}
          defaultValue={today}
          error={errors.day}
        />
      </div>
      <fieldset>
        <legend className="mb-2 font-head text-heading font-bold">How many?</legend>
        <p className="mb-3 text-ink-soft">Leave the others empty.</p>
        <ul className="count-rows">
          {products.map(({ id, name, unit }) => (
            <li key={id}>
              <Field
                name={`count-${id}`}
                label={`${name}, ${unit}`}
                inputMode="numeric"
                error={errors[`count-${id}`]}
              />
            </li>
          ))}
        </ul>
      </fieldset>
      <SubmitButton busy={isBusy} className="w-fit">
        Tell the warehouse
      </SubmitButton>
    </form>
  );
}
