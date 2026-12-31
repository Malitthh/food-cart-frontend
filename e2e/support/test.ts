import { randomInt, randomUUID } from 'node:crypto';
import { test as base, type Page } from '@playwright/test';
import type { Api } from '@/api/endpoints';
import type { Role } from '@/api/schemas';
import { MAP_HOST } from '@/lib/content-policy';
import { apiOf } from './api';

export { expect } from '@playwright/test';

/** Everybody in the demo has this password. It is in the README of the back end, and works nowhere else. */
export const PASSWORD = 'Practice-123';
export const emailOf = (who: string) => `${who}@foodcart.example`;

export type Actor = { page: Page; api: Api };
export type Home = { city: string; postalCode: string };
export const NEW_FARM: Home = { city: 'New Farm', postalCode: '4005' };

type Fixtures = {
  /** Somebody from the demo in their own browser window, signed in. */
  open: (who: Role | 'guest') => Promise<Actor>;
  /** Somebody who has just joined, so no other test touches their orders. */
  join: (as: 'customer' | 'restaurant' | 'farmer', home?: Home) => Promise<Actor>;
};

// What the browser itself says when an answer is an error. The tests look at the page instead.
const EXPECTED = /Failed to load resource/;

export const test = base.extend<Fixtures & { window: () => Promise<Actor> }>({
  window: async ({ browser, baseURL }, use) => {
    const windows: { close: () => Promise<void> }[] = [];
    const complaints: string[] = [];
    await use(async () => {
      // The back end counts requests for each address, and one computer runs all tests at once.
      const address = `10.${randomInt(256)}.${randomInt(256)}.${randomInt(256)}`;
      const context = await browser.newContext({ extraHTTPHeaders: { 'x-forwarded-for': address } });
      // The map comes from another website. The tests must not depend on it, and must not send it anything.
      await context.route(`${MAP_HOST}/**`, (route) => route.abort());
      windows.push(context);
      const page = await context.newPage();
      page.on('pageerror', (error) => complaints.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error' && !EXPECTED.test(message.text())) complaints.push(message.text());
      });
      return { page, api: apiOf(context.request, baseURL ?? '') };
    });
    for (const opened of windows) await opened.close();
    test.expect(complaints, 'errors in the console of the browser').toEqual([]);
  },

  open: async ({ window }, use) => {
    await use(async (who) => {
      const actor = await window();
      if (who !== 'guest') await actor.api.signIn({ email: emailOf(who), password: PASSWORD });
      return actor;
    });
  },

  join: async ({ window }, use) => {
    await use(async (as, home) => {
      const actor = await window();
      const name = { customer: 'Grace Miller', restaurant: 'Jack Turner', farmer: 'Molly Scott' }[as];
      await actor.api.signUp({ name, email: emailOf(`test-${randomUUID()}`), password: PASSWORD, as });
      if (home) await actor.api.saveProfile({ address: addressAt(home, name) });
      return actor;
    });
  },
});

export const addressAt = (home: Home, name = 'Grace Miller') => ({
  name,
  phone: '0491 570 156',
  line1: '12 Example Lane',
  line2: '',
  ...home,
});
