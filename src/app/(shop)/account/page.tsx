import type { Metadata } from 'next';
import type { Role } from '@/api/schemas';
import { getApi, requireAccount } from '@/api/server';
import { AddressForm, PasswordForm, ProfileForm } from '@/features/account/account-forms';
import { CloseAccount } from '@/features/account/close-account';
import { PlusCard } from '@/features/account/plus-card';
import { EasyCard } from '@/features/easy/card';
import { isEasy } from '@/features/easy/server';
import { canBeEasy } from '@/features/easy/view';
import { canBuy } from '@/features/layout/menu';

export const metadata: Metadata = { title: 'Profile and password' };

/** Work accounts are closed by an admin, because money or stock may still be open. */
const BUYERS: Role[] = ['customer', 'restaurant'];

export default async function AccountPage() {
  const user = await requireAccount();
  const { name, phone, email, role, address, plus } = user;
  const prices = role === 'customer' ? await (await getApi()).prices() : null;
  return (
    <div data-role={role} className="wrap pt-10">
      <h1 id="page-title" data-testid="page-title" className="mb-8 text-title">
        Profile and password
      </h1>
      <div className="grid gap-x-16 gap-y-12 md:grid-cols-2">
        <section data-testid="profile-section" aria-labelledby="profile" className="flex flex-col">
          <h2 id="profile" className="mb-5 text-heading">
            Profile
          </h2>
          <ProfileForm user={{ name, phone, email }} />
        </section>
        <section data-testid="password-section" aria-labelledby="password" className="flex flex-col">
          <h2 id="password" className="mb-5 text-heading">
            Password
          </h2>
          <PasswordForm />
        </section>
        {canBuy(user) && <AddressForm user={{ name, phone, address }} />}
        {canBeEasy(user) && <EasyCard isOn={await isEasy()} />}
        {prices && <PlusCard plus={plus} prices={prices} />}
        {BUYERS.includes(role) && <CloseAccount />}
      </div>
    </div>
  );
}
