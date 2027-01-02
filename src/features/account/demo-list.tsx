'use client';

import { api } from '@/api/browser';
import type { Role } from '@/api/schemas';
import { Icon, type IconName } from '@/ui/icon';
import { useAction } from '@/ui/use-action';
import type { DemoAccount } from './demo';
import { arrive } from './sign-forms';

const SIGNS: Record<Role, IconName> = {
  customer: 'basket',
  restaurant: 'kitchen',
  farmer: 'barn',
  store: 'warehouse',
  driver: 'van',
  admin: 'chart',
};

/** One press signs in as somebody of the demo, so a visitor can see the shop from every side. */
export function DemoList({ accounts, next }: { accounts: DemoAccount[]; next: string | undefined }) {
  const { run, isBusy } = useAction();
  return (
    <section data-testid="demo-section" aria-labelledby="demo" className="mt-10 border-t border-line pt-6">
      <h2 id="demo" className="text-heading">
        Look around as somebody else
      </h2>
      <p className="mt-1 mb-3 text-ink-soft">This is the demo. These people are made up.</p>
      <ul data-testid="demo-list" className="-mx-3 grid">
        {accounts.map(({ name, role, does, email, password }) => (
          <li data-testid="demo-account" key={email}>
            <button
              data-testid="demo-sign-in"
              data-id={role}
              type="button"
              disabled={isBusy}
              onClick={() =>
                run(async () => {
                  await api.signIn({ email, password });
                  await arrive(next);
                }, `You are ${name}`)
              }
              className="state flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-1.5 text-left"
            >
              <span
                data-role={role}
                className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-on-primary-soft"
              >
                <Icon name={SIGNS[role]} size={20} />
              </span>
              <span>
                <span className="font-semibold text-primary underline">{name}</span> {does}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
