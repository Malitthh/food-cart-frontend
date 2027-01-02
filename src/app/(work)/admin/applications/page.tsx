import type { Metadata } from 'next';
import Link from 'next/link';
import { toQuery } from '@/api/client';
import { APPLICANTS, type Applicant, type ApplicationInside } from '@/api/platform-schemas';
import { getApi } from '@/api/server';
import { RIDE_NAMES } from '@/features/join/words';
import { PeopleSearch } from '@/features/staff/people-form';
import { searchedPerson } from '@/features/staff/people-search';
import { formatDate, formatWait } from '@/lib/dates';
import { ROLE_NAMES } from '@/lib/labels';
import { oneOf, pageParam, type RawParams } from '@/lib/params';
import { Empty } from '@/ui/empty';
import { FilterSelects } from '@/ui/filter-selects';
import { ListFilters, PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';
import { Tabs } from '@/ui/tabs';
import { ApplicationTag } from '@/ui/tag';

export const metadata: Metadata = { title: 'Applications' };

const PATH = '/admin/applications';
const VIEWS = ['sent', 'returned', 'draft', 'approved', 'expiring'] as const;
const VIEW_NAMES: Record<(typeof VIEWS)[number], string> = {
  sent: 'To read',
  returned: 'Sent back',
  draft: 'Not sent yet',
  approved: 'Approved',
  expiring: 'Running out',
};
const EMPTY: Record<(typeof VIEWS)[number], string> = {
  sent: 'Nobody waits for you.',
  returned: 'Nobody has to send us something.',
  draft: 'Everybody has sent what they started.',
  approved: 'The first ones come here after your yes.',
  expiring: 'All documents are valid for another month.',
};

/** A driver on foot has no business name, so the way they get around says more. */
const nameOf = ({ details, role }: ApplicationInside) =>
  role === 'driver' ? details?.ride && RIDE_NAMES[details.ride] : details?.name;

/** The day on which the first of the documents runs out. */
const firstEnd = ({ documents }: ApplicationInside) =>
  documents.flatMap(({ expires }) => expires ?? []).toSorted()[0];

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const view = oneOf(VIEWS, params.view) ?? 'sent';
  const role = oneOf<Applicant>(APPLICANTS, params.role);
  const q = await searchedPerson(params);
  const api = await getApi();
  const isExpiring = view === 'expiring';
  const [found, { tasks }] = await Promise.all([
    api.applications({
      q,
      role,
      ...(isExpiring ? { expiring: true } : { status: view }),
      page: pageParam(params.page),
      pageSize: 24,
    }),
    api.overview(),
  ]);
  const counts: Partial<Record<string, number>> = { sent: tasks.applications, expiring: tasks.expiring };
  const hrefOf = (change: Record<string, string | number | undefined>) =>
    PATH + toQuery({ view, role, found: q && 'yes', ...change });
  const now = new Date();

  return (
    <>
      <PageHead title="Applications">
        <PeopleSearch list={PATH} label="Name or email" value={q} keep={{ view, role }} />
      </PageHead>
      <ListFilters>
        <Tabs
          testId="application-tabs"
          label="State"
          entries={VIEWS.map((entry) => ({
            key: entry,
            label: VIEW_NAMES[entry],
            count: counts[entry],
            href: hrefOf({ view: entry }),
            isActive: view === entry,
          }))}
        />
        <FilterSelects
          action={PATH}
          keep={{ view }}
          filters={[
            {
              name: 'role',
              label: 'Who',
              value: role,
              options: [
                ['', 'Everybody'],
                ...APPLICANTS.map((entry): [string, string] => [entry, `${ROLE_NAMES[entry]}s`]),
              ],
            },
          ]}
        />
      </ListFilters>
      {found.data.length === 0 ? (
        <Empty icon="paper" title="Nothing in this list">
          {q || role ? 'Try another name or group.' : EMPTY[view]}
        </Empty>
      ) : (
        <table id="application-table" data-testid="application-table" className="stack-table [--facts:2]">
          <caption className="sr-only">{VIEW_NAMES[view]}</caption>
          <thead>
            <tr>
              <th scope="col">Who</th>
              <th scope="col">Wants to join as</th>
              <th scope="col">Place</th>
              <th scope="col">{isExpiring ? 'Valid until' : 'Waits for'}</th>
              <th scope="col" className="at-end">
                State
              </th>
            </tr>
          </thead>
          <tbody>
            {found.data.map((one) => {
              const end = firstEnd(one);
              return (
                <tr
                  data-testid="application-row"
                  data-id={one.id}
                  data-status={one.status}
                  className="application-row"
                  key={one.id}
                >
                  <th scope="row">
                    <Link data-testid="application-link" href={`${PATH}/${one.id}`} className="cover-link">
                      {one.person.name}
                      <span className="under">{one.person.email}</span>
                    </Link>
                  </th>
                  <td>
                    {ROLE_NAMES[one.role]}
                    <span className="under">{nameOf(one)}</span>
                  </td>
                  <td data-label="Place">{one.details?.town ?? '–'}</td>
                  <td data-label={isExpiring ? 'Valid until' : 'Waits for'} className="whitespace-nowrap">
                    {isExpiring && end && formatDate(end)}
                    {!isExpiring && (one.status === 'sent' && one.sentAt ? formatWait(one.sentAt, now) : '–')}
                  </td>
                  <td className="at-end">
                    <ApplicationTag status={one.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <Pager {...found} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
