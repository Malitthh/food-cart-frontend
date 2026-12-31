import { type APIRequestContext, expect } from '@playwright/test';
import { toQuery } from '@/api/client';
import { type Api, createApi } from '@/api/endpoints';

/** The same calls as the shop, with the same check of every answer. The session lives in the cookies of `request`. */
export function apiOf(request: APIRequestContext, origin: string): Api {
  return createApi(async (method, path, { query, body, headers } = {}) => {
    const address = `${origin}/api/v1${path}${toQuery(query)}`;
    const answer = await request.fetch(address, { method, data: body, headers: { origin, ...headers } });
    expect(answer.ok(), `${method} ${path} answered ${answer.status()}: ${await answer.text()}`).toBe(true);
    return answer.status() === 204 ? null : answer.json();
  });
}
