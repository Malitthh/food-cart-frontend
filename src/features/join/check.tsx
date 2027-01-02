import Link from 'next/link';
import type { Application } from '@/api/platform-schemas';
import { formatDate } from '@/lib/dates';
import { Icon } from '@/ui/icon';
import { DetailsList } from './details-list';
import { SendApplication } from './send';
import { DETAILS_TITLES, PAPER_NAMES } from './words';

const Edit = ({ step, label }: { step: 1 | 2; label: string }) => (
  <Link
    data-testid="join-change"
    data-id={step}
    href={`/join?step=${step}`}
    aria-label={label}
    className="font-semibold text-primary underline"
  >
    Change
  </Link>
);

/** The third step: everything once more, and what is still missing with the way to it. */
export function Check({ application }: { application: Application }) {
  const { role, details, wanted, documents, problems } = application;
  const isReady = details !== null && Object.keys(problems).length === 0;
  return (
    <div className="grid gap-8">
      <section data-testid="join-check-details">
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <h2 className="text-heading">{DETAILS_TITLES[role]}</h2>
          <Edit step={1} label="Change the details" />
        </div>
        {details && <DetailsList role={role} details={details} />}
      </section>
      <section data-testid="join-check-papers">
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <h2 className="text-heading">Your documents</h2>
          <Edit step={2} label="Change the documents" />
        </div>
        <ul data-testid="join-paper-list" className="grid gap-3">
          {wanted.map(({ kind, needed }) => {
            const own = documents.find((paper) => paper.kind === kind);
            const problem = problems[kind];
            if (!own && !needed) return null;
            return (
              <li data-testid="join-paper" data-id={kind} key={kind} className="flex items-start gap-2.5">
                <span className={problem ? 'text-error' : 'text-leaf'}>
                  <Icon name={problem ? 'warning' : 'check'} />
                </span>
                <span>
                  <span className="font-semibold">{PAPER_NAMES[kind]}</span>
                  <span className={problem ? 'block text-error' : 'block text-ink-soft'}>
                    {problem ?? (own?.expires ? `Valid until ${formatDate(own.expires)}` : 'Added')}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>
      <div className="grid gap-3">
        <SendApplication isReady={isReady} />
        {!isReady && <p className="text-ink-soft">You can send it as soon as nothing is missing.</p>}
      </div>
    </div>
  );
}
