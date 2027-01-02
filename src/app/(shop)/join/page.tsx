import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import type { Application } from '@/api/platform-schemas';
import { APPLICANTS } from '@/api/platform-schemas';
import { getApi, requireAccount } from '@/api/server';
import { Check } from '@/features/join/check';
import { DetailsForm } from '@/features/join/details-form';
import { Papers } from '@/features/join/papers';
import { Waiting } from '@/features/join/status';
import { type Step, Steps } from '@/features/join/steps';
import { AFTER_YES, DETAILS_TITLES } from '@/features/join/words';
import { AREAS } from '@/features/layout/menu';
import { plainDay } from '@/lib/dates';
import { type RawParams, textParam } from '@/lib/params';
import { ButtonLink } from '@/ui/button';
import { Notice } from '@/ui/notice';

export const metadata: Metadata = { title: 'My application' };

const TITLES: Record<Step, string> = {
  1: '',
  2: 'Your documents',
  3: 'Check and send',
};

/** Which steps are finished. Without details nobody can know which documents we need. */
function progress({ details, problems }: Application) {
  const done: Step[] = [];
  if (details) done.push(1);
  if (details && Object.keys(problems).length === 0) done.push(2);
  return { done, upTo: (details ? 3 : 1) as Step, next: ([1, 2, 3][done.length] ?? 3) as Step };
}

export default async function JoinPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const visitor = await requireAccount();
  if (!APPLICANTS.some((role) => role === visitor.role)) redirect(AREAS[visitor.role]?.home ?? '/');
  const application = await (await getApi()).application();
  const today = plainDay(new Date());
  const { role, status, details, message } = application;

  if (visitor.approved)
    return (
      <div className="wrap [--measure:46rem] pt-10">
        <h1 id="page-title" data-testid="page-title" className="text-title">
          My documents
        </h1>
        <p className="mt-2 mb-6 text-ink-soft">
          When one runs out, send the new one here. Your account stays open while we read it.
        </p>
        <ButtonLink data-testid="join-continue" href={AFTER_YES[role].href} look="soft" className="mb-8">
          {AFTER_YES[role].link}
        </ButtonLink>
        {message && <Notice className="mb-6">{message}</Notice>}
        <Papers first={application} today={today} isOpen />
      </div>
    );

  if (status === 'sent')
    return (
      <div className="wrap [--measure:46rem] pt-10">
        <h1 id="page-title" data-testid="page-title" className="mb-6 text-title">
          Thank you, {visitor.name.split(' ')[0]}
        </h1>
        <Waiting application={application} />
      </div>
    );

  const { done, upTo, next } = progress(application);
  const asked = Number(textParam((await searchParams).step));
  const step = ([1, 2, 3] as const).find((one) => one === asked && one <= upTo);
  // The step stands in the address, so the page does not run ahead when the last date is in.
  if (!step) redirect(`/join?step=${next}`);
  return (
    <div className="wrap [--measure:46rem] pt-10">
      <Steps now={step} upTo={upTo} done={done} />
      <h1 id="page-title" data-testid="page-title" className="mb-6 text-title">
        {TITLES[step] || DETAILS_TITLES[role]}
      </h1>
      {status === 'returned' && message && (
        <Notice className="mb-6">
          <p className="font-semibold">We read your application and need something from you:</p>
          <p>{message}</p>
        </Notice>
      )}
      {step === 1 && <DetailsForm role={role} details={details} />}
      {step === 2 && <Papers first={application} today={today} />}
      {step === 3 && <Check application={application} />}
    </div>
  );
}
