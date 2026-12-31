import type { Metadata } from 'next';
import { SignUpForm } from '@/features/account/sign-forms';
import { type RawParams, safeNext } from '@/lib/params';

export const metadata: Metadata = { title: 'Create an account' };

export default async function SignUpPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const next = safeNext((await searchParams).next);
  return (
    <>
      <h1 className="mb-8 text-title">Create your account</h1>
      <SignUpForm next={next} />
    </>
  );
}
