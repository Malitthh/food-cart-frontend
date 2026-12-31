import type { Metadata } from 'next';
import { CalendarSection } from '@/features/calendar/calendar-section';
import { BringButton } from '@/features/farm/bring-button';
import { plainDay } from '@/lib/dates';
import type { RawParams } from '@/lib/params';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'Calendar' };

export default async function FarmCalendarPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  return (
    <>
      <PageHead title="Calendar">
        <BringButton today={plainDay(new Date())} />
      </PageHead>
      <p className="mb-5 max-w-prose text-ink-soft">
        What you bring to a warehouse, and what Buttercup paid you.
      </p>
      <CalendarSection path="/farm/calendar" usual="month" viewer="farmer" params={await searchParams} />
    </>
  );
}
