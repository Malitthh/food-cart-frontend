'use client';

import { useRouter } from 'next/navigation';
import { useRef } from 'react';
import { api } from '@/api/browser';
import type { User } from '@/api/schemas';
import { AddressFields } from '@/features/checkout/address-fields';
import { addressForm, passwordForm, profileForm } from '@/lib/forms';
import { Button } from '@/ui/button';
import { Field } from '@/ui/field';
import { Notice } from '@/ui/notice';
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
    <form {...form} className="grid gap-5">
      {problem && <Notice>{problem}</Notice>}
      <Field name="name" label="Name" autoComplete="name" defaultValue={user.name} error={errors.name} />
      <Field
        name="phone"
        label="Mobile"
        type="tel"
        optional
        autoComplete="tel"
        defaultValue={user.phone}
        error={errors.phone}
      />
      <p className="text-ink-soft">You sign in with {user.email}. Only an admin can change that.</p>
      <Button type="submit" busy={isBusy} className="w-fit">
        Save profile
      </Button>
    </form>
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
    <form {...form} id="address" className="grid content-start gap-5 scroll-mt-40">
      {problem && <Notice>{problem}</Notice>}
      <AddressFields customer={user} errors={errors} />
      <Button type="submit" busy={isBusy} className="w-fit">
        Save address
      </Button>
    </form>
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
    <div ref={box}>
      <form {...form} className="grid gap-5">
        {problem && <Notice>{problem}</Notice>}
        <Field
          name="current"
          label="Password now"
          type="password"
          autoComplete="current-password"
          error={errors.current}
        />
        <Field
          name="next"
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          error={errors.next}
        />
        <Field
          name="again"
          label="New password again"
          type="password"
          autoComplete="new-password"
          error={errors.again}
        />
        <Button type="submit" busy={isBusy} className="w-fit">
          Change password
        </Button>
      </form>
    </div>
  );
}
