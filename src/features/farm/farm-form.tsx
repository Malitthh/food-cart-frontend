'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/api/browser';
import type { Farm } from '@/api/schemas';
import { PlaceField } from '@/features/area/place-field';
import { farmForm } from '@/lib/forms';
import { LENGTHS, lengthHint } from '@/lib/limits';
import { Field, TextArea } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { SubmitButton } from '@/ui/submit-button';
import { useToast } from '@/ui/toast';
import { useSubmit } from '@/ui/use-submit';

export function FarmForm({ farm }: { farm: Farm | null }) {
  const router = useRouter();
  const toast = useToast();
  const { errors, problem, isBusy, form } = useSubmit(farmForm, async (values) => {
    await api.saveFarm(values);
    toast(farm ? 'Your farm page is saved' : 'Welcome. Now add your first product.');
    if (!farm) router.push('/farm/products/new');
    router.refresh();
  });
  return (
    <form {...form} className="grid max-w-xl gap-5">
      {problem && <Notice>{problem}</Notice>}
      <Field
        name="name"
        label="Name of the farm"
        maxLength={LENGTHS.name.max}
        defaultValue={farm?.name}
        error={errors.name}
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
      <SubmitButton busy={isBusy} className="w-fit">
        Save
      </SubmitButton>
    </form>
  );
}
