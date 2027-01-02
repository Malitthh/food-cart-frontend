'use client';

import Link from 'next/link';
import { useState } from 'react';
import { api } from '@/api/browser';
import { greetAgain } from '@/features/layout/first-paint';
import { homeOf } from '@/features/layout/menu';
import { PASSWORD_HINT, type SIGN_UP_AS, signInForm, signUpForm } from '@/lib/forms';
import { LENGTHS } from '@/lib/limits';
import { Field, PasswordField } from '@/ui/field';
import { NamedForm } from '@/ui/named-form';
import { Notice } from '@/ui/notice';
import { SubmitButton } from '@/ui/submit-button';
import { useSubmit } from '@/ui/use-submit';

type Props = { next: string | undefined };

const withNext = (path: string, next: string | undefined) =>
  next ? `${path}?next=${encodeURIComponent(next)}` : path;

/**
 * Takes a person who has just signed in to the page they wanted, or to the start page of their role.
 * A full page load, because the router still remembers which pages were closed to the guest.
 */
export async function arrive(next: string | undefined) {
  const me = await api.me();
  greetAgain();
  // Until an admin has said yes, every other page would only send them back to their application.
  window.location.replace((me.approved ? next : undefined) ?? homeOf(me));
}

export function SignInForm({ next }: Props) {
  const { errors, problem, isBusy, form } = useSubmit(signInForm, async (values) => {
    await api.signIn(values);
    await arrive(next);
  });
  return (
    <NamedForm name="sign-in" {...form} className="grid gap-5">
      {problem && <Notice>{problem}</Notice>}
      <Field name="email" label="Email" type="email" autoComplete="username" error={errors.email} />
      <PasswordField
        name="password"
        label="Password"
        autoComplete="current-password"
        error={errors.password}
      />
      <SubmitButton busy={isBusy}>Sign in</SubmitButton>
      <p className="text-ink-soft">
        New here?{' '}
        <Link
          data-testid="to-sign-up"
          href={withNext('/sign-up', next)}
          className="font-semibold text-primary underline"
        >
          Create an account
        </Link>
      </p>
    </NamedForm>
  );
}

type As = (typeof SIGN_UP_AS)[number];
const CHOICES: Record<As, { title: string; text: string }> = {
  customer: { title: 'I shop for my home', text: 'Order food, plan menus, keep favourites.' },
  restaurant: { title: 'I buy for a restaurant', text: 'Larger numbers at a lower price.' },
  farmer: { title: 'I have a farm', text: 'Name your price. Stores near you sell your food.' },
  store: { title: 'I have a store', text: 'Sell fresh food from farms to the homes around you.' },
  driver: { title: 'I want to deliver', text: 'By van, by bicycle, or on foot to your neighbours.' },
};
const GROUPS: { title: string; ways: As[] }[] = [
  { title: 'I want to buy', ways: ['customer', 'restaurant'] },
  { title: 'I want to earn', ways: ['farmer', 'store', 'driver'] },
];
/** Only a home can start at once. */
const AFTER = 'Next we ask for a few details and documents. We read them, and then your account opens.';

export function SignUpForm({ next, as }: Props & { as: As }) {
  const [chosen, setChosen] = useState(as);
  const { errors, problem, isBusy, form } = useSubmit(signUpForm, async (values) => {
    await api.signUp(values);
    await arrive(next);
  });
  return (
    <NamedForm name="sign-up" {...form} className="grid gap-5">
      {problem && <Notice>{problem}</Notice>}
      <fieldset data-testid="sign-up-group" className="grid gap-2">
        <legend className="sr-only">What brings you here?</legend>
        {GROUPS.map(({ title, ways }) => (
          <div key={title} className="mb-3 grid gap-2">
            <p className="font-semibold">{title}</p>
            {ways.map((value) => (
              <label key={value} className="choice">
                <input
                  data-testid="sign-up-as"
                  type="radio"
                  name="as"
                  value={value}
                  checked={value === chosen}
                  onChange={() => setChosen(value)}
                />
                <span>
                  <span className="block font-semibold">{CHOICES[value].title}</span>
                  <span className="block text-[0.9375rem]">{CHOICES[value].text}</span>
                </span>
              </label>
            ))}
          </div>
        ))}
      </fieldset>
      {chosen !== 'customer' && <Notice kind="info">{AFTER}</Notice>}
      <Field
        name="name"
        label="Your name"
        autoComplete="name"
        maxLength={LENGTHS.name.max}
        error={errors.name}
      />
      <Field name="email" label="Email" type="email" autoComplete="username" error={errors.email} />
      <PasswordField
        name="password"
        label="Password"
        autoComplete="new-password"
        hint={PASSWORD_HINT}
        error={errors.password}
      />
      <SubmitButton busy={isBusy}>Create account</SubmitButton>
      <p className="text-ink-soft">
        Been here before?{' '}
        <Link
          data-testid="to-sign-in"
          href={withNext('/sign-in', next)}
          className="font-semibold text-primary underline"
        >
          Sign in
        </Link>
      </p>
    </NamedForm>
  );
}
