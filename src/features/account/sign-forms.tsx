'use client';

import Link from 'next/link';
import { api } from '@/api/browser';
import { greetAgain } from '@/features/layout/first-paint';
import { homeOf } from '@/features/layout/menu';
import { PASSWORD_HINT, SIGN_UP_AS, signInForm, signUpForm } from '@/lib/forms';
import { LENGTHS } from '@/lib/limits';
import { Field, PasswordField } from '@/ui/field';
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
  const { role } = await api.me();
  greetAgain();
  window.location.replace(next ?? homeOf(role));
}

export function SignInForm({ next }: Props) {
  const { errors, problem, isBusy, form } = useSubmit(signInForm, async (values) => {
    await api.signIn(values);
    await arrive(next);
  });
  return (
    <form {...form} className="grid gap-5">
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
        <Link href={withNext('/sign-up', next)} className="font-semibold text-primary underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

type As = (typeof SIGN_UP_AS)[number];
const CHOICES: Record<As, { title: string; text: string }> = {
  customer: { title: 'I shop for my home', text: 'Order food, plan menus, keep favourites.' },
  restaurant: { title: 'I buy for a restaurant', text: 'Larger numbers at a lower price.' },
  farmer: { title: 'I sell from my farm', text: 'Name your price. We sell and deliver.' },
};

export function SignUpForm({ next, as }: Props & { as: As }) {
  const { errors, problem, isBusy, form } = useSubmit(signUpForm, async (values) => {
    await api.signUp(values);
    await arrive(next);
  });
  return (
    <form {...form} className="grid gap-5">
      {problem && <Notice>{problem}</Notice>}
      <fieldset className="grid gap-2">
        <legend className="mb-2 font-semibold">What brings you here?</legend>
        {SIGN_UP_AS.map((value) => (
          <label key={value} className="choice">
            <input type="radio" name="as" value={value} defaultChecked={value === as} />
            <span>
              <span className="block font-semibold">{CHOICES[value].title}</span>
              <span className="block text-[0.9375rem]">{CHOICES[value].text}</span>
            </span>
          </label>
        ))}
      </fieldset>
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
        <Link href={withNext('/sign-in', next)} className="font-semibold text-primary underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
