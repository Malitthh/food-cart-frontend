import type { Role } from '@/api/schemas';
import { getApi } from '@/api/server';
import { plainDay } from '@/lib/dates';
import type { RawParams } from '@/lib/params';
import { type Place, rangeOf, readShown } from './address';
import { Calendar } from './calendar';

type Props = Omit<Place, 'today'> & { params: RawParams; viewer: Role };

/** What has a date, for the role that looks. The back end decides what each of them gets. */
export async function CalendarSection({ params, viewer, ...rest }: Props) {
  const place = { ...rest, today: plainDay(new Date()) };
  const shown = readShown(params, place);
  const { entries } = await (await getApi()).calendar({ ...rangeOf(shown), ...place.keep });
  return <Calendar place={place} shown={shown} entries={entries} viewer={viewer} />;
}
