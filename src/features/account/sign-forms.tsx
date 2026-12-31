'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/api/browser';
import { homeOf } from '@/features/layout/menu';
import { SIGN_UP_AS, signInForm, signUpForm } from '@/lib/forms';
import { Button } from '@/ui/button';
import { Field } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { useSubmit } from '@/ui/use-submit';

type Props = { next: string | undefined };

const withNext = (path: string, next: string | undefined) =>
  next ? `${path}?next=${encodeURIComponent(next)}` : path;

function useArrival(next: string | undefined) {
  const router = useRouter();
  return async () => {
    const { role } = await api.me();
    router.replace(next ?? homeOf(role));
    // The header was drawn for a guest. This draws it again for the person who just came in.
    router.refresh();
  };
}

export function SignInForm({ next }: Props) {
  const arrive = useArrival(next);
  const { errors, problem, isBusy, form } = useSubmit(signInForm, async (values) => {
    await api.signIn(values);
    await arrive();
  });
  return (
    <form {...form} className="grid gap-5">
      {problem && <Notice>{problem}</Notice>}
      <Field name="email" label="Email" type="email" autoComplete="username" error={errors.email} />
      <Field
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password}
      />
      <Button type="submit" busy={isBusy}>
        Sign in
      </Button>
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
  const arrive = useArrival(next);
  const { errors, problem, isBusy, form } = useSubmit(signUpForm, async (values) => {
    await api.signUp(values);
    await arrive();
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
      <Field name="name" label="Your name" autoComplete="name" error={errors.name} />
      <Field name="email" label="Email" type="email" autoComplete="username" error={errors.email} />
      <Field
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters."
        error={errors.password}
      />
      <Button type="submit" busy={isBusy}>
        Create account
      </Button>
      <p className="text-ink-soft">
        Been here before?{' '}
        <Link href={withNext('/sign-in', next)} className="font-semibold text-primary underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
