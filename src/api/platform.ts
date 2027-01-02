import { z } from 'zod';
import type { Query, Send } from './client';
import { one, pageOf } from './envelope';
import type { Applicant, Rated } from './platform-schemas';
import * as shape from './platform-schemas';

type Fields = Record<string, unknown>;
export type NewRating = { about: Rated; stars: number; text: string };

/** The calls about joining, jobs, notices and ratings. Part of the same `api` as all others. */
export function platformCalls(send: Send) {
  const read = async <T extends z.ZodType>(schema: T, path: string, query?: Query): Promise<z.infer<T>> =>
    schema.parse(await send('GET', path, { query }));
  /** Every change to an application answers with the whole of it, so the screen never guesses. */
  const change = async (...request: Parameters<Send>) => one(shape.application).parse(await send(...request));
  const papers = '/application/documents';

  return {
    application: () => read(one(shape.application), '/application'),
    saveApplication: (role: Applicant, body: Fields) => change('PUT', `/application/${role}`, { body }),
    setExpiry: (id: string, expires: string) => change('PATCH', `${papers}/${id}`, { body: { expires } }),
    removeDocument: (id: string) => change('DELETE', `${papers}/${id}`),
    sendApplication: () => change('POST', '/application/send'),
    takeBackApplication: () => change('POST', '/application/take-back'),

    applications: (query: Query) => read(pageOf(shape.applicationInside), '/admin/applications', query),
    applicationOf: (id: string) =>
      read(one(shape.applicationInside), `/admin/applications/${encodeURIComponent(id)}`),
    approveApplication: (id: string, version: number) =>
      send('POST', `/admin/applications/${id}/approve`, { body: { version } }),
    returnApplication: (id: string, body: { version: number; reason: string }) =>
      send('POST', `/admin/applications/${id}/return`, { body }),
    overview: () => read(one(shape.overview), '/admin/overview'),

    jobs: () => read(one(z.array(shape.job)), '/driver/jobs'),
    takeJob: (id: string) => send('POST', `/driver/jobs/${id}/take`),
    giveBackRun: (id: string) => send('POST', `/driver/runs/${id}/give-back`),
    drivers: () => read(one(z.array(shape.driver)), '/staff/drivers'),

    notices: () => read(one(shape.notices), '/notices'),
    readNotices: (ids: string[]) => send('POST', '/notices/read', { body: { ids } }),
    /** With `older` also all that is too old for the list. */
    clearNotices: (ids: string[], older = false) => send('POST', '/notices/clear', { body: { ids, older } }),

    orderRatings: (id: string) => read(one(shape.orderRatings), `/orders/${encodeURIComponent(id)}/ratings`),
    rateOrder: (id: string, body: NewRating) => send('POST', `/orders/${id}/ratings`, { body }),
    ratings: (query: Query) => read(pageOf(shape.rating), '/ratings', query),
    ratedPeople: () => read(one(z.array(shape.ratedPerson)), '/admin/ratings/people'),
    ratingSummary: (query: Query = {}) => read(one(shape.ratingSummary), '/ratings/summary', query),
  };
}
