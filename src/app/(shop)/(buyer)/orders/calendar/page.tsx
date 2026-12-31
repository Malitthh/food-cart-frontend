import type { Metadata } from 'next';
import { CalendarSection } from '@/features/calendar/calendar-section';
import { ListOrCalendar } from '@/features/calendar/list-or-calendar';
import type { RawParams } from '@/lib/params';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'My orders' };

export default async function OrderCalendarPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  return (
    <div className="wrap pt-8">
      <PageHead title="My orders">
        <ListOrCalendar path="/orders" isCalendar />
      </PageHead>
      <CalendarSection path="/orders/calendar" usual="month" viewer="customer" params={await searchParams} />
    </div>
  );
}
