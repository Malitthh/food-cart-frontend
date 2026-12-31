'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { z } from 'zod';
import { api } from '@/api/browser';
import { ROLES, type User } from '@/api/schemas';
import { userForm } from '@/lib/forms';
import { ROLE_NAMES } from '@/lib/labels';
import { Ask } from '@/ui/ask';
import { Button } from '@/ui/button';
import { Field, Select } from '@/ui/field';
import { useToast } from '@/ui/toast';
import { useAction } from '@/ui/use-action';

const roleForm = z.object({ role: z.enum(ROLES, 'Choose a role') });

function RoleSelect({ value, error }: { value?: string; error?: string }) {
  return (
    <Select name="role" label="Role" defaultValue={value ?? 'customer'} error={error}>
      {ROLES.map((role) => (
        <option key={role} value={role}>
          {ROLE_NAMES[role]}
        </option>
      ))}
    </Select>
  );
}

export function AddUser() {
  const [isOpen, setOpen] = useState(false);
  const router = useRouter();
  const toast = useToast();
  return (
    <>
      <Button icon="add" onClick={() => setOpen(true)}>
        Add a user
      </Button>
      <Ask
        open={isOpen}
        onClose={() => setOpen(false)}
        title="Add a user"
        schema={userForm}
        submit="Add"
        send={async (values) => {
          await api.addUser(values);
          toast(`${values.name} can sign in now`);
          router.refresh();
        }}
      >
        {(errors) => (
          <>
            <Field name="name" label="Name" autoComplete="off" error={errors.name} />
            <Field name="email" label="Email" type="email" autoComplete="off" error={errors.email} />
            <Field name="phone" label="Mobile" type="tel" optional autoComplete="off" error={errors.phone} />
            <RoleSelect error={errors.role} />
            <Field
              name="password"
              label="First password"
              type="password"
              autoComplete="new-password"
              hint="At least 8 characters. They can change it."
              error={errors.password}
            />
          </>
        )}
      </Ask>
    </>
  );
}

export function UserButtons({ user }: { user: Pick<User, 'id' | 'name' | 'role' | 'active'> }) {
  const { id, name, role, active } = user;
  const { run, isBusy } = useAction();
  const [isOpen, setOpen] = useState(false);
  const router = useRouter();
  const toast = useToast();
  return (
    <>
      <Button look="line" small aria-label={`Change role of ${name}`} onClick={() => setOpen(true)}>
        Role
      </Button>
      <Button
        look="line"
        small
        busy={isBusy}
        aria-label={`${active ? 'Switch off' : 'Switch on'} ${name}`}
        onClick={() =>
          run(() => api.changeUser(id, { active: !active }), `${name} is switched ${active ? 'off' : 'on'}`)
        }
      >
        {active ? 'Switch off' : 'Switch on'}
      </Button>
      <Ask
        open={isOpen}
        onClose={() => setOpen(false)}
        title={`Role of ${name}`}
        schema={roleForm}
        submit="Change role"
        send={async (values) => {
          await api.changeUser(id, values);
          toast(`${name} is ${ROLE_NAMES[values.role].toLowerCase()} now`);
          router.refresh();
        }}
      >
        {(errors) => <RoleSelect value={role} error={errors.role} />}
      </Ask>
    </>
  );
}
