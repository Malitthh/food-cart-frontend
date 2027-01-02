import type { Metadata } from 'next';
import Link from 'next/link';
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
import { ListFilters, PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';
import { Tabs } from '@/ui/tabs';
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
      <PageHead title="Users and roles">
        <PeopleSearch list="/admin/users" label="Name or email" value={q} keep={{ role }} />
        <AddUser />
      </PageHead>
      <ListFilters>
        <Tabs
          testId="user-tabs"
          label="Role"
          entries={[
            { key: 'all', label: 'All', href: hrefOf({ role: undefined }), isActive: !role },
            ...ROLES.map((entry) => ({
              key: entry,
              label: ROLE_NAMES[entry],
              href: hrefOf({ role: entry }),
              isActive: role === entry,
            })),
          ]}
        />
      </ListFilters>
      {users.data.length === 0 ? (
        <Empty icon="users" title="Nobody found">
          Try another name or role.
        </Empty>
      ) : (
        <table id="user-table" data-testid="user-table" className="stack-table">
          <caption className="sr-only">Users</caption>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Role</th>
              <th scope="col">Since</th>
              <th scope="col" className="at-end">
                Account
              </th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {users.data.map((user) => (
              <tr data-testid="user-row" data-id={user.id} className="user-row" key={user.id}>
                <th scope="row">
                  {user.name}
                  <span className="under">{user.email}</span>
                  {user.partner && <span className="under">{user.partner.name}</span>}
                </th>
                <td data-label="Role">
                  {ROLE_NAMES[user.role]}
                  {!user.approved && (
                    <span className="under">
                      <Link
                        data-testid="user-application"
                        href={`/admin/applications/${user.id}`}
                        className="text-primary underline"
                      >
                        Application open
                      </Link>
                    </span>
                  )}
                </td>
                <td data-label="Since" className="whitespace-nowrap">
                  {formatDay(user.createdAt)}
                </td>
                <td className="at-end">
                  <Tag tone={user.active ? 'good' : 'quiet'} status={user.active ? 'on' : 'off'}>
                    {user.active ? 'On' : 'Switched off'}
                  </Tag>
                </td>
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
