import type { Metadata } from 'next';
import { ROLES } from '@/api/schemas';
import { getApi, requireRole } from '@/api/server';
import { AddressForm, PasswordForm, ProfileForm } from '@/features/account/account-forms';
import { CloseAccount } from '@/features/account/close-account';
import { PlusCard } from '@/features/account/plus-card';
import { canBuy } from '@/features/layout/menu';

export const metadata: Metadata = { title: 'Profile and password' };

export default async function AccountPage() {
  const user = await requireRole(ROLES);
  const { name, phone, email, role, address, plus } = user;
  const prices = role === 'customer' ? await (await getApi()).prices() : null;
  return (
    <div data-role={role} className="wrap max-w-5xl pt-10">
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
        {canBuy(role) && <AddressForm user={{ name, phone, address }} />}
        {prices && <PlusCard plus={plus} prices={prices} />}
      </div>
      {canBuy(role) && (
        <div className="mt-14">
          <CloseAccount />
        </div>
      )}
    </div>
  );
}
