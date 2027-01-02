import { describe, expect, it } from 'vitest';
import type { Applicant } from '@/api/platform-schemas';
import { canBeEasy } from '@/features/easy/view';
import { JOIN_FORMS, lastValidDay } from '@/lib/join-forms';

const PLACE = { town: 'New Farm', postalCode: '4005' };
const WHO = { name: 'Bayside Pantry', abn: '51 824 753 556', phone: '0491 570 315' };
const STORE = { ...WHO, ...PLACE, line1: '40 Example Parade', sells: 'fruit,vegetables', coldRoom: 'no' };
const DRIVER = { abn: WHO.abn, phone: WHO.phone, ...PLACE, ride: 'foot' };

/** The fields that the form would mark, or nothing. */
const marked = (role: Applicant, sent: object) =>
  JOIN_FORMS[role].safeParse(sent).error?.issues.map(({ path }) => path.join('.')) ?? [];

describe('R12 what somebody tells us before they may work with us', () => {
  it.each([
    ['fruit and vegetables need none', 'fruit,vegetables', 'no', []],
    ['meat does', 'fruit,meat', 'no', ['coldRoom']],
    ['fish does', 'fish', 'no', ['coldRoom']],
    ['milk and eggs do', 'dairy-eggs', 'no', ['coldRoom']],
    ['with one a store may sell all of it', 'meat,fish,dairy-eggs', 'yes', []],
  ])('asks a store for a cold room: %s', (_, sells, coldRoom, problems) => {
    expect(marked('store', { ...STORE, sells, coldRoom })).toEqual(problems);
  });

  it('wants to know what a store sells, and takes only groups that we have', () => {
    expect(marked('store', { ...STORE, sells: '' })).toEqual(['sells']);
    expect(marked('store', { ...STORE, sells: 'weapons' })).toEqual(['sells']);
  });

  it.each([
    ['foot', []],
    ['bicycle', []],
    ['bike', ['plate']],
    ['van', ['plate']],
  ])('asks who delivers by %s for a number plate only if there is an engine', (ride, problems) => {
    expect(marked('driver', { ...DRIVER, ride })).toEqual(problems);
  });

  it('writes a number plate in capitals, as it stands on the vehicle', () => {
    const sent = { ...DRIVER, ride: 'van', plate: '123 abc', make: 'Suzuki', model: 'Every' };
    expect(JOIN_FORMS.driver.parse(sent)).toMatchObject({ plate: '123 ABC' });
  });

  it('takes no licence that is valid for longer than any licence is', () => {
    expect(lastValidDay('2027-01-02')).toBe('2042-01-13');
  });
});

describe('R6 Easy view', () => {
  it('is for guests and homes, not for pages with work, which need all their columns', () => {
    expect(canBeEasy(null)).toBe(true);
    const roles = ['customer', 'restaurant', 'farmer', 'store', 'driver', 'admin'] as const;
    expect(roles.filter((role) => canBeEasy({ role }))).toEqual(['customer']);
  });
});
