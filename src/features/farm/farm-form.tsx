'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/api/browser';
import type { OwnFarm } from '@/api/schemas';
import { PlaceField } from '@/features/area/place-field';
import { farmForm } from '@/lib/forms';
import { LENGTHS, lengthHint } from '@/lib/limits';
import { Field, TextArea } from '@/ui/field';
import { NamedForm } from '@/ui/named-form';
import { Notice } from '@/ui/notice';
import { SubmitButton } from '@/ui/submit-button';
import { useToast } from '@/ui/toast';
import { useSubmit } from '@/ui/use-submit';
import { type Choice, Favourites } from './favourites';

export function FarmForm({ farm, products = [] }: { farm: OwnFarm | null; products?: Choice[] }) {
  const router = useRouter();
  const toast = useToast();
  // One that has left the shop is not on the list, so nobody could untick it.
  const [favourites, setFavourites] = useState(() =>
    (farm?.favouriteIds ?? []).filter((id) => products.some((product) => product.id === id)),
  );
  const { errors, problem, isBusy, form } = useSubmit(farmForm, async (values) => {
    await api.saveFarm({ ...values, favouriteIds: favourites });
    toast(farm ? 'Your farm page is saved' : 'Welcome. Now add your first product.');
    if (!farm) router.push('/farm/products/new');
    router.refresh();
  });
  return (
    <NamedForm name="farm-profile" {...form} className="grid max-w-xl gap-5">
      {problem && <Notice>{problem}</Notice>}
      <Field
        name="name"
        label="Name of the farm"
        maxLength={LENGTHS.name.max}
        defaultValue={farm?.name}
        error={errors.name}
      />
      <Field
        name="headline"
        label="One line about you"
        hint={`It stands under your name, such as "Peaches since 1962". ${lengthHint(LENGTHS.headline)}`}
        optional
        defaultValue={farm?.headline}
        error={errors.headline}
      />
      <PlaceField
        name="town"
        label="Town or postcode"
        hint="It shows your farm on the map."
        value={farm ? { city: farm.town, postalCode: farm.postalCode } : undefined}
        error={errors.town ?? errors.postalCode}
      />
      <TextArea
        name="story"
        label="Your story"
        hint={`What you grow and how you work. ${lengthHint(LENGTHS.story)}`}
        rows={6}
        defaultValue={farm?.story}
        error={errors.story}
      />
      {products.length > 0 && <Favourites products={products} chosen={favourites} onChange={setFavourites} />}
      <SubmitButton busy={isBusy} className="w-fit">
        Save
      </SubmitButton>
    </NamedForm>
  );
}
