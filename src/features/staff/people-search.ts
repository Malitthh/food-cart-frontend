import { cookies } from 'next/headers';
import { type RawParams, textParam } from '@/lib/params';

export const FOUND_COOKIE = 'shop.search';
/** The lists that staff search by the name or the email of a person. */
export const PEOPLE_LISTS = ['/admin/users', '/admin/applications', '/store/orders'] as const;
export type PeopleList = (typeof PEOPLE_LISTS)[number];

/** What was searched for. The address only says that there was a search, so a menu link still shows everybody. */
export async function searchedPerson(params: RawParams): Promise<string> {
  return params.found === 'yes' ? textParam((await cookies()).get(FOUND_COOKIE)?.value) : '';
}
