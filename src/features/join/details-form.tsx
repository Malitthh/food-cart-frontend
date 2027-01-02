'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/api/browser';
import type { Applicant, ApplicationDetails } from '@/api/platform-schemas';
import { PlaceField } from '@/features/area/place-field';
import { PHONE_HINT } from '@/lib/forms';
import { JOIN_FORMS, needsCold } from '@/lib/join-forms';
import { LENGTHS, lengthHint } from '@/lib/limits';
import { Field, Select, TextArea } from '@/ui/field';
import { NamedForm } from '@/ui/named-form';
import { Notice } from '@/ui/notice';
import { SubmitButton } from '@/ui/submit-button';
import { useSubmit } from '@/ui/use-submit';
import { RideFields } from './ride-fields';
import { SellsField } from './sells-field';

const NAMES: Record<Exclude<Applicant, 'driver'>, string> = {
  restaurant: 'Name of the restaurant',
  farmer: 'Name of the farm',
  store: 'Name of the store',
};
const PLACES: Record<Applicant, { label: string; hint?: string }> = {
  restaurant: { label: 'Suburb or postcode' },
  farmer: { label: 'Town or postcode', hint: 'It shows your farm on the map.' },
  store: { label: 'Suburb or postcode', hint: 'Customers near you find your store first.' },
  driver: { label: 'Where you start', hint: 'Suburb or postcode. We show you jobs close to it.' },
};

/** The first step: who they are. What they answer here decides which documents come next. */
export function DetailsForm({ role, details }: { role: Applicant; details: ApplicationDetails | null }) {
  const router = useRouter();
  const [sells, setSells] = useState(details?.sells ?? []);
  const [ride, setRide] = useState(details?.ride ?? null);
  const { errors, problem, isBusy, form } = useSubmit(JOIN_FORMS[role], async (values) => {
    await api.saveApplication(role, values);
    router.push('/join?step=2');
    router.refresh();
  });
  const place = details?.town ? { city: details.town, postalCode: details.postalCode ?? '' } : undefined;
  return (
    <NamedForm name="join-details" {...form} className="grid gap-6">
      {problem && <Notice>{problem}</Notice>}
      {role === 'driver' ? (
        <RideFields ride={ride} onRide={setRide} details={details} errors={errors} />
      ) : (
        <Field
          name="name"
          label={NAMES[role]}
          autoComplete="organization"
          maxLength={LENGTHS.name.max}
          defaultValue={details?.name ?? ''}
          error={errors.name}
        />
      )}
      {(role === 'farmer' || role === 'store') && (
        <SellsField
          label="What do you sell?"
          hint="Choose all. We only ask for the documents that belong to it."
          chosen={sells}
          onChange={setSells}
          error={errors.sells}
        />
      )}
      {role === 'store' && (
        <Select
          name="coldRoom"
          label="Do you have a cold room?"
          hint={needsCold(sells) ? 'Meat, fish, milk and eggs need one.' : undefined}
          defaultValue={details ? (details.coldRoom ? 'yes' : 'no') : ''}
          error={errors.coldRoom}
        >
          <option value="" disabled>
            Choose
          </option>
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </Select>
      )}
      {role === 'farmer' && (
        <TextArea
          name="story"
          label="Your story"
          hint={`What you grow and how you work. Customers read it. ${lengthHint(LENGTHS.story)}`}
          rows={5}
          defaultValue={details?.story ?? ''}
          error={errors.story}
        />
      )}
      {(role === 'restaurant' || role === 'store') && (
        <Field
          name="line1"
          label="Street and number"
          autoComplete="address-line1"
          maxLength={LENGTHS.street.max}
          defaultValue={details?.line1 ?? ''}
          error={errors.line1}
        />
      )}
      <PlaceField {...PLACES[role]} name="town" value={place} error={errors.town ?? errors.postalCode} />
      <div className="field-row">
        <Field
          name="phone"
          label="Phone"
          type="tel"
          autoComplete="tel"
          hint={PHONE_HINT}
          defaultValue={details?.phone ?? ''}
          error={errors.phone}
        />
        <Field
          name="abn"
          label="ABN"
          inputMode="numeric"
          maxLength={LENGTHS.abn.max}
          hint="The 11 digits of your Australian Business Number."
          defaultValue={details?.abn ?? ''}
          error={errors.abn}
        />
      </div>
      <SubmitButton busy={isBusy} className="w-fit">
        Save and go on
      </SubmitButton>
    </NamedForm>
  );
}
