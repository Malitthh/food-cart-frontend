import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ROLES, type Role } from '@/api/schemas';
import { AREAS, buyerOf, homeOf } from '@/features/layout/menu';
import { proxy } from '@/proxy';

const jar = vi.hoisted(() => ({ session: false }));
vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    has: () => jar.session,
    get: () => (jar.session ? { value: 'a-session' } : undefined),
  }),
  headers: async () => new Headers(),
}));
vi.mock('next/navigation', () => ({
  forbidden: () => {
    throw new Error('403');
  },
  notFound: () => {
    throw new Error('404');
  },
  redirect: (to: string) => {
    throw new Error(`to ${to}`);
  },
}));

const visitor = (role: Role, approved = true) => ({
  id: 'u1',
  name: 'Grace Miller',
  email: 'grace@foodcart.example',
  role,
  approved,
  phone: '',
  address: null,
  plus: { active: false, until: null },
  active: true,
  createdAt: '2027-01-01T00:00:00.000Z',
});

const BUYERS: Role[] = ['customer', 'restaurant'];
/** The door of each area, and who may go through. */
const DOORS = [
  {
    area: 'checkout, orders, favourites, my menus',
    allowed: BUYERS,
    door: () => import('@/app/(shop)/(buyer)/layout'),
  },
  { area: 'business', allowed: ['restaurant'], door: () => import('@/app/(shop)/business/layout') },
  { area: 'farm', allowed: ['farmer'], door: () => import('@/app/(work)/farm/layout') },
  { area: 'drive', allowed: ['driver'], door: () => import('@/app/(work)/drive/layout') },
  { area: 'store', allowed: ['store', 'admin'], door: () => import('@/app/(work)/store/layout') },
  { area: 'admin', allowed: ['admin'], door: () => import('@/app/(work)/admin/layout') },
];
const CASES = DOORS.flatMap(({ area, allowed, door }) =>
  ROLES.map((role) => ({ area, role, door, answer: allowed.includes(role) ? 'opens' : '403' })),
);

describe('R3 every role at every door', () => {
  beforeEach(() => {
    jar.session = true;
  });
  const knock = async (door: (typeof DOORS)[number]['door']) => {
    const { default: Layout } = await door();
    return Layout({ children: 'opens' }).catch((error: Error) => error.message);
  };

  it.each(CASES)('$area for the $role: $answer', async ({ role, door, answer }) => {
    vi.stubGlobal('fetch', async () => Response.json({ data: visitor(role) }));
    expect(await knock(door)).toBe(answer);
  });

  it.each(['restaurant', 'farmer', 'store', 'driver'] as const)(
    'shows a %s nothing but their application until an admin has said yes',
    async (role) => {
      vi.stubGlobal('fetch', async () => Response.json({ data: visitor(role, false) }));
      for (const { door } of DOORS) expect(await knock(door)).toBe('to /join');
    },
  );

  it('asks somebody whose session ran out to sign in', async () => {
    const error = { code: 'UNAUTHORIZED', message: 'Please sign in' };
    vi.stubGlobal('fetch', async () => Response.json({ error }, { status: 401 }));
    for (const { door } of DOORS) expect(await knock(door)).toBe('to /sign-in');
  });
});

describe('R3 a guest at the door', () => {
  const ask = (path: string, session = false) =>
    proxy(
      new NextRequest(`http://localhost:3000${path}`, {
        headers: session ? { cookie: 'foodcart_session=a-session' } : {},
      }),
    );

  it.each([
    '/checkout',
    '/orders/1',
    '/favourites',
    '/my-menus',
    '/account',
    '/business',
    '/farm/earnings',
    '/store/earnings',
    '/drive/earnings',
    '/drive',
    '/store/orders?status=pending',
    '/join',
    '/admin/users',
  ])('signs in first and comes back to %s', (path) => {
    const to = new URL(ask(path).headers.get('location') ?? '');
    expect(to.pathname).toBe('/sign-in');
    expect(to.searchParams.get('next')).toBe(path);
    expect(ask(path, true).headers.get('location')).toBeNull();
  });

  it.each(['/', '/products', '/farms', '/farms/1', '/basket', '/menus', '/sign-in', '/business-hours'])(
    'opens %s without an account',
    (path) => expect(ask(path).headers.get('location')).toBeNull(),
  );

  it('gets a new word for the scripts of every page', () => {
    const policies = [ask('/'), ask('/')].map(({ headers }) => headers.get('content-security-policy'));
    expect(policies[0]).toMatch(/script-src 'self' 'nonce-[\w+/=]+'/);
    expect(policies[0]).not.toBe(policies[1]);
  });

  it('reaches the back end only through this site', () => {
    vi.stubEnv('API_URL', 'http://127.0.0.1:5999');
    const answer = ask('/api/v1/products?q=milk');
    expect(answer.headers.get('x-middleware-rewrite')).toBe('http://127.0.0.1:5999/api/v1/products?q=milk');
  });
  afterEach(() => vi.unstubAllEnvs());
});

describe('R3 a menu shows only what its role may open', () => {
  const linksOf = (role: Role) =>
    (AREAS[role]?.groups ?? []).flatMap(({ entries }) => entries.map(({ href }) => href));

  it.each<[Role, string[]]>([
    ['customer', []],
    ['restaurant', []],
    ['driver', ['drive']],
    ['farmer', ['farm']],
    ['store', ['store']],
    ['admin', ['admin', 'store']],
  ])('%s', (role, areas) => {
    expect([...new Set(linksOf(role).map((href) => href.split('/')[1]))]).toEqual(areas);
  });

  it('has every place of the bar on a phone in the whole menu too', () => {
    for (const role of ROLES)
      expect(linksOf(role)).toEqual(expect.arrayContaining(AREAS[role]?.onPhone ?? []));
  });

  it('brings everybody to their own start after signing in', () => {
    expect(ROLES.map((role) => [role, homeOf({ role, approved: true })])).toEqual(
      expect.arrayContaining([
        ['customer', '/'],
        ['restaurant', '/'],
        ['farmer', '/farm'],
        ['driver', '/drive'],
        ['store', '/store'],
        ['admin', '/admin'],
      ]),
    );
  });

  it('brings somebody without a yes to their application', () => {
    for (const role of ROLES) expect(homeOf({ role, approved: false })).toBe('/join');
  });

  it('gives a basket only to people who can buy', () => {
    expect(buyerOf(null)).toBe('home');
    expect(buyerOf({ role: 'restaurant', approved: false })).toBeNull();
    const buyers = ROLES.filter((role) => buyerOf({ role, approved: true }) !== null);
    expect(buyers.sort()).toEqual(['customer', 'restaurant']);
  });
});
