'use client';

import { api } from '@/api/browser';
import type { Role, User } from '@/api/schemas';
import { FIRST_PASSWORD_HINT, PHONE_HINT, roleForm, userForm } from '@/lib/forms';
import { ROLE_NAMES } from '@/lib/labels';
import { LENGTHS } from '@/lib/limits';
import { AskButton } from '@/ui/ask-button';
import { Button } from '@/ui/button';
import { Confirm } from '@/ui/confirm';
import { Field, Select } from '@/ui/field';
import { useAction } from '@/ui/use-action';

/** Everybody else joins with an application, so their role came with their documents. */
const WITHOUT_PAPERS: Role[] = ['customer', 'admin'];

function RoleSelect({ value, error }: { value?: string; error?: string }) {
  return (
    <Select name="role" label="Role" defaultValue={value ?? 'customer'} error={error}>
      {WITHOUT_PAPERS.map((role) => (
        <option key={role} value={role}>
          {ROLE_NAMES[role]}
        </option>
      ))}
    </Select>
  );
}

export function AddUser() {
  return (
    <AskButton
      testId="add-user"
      look="filled"
      icon="add"
      button="Add a user"
      title="Add a user"
      schema={userForm}
      submit="Add"
      send={api.addUser}
      done={({ name }) => `${name} can sign in now`}
    >
      {(errors) => (
        <>
          <Field
            name="name"
            label="Name"
            autoComplete="off"
            maxLength={LENGTHS.name.max}
            error={errors.name}
          />
          <Field name="email" label="Email" type="email" autoComplete="off" error={errors.email} />
          <Field
            name="phone"
            label="Mobile"
            type="tel"
            hint={PHONE_HINT}
            optional
            autoComplete="off"
            error={errors.phone}
          />
          <RoleSelect error={errors.role} />
          <Field
            name="password"
            label="First password"
            type="password"
            autoComplete="new-password"
            hint={FIRST_PASSWORD_HINT}
            error={errors.password}
          />
        </>
      )}
    </AskButton>
  );
}

/** What goes with the account, and comes back with it. */
const OPENED: Partial<Record<Role, string>> = {
  farmer: 'Their farm, its photos and its products leave the shop.',
  store: 'Their store takes no new orders.',
  driver: 'They get no new jobs.',
};

export function UserButtons({ user }: { user: Pick<User, 'id' | 'name' | 'role' | 'active'> }) {
  const { id, name, role, active } = user;
  const { run, isBusy } = useAction();
  const change = () =>
    run(() => api.changeUser(id, { active: !active }), `${name} is switched ${active ? 'off' : 'on'}`);
  return (
    <>
      {WITHOUT_PAPERS.includes(role) && (
        <AskButton
          testId="change-role"
          small
          look="text"
          button="Role"
          label={`Change role of ${name}`}
          title={`Role of ${name}`}
          schema={roleForm}
          submit="Change role"
          send={(values) => api.changeUser(id, values)}
          done={(values) => `${name} is ${ROLE_NAMES[values.role].toLowerCase()} now`}
        >
          {(errors) => <RoleSelect value={role} error={errors.role} />}
        </AskButton>
      )}
      {active && OPENED[role] ? (
        <Confirm
          testId="switch-off-user"
          small
          button="Switch off"
          label={`Switch off ${name}`}
          title={`Switch off ${name}?`}
          yes="Switch off"
          isBusy={isBusy}
          onYes={change}
        >
          They cannot sign in any more. {OPENED[role]} We delete nothing: when you switch the account on
          again, everything comes back.
        </Confirm>
      ) : (
        <Button
          data-testid="switch-user"
          look="line"
          small
          busy={isBusy}
          aria-label={`${active ? 'Switch off' : 'Switch on'} ${name}`}
          onClick={change}
        >
          {active ? 'Switch off' : 'Switch on'}
        </Button>
      )}
    </>
  );
}
