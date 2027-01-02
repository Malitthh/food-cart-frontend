'use client';

import { useState } from 'react';
import { api } from '@/api/browser';
import { closeForm } from '@/lib/forms';
import { Ask } from '@/ui/ask';
import { Button } from '@/ui/button';
import { PasswordField } from '@/ui/field';
import { leave } from './leave';

/** Says what goes and what stays before it asks, because nobody can bring it back. */
export function CloseAccount() {
  const [isOpen, setOpen] = useState(false);
  return (
    <section data-testid="close-section" aria-labelledby="close">
      <h2 id="close" className="text-heading">
        Close my account
      </h2>
      <p className="mt-2">
        We delete your name, email, phone number, address, favourites, saved menus and password. You cannot
        sign in any more, and nobody can bring the account back.
      </p>
      <p className="mt-2">
        What you bought stays in our books, with the day, the suburb and the amount, but without your name.
        Your reviews stay too, from “A customer”.
      </p>
      <Button data-testid="close-account-button" look="line" className="mt-5" onClick={() => setOpen(true)}>
        Close my account
      </Button>
      <Ask
        testId="close-account"
        open={isOpen}
        onClose={() => setOpen(false)}
        title="Close your account for ever?"
        schema={closeForm}
        submit="Yes, close my account"
        isDanger
        send={async (values) => {
          await api.closeAccount(values);
          await leave();
        }}
      >
        {(errors) => (
          <>
            <p>We delete who you are and where you live. This cannot be undone.</p>
            <PasswordField
              name="password"
              label="Your password"
              autoComplete="current-password"
              error={errors.password}
            />
          </>
        )}
      </Ask>
    </section>
  );
}
