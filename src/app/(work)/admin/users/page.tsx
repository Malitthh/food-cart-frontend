import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import { ROLES } from '@/api/schemas';
import { getApi, requireRole } from '@/api/server';
import { AddUser, UserButtons } from '@/features/admin/user-buttons';
import { PeopleSearch } from '@/features/staff/people-form';
import { searchedPerson } from '@/features/staff/people-search';
import { formatDay } from '@/lib/dates';
import { ROLE_NAMES } from '@/lib/labels';
import { oneOf, pageParam, type RawParams } from '@/lib/params';
import { Empty } from '@/ui/empty';
import { FilterLinks } from '@/ui/filter-links';
import { Pager } from '@/ui/pager';
import { Tag } from '@/ui/tag';

export const metadata: Metadata = { title: 'Users and roles' };

export default async function UsersPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const visitor = await requireRole(['admin']);
  const params = await searchParams;
  const q = await searchedPerson(params);
  const role = oneOf(ROLES, params.role);
  const users = await (await getApi()).users({ q, role, page: pageParam(params.page), pageSize: 24 });
  const hrefOf = (change: Record<string, string | number | undefined>) =>
    `/admin/users${toQuery({ role, found: q && 'yes', ...change })}`;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-title">Users and roles</h1>
        <AddUser />
      </div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-4">
        <FilterLinks
          label="Role"
          entries={[
            { label: 'All', href: hrefOf({ role: undefined }), isActive: !role },
            ...ROLES.map((entry) => ({
              label: ROLE_NAMES[entry],
              href: hrefOf({ role: entry }),
              isActive: role === entry,
            })),
          ]}
        />
        <PeopleSearch list="/admin/users" label="Name or email" value={q} keep={{ role }} />
      </div>
      {users.data.length === 0 ? (
        <Empty icon="users" title="Nobody found">
          Try another name or role.
        </Empty>
      ) : (
        <table className="stack-table">
          <caption className="sr-only">Users</caption>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Role</th>
              <th scope="col">Account</th>
              <th scope="col">Since</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {users.data.map((user) => (
              <tr key={user.id}>
                <th scope="row">
                  {user.name}
                  <span className="block text-[0.875rem] font-normal break-all text-ink-soft">
                    {user.email}
                  </span>
                  {user.partner && (
                    <span className="block text-[0.875rem] font-normal">{user.partner.name}</span>
                  )}
                </th>
                <td data-label="Role">{ROLE_NAMES[user.role]}</td>
                <td data-label="Account">
                  <Tag tone={user.active ? 'good' : 'quiet'}>{user.active ? 'On' : 'Switched off'}</Tag>
                </td>
                <td data-label="Since">{formatDay(user.createdAt)}</td>
                <td>
                  <div className="row-actions">
                    {user.id === visitor.id ? (
                      <span className="text-ink-soft">This is you</span>
                    ) : (
                      <UserButtons user={user} />
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Pager {...users} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
