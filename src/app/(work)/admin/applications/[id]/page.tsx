import type { Metadata } from 'next';
import { getApi, orNotFound } from '@/api/server';
import { Decide } from '@/features/admin/decide';
import { DetailsList } from '@/features/join/details-list';
import { PaperPicture } from '@/features/join/paper-picture';
import { DETAILS_TITLES, PAPER_NAMES } from '@/features/join/words';
import { PlacesMap } from '@/features/map/places-map';
import { formatDate, formatDay, formatMoment } from '@/lib/dates';
import { ROLE_NAMES } from '@/lib/labels';
import { Notice } from '@/ui/notice';
import { PageHead } from '@/ui/page-head';
import { ApplicationTag, Tag } from '@/ui/tag';

export const metadata: Metadata = { title: 'Application' };

/** Everything that somebody sent, on one page: their details, every document in full, and the two answers. */
export default async function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const one = await orNotFound((await getApi()).applicationOf((await params).id));
  const { id, role, status, person, details, wanted, documents, problems, message, sentAt } = one;
  const place = details?.lat && details.lng ? { lat: details.lat, lng: details.lng } : null;
  return (
    <>
      <PageHead title={person.name} back={{ href: '/admin/applications', label: 'Applications' }}>
        <ApplicationTag status={status} />
      </PageHead>
      <p className="mb-6 text-ink-soft">
        {ROLE_NAMES[role]}, {person.email}
        {sentAt && `, sent on ${formatMoment(sentAt)}`}
      </p>
      {person.approved && status === 'sent' && (
        <Notice kind="info" className="mb-6">
          This account is open already. They sent a newer document, and their work goes on meanwhile.
        </Notice>
      )}
      {status === 'returned' && message && (
        <Notice kind="info" className="mb-6">
          You asked for this: {message}
        </Notice>
      )}
      <div className="grid gap-x-12 gap-y-8 xl:grid-cols-[1fr_1.4fr]">
        <div className="grid content-start gap-6">
          <section data-testid="details-section" aria-labelledby="details">
            <h2 id="details" className="mb-3 text-heading">
              {DETAILS_TITLES[role].replace(/^Your/, 'The').replace('About you', 'The person')}
            </h2>
            {details ? (
              <DetailsList role={role} details={details} />
            ) : (
              <p className="text-ink-soft">They have not filled in their details yet.</p>
            )}
          </section>
          {place && details?.town && (
            <PlacesMap
              className="h-64"
              label={`${person.name} on the map`}
              places={[{ id, name: details.name ?? details.town, ...place, kind: 'warehouse' }]}
            />
          )}
          {status === 'sent' && (
            <Decide
              id={id}
              version={one.version}
              name={person.name}
              isComplete={Object.keys(problems).length === 0}
            />
          )}
          {one.decidedAt && one.decidedBy && (
            <p className="text-ink-soft">
              Last answer by {one.decidedBy.name} on {formatDay(one.decidedAt)}.
            </p>
          )}
        </div>
        <section data-testid="papers-section" aria-labelledby="papers">
          <h2 id="papers" className="mb-3 text-heading">
            Documents
          </h2>
          <ul data-testid="paper-list" className="grid gap-5 md:grid-cols-2">
            {wanted.map(({ kind, needed }) => {
              const own = documents.find((paper) => paper.kind === kind);
              const problem = problems[kind];
              const src = own && `/api/v1/admin/documents/${own.id}`;
              return (
                <li data-testid="paper" data-id={kind} key={kind} className="paper paper-card content-start">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-semibold">{PAPER_NAMES[kind]}</h3>
                    {problem && (
                      <Tag tone="bad" status={own ? 'not-valid' : 'missing'}>
                        {own ? 'Not valid' : 'Missing'}
                      </Tag>
                    )}
                    {!own && !needed && (
                      <Tag tone="quiet" status="not-sent">
                        Not sent
                      </Tag>
                    )}
                  </div>
                  {src && (
                    <a
                      data-testid="paper-open"
                      href={src}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${PAPER_NAMES[kind]} large`}
                    >
                      <PaperPicture src={src} alt={PAPER_NAMES[kind]} className="paper-picture" />
                    </a>
                  )}
                  {own?.expires && <p>Valid until {formatDate(own.expires)}</p>}
                  {!own && !needed && (
                    <p className="text-ink-soft">
                      Only some fruit and leaves need this. Ask if you are not sure.
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}
