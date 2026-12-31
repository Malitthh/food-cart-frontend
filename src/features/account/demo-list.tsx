'use client';

import { api } from '@/api/browser';
import { useAction } from '@/ui/use-action';
import type { DemoAccount } from './demo';
import { arrive } from './sign-forms';

/** One press signs in as somebody of the demo, so a visitor can see the shop from every side. */
export function DemoList({ accounts, next }: { accounts: DemoAccount[]; next: string | undefined }) {
  const { run, isBusy } = useAction();
  return (
    <section aria-labelledby="demo" className="mt-10 border-t border-line pt-6">
      <h2 id="demo" className="text-heading">
        Look around as somebody else
      </h2>
      <p className="mt-1 mb-3 text-ink-soft">This is the demo. These people are made up.</p>
      <ul className="-mx-3 grid">
        {accounts.map(({ name, does, email, password }) => (
          <li key={email}>
            <button
              type="button"
              disabled={isBusy}
              onClick={() =>
                run(async () => {
                  await api.signIn({ email, password });
                  await arrive(next);
                }, `You are ${name}`)
              }
              className="state min-h-11 w-full rounded-md px-3 py-2 text-left"
            >
              <span className="font-semibold text-primary underline">{name}</span> {does}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
