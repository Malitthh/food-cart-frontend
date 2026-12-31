import type { Metadata } from 'next';
import { ROLES } from '@/api/schemas';
import { requireRole } from '@/api/server';
import { PasswordForm, ProfileForm } from '@/features/account/account-forms';

export const metadata: Metadata = { title: 'Profile and password' };

export default async function AccountPage() {
  const { name, phone, email } = await requireRole(ROLES, '/account');
  return (
    <div className="wrap max-w-5xl pt-10">
      <h1 className="mb-8 text-title">Profile and password</h1>
      <div className="grid gap-x-16 gap-y-12 md:grid-cols-2">
        <section aria-labelledby="profile">
          <h2 id="profile" className="mb-5 text-heading">
            Profile
          </h2>
          <ProfileForm user={{ name, phone, email }} />
        </section>
        <section aria-labelledby="password">
          <h2 id="password" className="mb-5 text-heading">
            Password
          </h2>
          <PasswordForm />
        </section>
      </div>
    </div>
  );
}
