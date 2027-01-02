'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/api/browser';
import type { Business } from '@/api/schemas';
import { businessForm } from '@/lib/forms';
import { LENGTHS } from '@/lib/limits';
import { Field } from '@/ui/field';
import { NamedForm } from '@/ui/named-form';
import { Notice } from '@/ui/notice';
import { SubmitButton } from '@/ui/submit-button';
import { useToast } from '@/ui/toast';
import { useSubmit } from '@/ui/use-submit';

export function BusinessForm({ business }: { business: Business | null }) {
  const router = useRouter();
  const toast = useToast();
  const { errors, problem, isBusy, form } = useSubmit(businessForm, async (values) => {
    await api.saveBusiness(values);
    toast('Saved. You now see the restaurant prices.');
    if (!business) router.push('/products');
    router.refresh();
  });
  return (
    <NamedForm name="business" {...form} className="grid max-w-md gap-5">
      {problem && <Notice>{problem}</Notice>}
      <Field
        name="name"
        label="Name of the business"
        autoComplete="organization"
        maxLength={LENGTHS.name.max}
        defaultValue={business?.name}
        error={errors.name}
      />
      <Field
        name="abn"
        label="ABN"
        inputMode="numeric"
        maxLength={LENGTHS.abn.max}
        hint="The 11 digits of your Australian Business Number."
        defaultValue={business?.abn}
        error={errors.abn}
      />
      <SubmitButton busy={isBusy} className="w-fit">
        Save
      </SubmitButton>
    </NamedForm>
  );
}
