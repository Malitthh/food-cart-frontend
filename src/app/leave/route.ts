import { cookies } from 'next/headers';
import { PLACE_COOKIE } from '@/features/area/place';
import { FOUND_COOKIE, PEOPLE_LISTS } from '@/features/staff/people-search';

/** Page scripts cannot read these cookies, so only the server can remove them. */
export async function POST(): Promise<Response> {
  const jar = await cookies();
  jar.delete(PLACE_COOKIE);
  for (const path of PEOPLE_LISTS) jar.delete({ name: FOUND_COOKIE, path });
  return new Response(null, { status: 204 });
}
