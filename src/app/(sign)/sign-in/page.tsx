import type { Metadata } from 'next';
import { demoAccounts } from '@/features/account/demo';
import { DemoList } from '@/features/account/demo-list';
import { SignInForm } from '@/features/account/sign-forms';
import { oneOf, type RawParams, safeNext } from '@/lib/params';

export const metadata: Metadata = { title: 'Sign in' };

const REASONS = {
  favourite: 'Sign in to keep your favourites. We bring you back to the product.',
  menu: 'Sign in to save your menu. It waits for you, and we bring you back to it.',
  again: 'You are signed out, so nothing was ordered. Your basket is still here. Please sign in again.',
};

export default async function SignInPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const next = safeNext(params.next);
  const why = oneOf(['favourite', 'menu', 'again'], params.why);
  const accounts = demoAccounts();
  return (
    <>
      <h1 id="page-title" data-testid="page-title" className="text-title">
        Welcome back
      </h1>
      {why && <p className="mt-2 text-ink-soft">{REASONS[why]}</p>}
      <div className="mt-8">
        <SignInForm next={next} />
      </div>
      {accounts.length > 0 && <DemoList accounts={accounts} next={next} />}
    </>
  );
}
