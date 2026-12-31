import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { CalendarSection } from '@/features/calendar/calendar-section';
import { ListOrCalendar } from '@/features/calendar/list-or-calendar';
import { RunLink } from '@/features/runs/run-link';
import type { RawParams } from '@/lib/params';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'My calendar' };

export default async function DriveCalendarPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const api = await getApi();
  const [driving, planned] = await Promise.all([
    api.driverRuns({ status: 'driving', pageSize: 1 }),
    api.driverRuns({ status: 'planned', pageSize: 24 }),
  ]);
  // The back end sorts the newest first, but the next job is the earliest.
  const next = driving.data[0] ?? planned.data.at(-1);
  return (
    <>
      <PageHead title="My runs">
        <ListOrCalendar path="/drive" isCalendar />
      </PageHead>
      {next && (
        <section aria-labelledby="next-run" className="mb-8 max-w-2xl">
          <h2 id="next-run" className="mb-2 font-semibold text-ink-soft">
            {driving.data[0] ? 'You are on this run' : 'Your next run'}
          </h2>
          <RunLink run={next} now={new Date()} />
        </section>
      )}
      <CalendarSection path="/drive/calendar" usual="week" viewer="driver" params={await searchParams} />
    </>
  );
}
