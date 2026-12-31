import { existsSync, readFileSync } from 'node:fs';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { coverOf, moved } from '@/features/farm/photo-order';
import { readFarmCredits } from '@/lib/credits';
import { FAVOURITES, PHOTO } from '@/lib/limits';
import { photoProblem, uploadProblem } from '@/lib/uploads';
import { proxy } from '@/proxy';
import { contractField, contractText, hasContract, home } from '../support/back-end';
import { makeOwnPhoto } from '../support/make';

const MB = 1024 * 1024;
const NO_PHOTO = 'This is not a photo we can show. Use JPEG, PNG or WebP.';

describe('R10 which files can be a photo', () => {
  const file = (change: Partial<{ name: string; type: string; size: number }>) =>
    photoProblem({ name: 'field.jpg', type: 'image/jpeg', size: 2 * MB, ...change });

  it.each<[string, Parameters<typeof file>[0], string | null]>([
    ['a JPEG', {}, null],
    ['a PNG', { type: 'image/png' }, null],
    ['a WebP', { type: 'image/webp' }, null],
    ['one byte', { size: 1 }, null],
    ['exactly 8 MB', { size: 8 * MB }, null],
    ['one byte more than 8 MB', { size: 8 * MB + 1 }, 'This photo has 8.1 MB. Use one of at most 8 MB.'],
    ['12.4 MB', { size: 12.4 * MB }, 'This photo has 12.4 MB. Use one of at most 8 MB.'],
    ['nothing in it', { size: 0 }, 'This file is empty.'],
    ['a PDF', { name: 'field.pdf', type: 'application/pdf' }, NO_PHOTO],
    ['a drawing that can hold a script', { name: 'a.svg', type: 'image/svg+xml' }, NO_PHOTO],
    ['a file without a type', { name: 'field', type: '' }, NO_PHOTO],
  ])('%s', (_name, change, answer) => expect(file(change)).toBe(answer));

  it.each([{ type: 'image/heic' }, { name: 'IMG_1.HEIC', type: '' }, { type: 'image/heif' }])(
    'says what to do with the format of an iPhone: %o',
    (change) => expect(file(change)).toContain('Save or send it as JPEG'),
  );

  it.skipIf(!hasContract)('has the limits of the back end', () => {
    const text = contractText('post', '/farm/photos');
    expect(text).toContain(`${PHOTO.megabytes} MB`);
    expect(contractField('put', '/farm', 'favouriteIds').maxItems).toBe(FAVOURITES);
    expect(contractField('put', '/farm/photos/order', 'ids').maxItems).toBe(PHOTO.onePage);
  });
});

describe('R10 our own door reads no file that is too large', () => {
  const send = (headers: Record<string, string>, path = '/api/v1/farm/photos') =>
    proxy(new NextRequest(`http://localhost:3000${path}`, { method: 'POST', headers }));
  const good = { 'content-type': 'image/jpeg', 'content-length': String(8 * MB) };

  it.each([
    ['too large', { ...good, 'content-length': String(8 * MB + 1) }, /8\.1 MB/],
    ['of another type', { ...good, 'content-type': 'text/html' }, /not a photo/],
    ['without a size', { 'content-type': 'image/jpeg' }, /how large/],
  ])('refuses one that is %s, in the form of the back end', async (_name, headers, message) => {
    const answer = send(headers);
    expect(answer.status).toBe(400);
    const { error } = await answer.json();
    expect(error).toMatchObject({ code: 'VALIDATION', fields: { photo: expect.stringMatching(message) } });
  });

  it('lets a good one pass, and everything that is no photo', () => {
    expect(uploadProblem(new Headers(good))).toBeNull();
    for (const answer of [
      send(good),
      send({}, '/api/v1/orders'),
      send(good, '/api/v1/farm/products/1/photo'),
    ])
      expect(answer.headers.get('x-middleware-rewrite')).toContain('/api/v1/');
  });
});

describe('R10 the order of the photos', () => {
  it.each([
    [0, 2, 'bca'],
    [2, 0, 'cab'],
    [1, 0, 'bac'],
    [1, 1, 'abc'],
    [0, -1, 'abc'],
    [2, 3, 'abc'],
    [-1, 0, 'abc'],
  ])('moves number %i to %i', (from, to, order) => expect(moved([...'abc'], from, to).join('')).toBe(order));

  it('takes the first accepted photo as the cover', () => {
    const [waits, first, second] = (['draft', 'approved', 'approved'] as const).map((status, index) =>
      makeOwnPhoto({ id: `f${index}`, status }),
    );
    if (!waits || !first || !second) throw new Error('three photos');
    expect(coverOf([waits, first, second])).toBe('f1');
    expect(coverOf([waits])).toBeUndefined();
  });
});

describe('R10 the credits of the farm photos', () => {
  const ours = readFarmCredits(readFileSync('public/pictures/CREDITS-FARMS.md', 'utf8'));

  it('name the original, the person, the licence and the place', () => {
    expect(ours).not.toHaveLength(0);
    for (const { file, caption, original, by, licence, place, changes } of ours) {
      for (const { href } of [original, licence]) expect(href, file).toMatch(/^https:\/\/\S+$/);
      expect([caption, original.text, by, licence.text, place, changes], file).not.toContain('');
    }
  });

  const theirs = `${home}/src/demo-data/photos/CREDITS.md`;
  it.skipIf(!existsSync(theirs))('are those of the back end', () =>
    expect(ours).toEqual(readFarmCredits(readFileSync(theirs, 'utf8'))),
  );
});
