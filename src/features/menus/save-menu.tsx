'use client';

import Link from 'next/link';
import { useState } from 'react';
import { api } from '@/api/browser';
import { ApiError, toQuery } from '@/api/client';
import { MY_MENUS } from '@/features/layout/menu';
import { savedMenuForm } from '@/lib/forms';
import { LENGTHS } from '@/lib/limits';
import { Ask } from '@/ui/ask';
import { Button, ButtonLink } from '@/ui/button';
import { Field } from '@/ui/field';
import { Icon } from '@/ui/icon';
import { useToast } from '@/ui/toast';
import { changeMenu, contentOf, type Menu } from './store';

/** Whether this visitor can keep a menu. A guest signs in first, and somebody at work has none. */
export type Keeping = 'yes' | 'sign-in' | 'no';

/** A menu that was deleted meanwhile, maybe on the phone, is saved as a new one. */
async function send({ saved, recipeIds, people, portion }: Menu, name: string) {
  const body = { name, recipeIds, people, portion };
  if (!saved) return api.saveMenu(body);
  return api.editMenu(saved.id, body).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) return api.saveMenu(body);
    throw error;
  });
}

/** Gives the menu a name, and keeps it in the account. */
export function SaveMenu({ menu, keeping }: { menu: Menu; keeping: Keeping }) {
  const [isOpen, setOpen] = useState(false);
  const toast = useToast();
  const { saved } = menu;

  if (keeping === 'no') return null;
  if (keeping === 'sign-in') {
    return (
      <ButtonLink
        data-testid="save-menu-sign-in"
        href={`/sign-in${toQuery({ next: '/menus', why: 'menu' })}`}
        look="text"
      >
        Sign in to save this menu
      </ButtonLink>
    );
  }
  if (saved && saved.content === contentOf(menu)) {
    return (
      <p className="flex flex-wrap items-center justify-center gap-x-2 text-[0.9375rem]">
        <span className="text-leaf">
          <Icon name="check" size={20} />
        </span>
        Saved as “{saved.name}”.
        <Link data-testid="to-my-menus" href={MY_MENUS.href} className="font-semibold underline">
          {MY_MENUS.label}
        </Link>
      </p>
    );
  }
  return (
    <>
      <Button data-testid="save-menu-button" look="text" onClick={() => setOpen(true)}>
        {saved ? `Save the changes to “${saved.name}”` : 'Save this menu'}
      </Button>
      <Ask
        testId="save-menu"
        open={isOpen}
        onClose={() => setOpen(false)}
        title={saved ? 'Save the changes' : 'Save this menu'}
        schema={savedMenuForm}
        submit="Save"
        send={async ({ name }) => {
          const { id } = await send(menu, name);
          changeMenu({ saved: { id, name, content: contentOf(menu) } });
          toast(`${name} is in your menus`);
        }}
      >
        {(errors) => (
          <Field
            name="name"
            label="Name of the menu"
            hint="Such as “Sunday lunch” or “Week 1”."
            defaultValue={saved?.name}
            maxLength={LENGTHS.menu.max}
            autoComplete="off"
            error={errors.name}
          />
        )}
      </Ask>
    </>
  );
}
