'use client';

import { useRouter } from 'next/navigation';
import { useRef } from 'react';
import { api } from '@/api/browser';
import type { User } from '@/api/schemas';
import { AddressFields } from '@/features/checkout/address-fields';
import { addressForm, PASSWORD_HINT, PHONE_HINT, passwordForm, profileForm } from '@/lib/forms';
import { LENGTHS } from '@/lib/limits';
import { Field, PasswordField } from '@/ui/field';
import { NamedForm } from '@/ui/named-form';
import { Notice } from '@/ui/notice';
import { SubmitButton } from '@/ui/submit-button';
import { useToast } from '@/ui/toast';
import { useSubmit } from '@/ui/use-submit';

export function ProfileForm({ user }: { user: Pick<User, 'name' | 'phone' | 'email'> }) {
  const router = useRouter();
  const toast = useToast();
  const { errors, problem, isBusy, form } = useSubmit(profileForm, async (values) => {
    await api.saveProfile(values);
    toast('Your profile is saved');
    router.refresh();
  });
  return (
    <NamedForm name="profile" {...form} className="flex flex-1 flex-col gap-5">
      {problem && <Notice>{problem}</Notice>}
      <Field
        name="name"
        label="Name"
        autoComplete="name"
        maxLength={LENGTHS.name.max}
        defaultValue={user.name}
        error={errors.name}
      />
      <Field
        name="phone"
        label="Mobile"
        type="tel"
        hint={PHONE_HINT}
        optional
        autoComplete="tel"
        defaultValue={user.phone}
        error={errors.phone}
      />
      <p className="text-ink-soft">You sign in with {user.email}. Only an admin can change that.</p>
      <SubmitButton busy={isBusy} className="mt-auto w-fit">
        Save profile
      </SubmitButton>
    </NamedForm>
  );
}

export function AddressForm({ user }: { user: Pick<User, 'name' | 'phone' | 'address'> }) {
  const router = useRouter();
  const toast = useToast();
  const { errors, problem, isBusy, form } = useSubmit(addressForm, async (values) => {
    await api.saveProfile(values);
    toast('Your address is saved');
    router.refresh();
  });
  return (
    <NamedForm name="address" {...form} className="grid content-start gap-5 scroll-mt-40">
      {problem && <Notice>{problem}</Notice>}
      <AddressFields customer={user} errors={errors} />
      <SubmitButton busy={isBusy} className="w-fit">
        Save address
      </SubmitButton>
    </NamedForm>
  );
}

export function PasswordForm() {
  const toast = useToast();
  const box = useRef<HTMLDivElement>(null);
  const { errors, problem, isBusy, form } = useSubmit(passwordForm, async (values) => {
    await api.changePassword(values);
    box.current?.querySelector('form')?.reset();
    toast('Your password is changed. Other devices are signed out.');
  });
  return (
    <div ref={box} className="flex flex-1 flex-col">
      <NamedForm name="password" {...form} className="flex flex-1 flex-col gap-5">
        {problem && <Notice>{problem}</Notice>}
        <PasswordField
          name="current"
          label="Password now"
          autoComplete="current-password"
          error={errors.current}
        />
        <PasswordField
          name="next"
          label="New password"
          autoComplete="new-password"
          hint={PASSWORD_HINT}
          error={errors.next}
        />
        <SubmitButton busy={isBusy} className="mt-auto w-fit">
          Change password
        </SubmitButton>
      </NamedForm>
    </div>
  );
}
