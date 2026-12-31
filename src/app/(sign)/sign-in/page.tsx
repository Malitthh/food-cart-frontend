import type { Metadata } from 'next';
import { SignInForm } from '@/features/account/sign-forms';
import { type RawParams, safeNext } from '@/lib/params';

export const metadata: Metadata = { title: 'Sign in' };

export default async function SignInPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const next = safeNext((await searchParams).next);
  return (
    <>
      <h1 className="mb-8 text-title">Welcome back</h1>
      <SignInForm next={next} />
    </>
  );
}
