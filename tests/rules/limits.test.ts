import { describe, expect, it } from 'vitest';
import { DAYS_AHEAD, digitsFor, LENGTHS, NUMBERS, REPORT_DAYS } from '@/lib/limits';
import { contractField, contractText, hasContract } from '../support/back-end';

type Row = [keyof typeof LENGTHS | keyof typeof NUMBERS, string];
const FIELDS: Row[] = [
  ['name', 'post /auth/signup name'],
  ['name', 'put /farm name'],
  ['name', 'put /business name'],
  ['name', 'post /farm/products name'],
  ['name', 'patch /admin/warehouses/{id} name'],
  ['email', 'post /auth/signup email'],
  ['newPassword', 'post /auth/signup password'],
  ['password', 'post /auth/login password'],
  ['street', 'post /orders address.line1'],
  ['street', 'patch /admin/warehouses/{id} line1'],
  ['streetMore', 'post /orders address.line2'],
  ['reference', 'post /orders reference'],
  ['story', 'put /farm story'],
  ['description', 'post /farm/products description'],
  ['unit', 'post /farm/products unit'],
  ['review', 'post /products/{id}/reviews text'],
  ['reason', 'post /staff/products/{id}/reject reason'],
  ['reason', 'post /staff/products/{id}/stock reason'],
  ['headline', 'put /farm headline'],
  ['caption', 'patch /farm/photos/{id} caption'],
  ['menu', 'post /me/menus name'],
  ['menu', 'put /me/menus/{id} name'],
  ['plate', 'post /staff/vehicles plate'],
  ['make', 'post /staff/vehicles make'],
  ['model', 'post /staff/vehicles model'],
  ['abn', 'put /business abn'],
  ['delivery', 'post /farm/deliveries items[].quantity'],
  ['delivery', 'post /staff/transfers items[].quantity'],
  ['counted', 'post /staff/transfers/{id}/receive items[].quantity'],
  ['correction', 'post /staff/products/{id}/stock change'],
  ['lowStock', 'post /farm/products lowStockAt'],
  ['bulkFrom', 'post /farm/products bulk.from'],
  ['pack', 'post /farm/products packAmount'],
  ['farmCents', 'post /farm/products farmCents'],
  ['farmCents', 'post /farm/products bulk.farmCents'],
  ['stars', 'post /products/{id}/reviews stars'],
];
const ours = { ...LENGTHS, ...NUMBERS };

describe('R9 the forms and the back end have the same limits', () => {
  it.skipIf(!hasContract).each(FIELDS)('%s is that of %s', (key, place) => {
    const [method = '', path = '', field = ''] = place.split(' ');
    const { minLength, maxLength, minimum, maximum } = contractField(method, path, field);
    expect(ours[key]).toEqual({ min: minLength ?? minimum ?? 0, max: maxLength ?? maximum });
  });

  it.skipIf(!hasContract)('a farm can say as many days ahead that it comes', () =>
    expect(contractText('post', '/farm/deliveries')).toContain(`next ${DAYS_AHEAD} days`),
  );

  it.skipIf(!hasContract)('a report has as many days', () =>
    expect(contractText('get', '/admin/reports/sales')).toContain(`at most ${REPORT_DAYS} days`),
  );

  it('each limit is compared', () =>
    expect(new Set(FIELDS.map(([key]) => key))).toEqual(new Set(Object.keys(ours))));

  it('a number that is cut by its field is still too large', () => {
    for (const range of Object.values(NUMBERS)) {
      const cut = '9'.repeat(digitsFor(range));
      expect(Number(cut)).toBeGreaterThan(range.max);
      expect(Number(`1${'0'.repeat(digitsFor(range) - 1)}`)).toBeGreaterThan(range.max);
    }
  });
});
