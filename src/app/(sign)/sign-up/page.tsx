import type { Metadata } from 'next';
import { SignUpForm } from '@/features/account/sign-forms';
import { SIGN_UP_AS } from '@/lib/forms';
import { oneOf, type RawParams, safeNext } from '@/lib/params';

export const metadata: Metadata = { title: 'Create an account' };

export default async function SignUpPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const next = safeNext(params.next);
  const as = oneOf(SIGN_UP_AS, params.as) ?? 'customer';
  return (
    <>
      <h1 id="page-title" data-testid="page-title" className="mb-8 text-title">
        Create your account
      </h1>
      <SignUpForm next={next} as={as} />
    </>
  );
}
