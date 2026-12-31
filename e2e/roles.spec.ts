import { ROLES, type Role } from '@/api/schemas';
import { buy, sell } from './support/shop';
import { emailOf, expect, NEW_FARM, PASSWORD, test } from './support/test';

const BUYERS: Role[] = ['customer', 'restaurant'];
const AREAS: [path: string, allowed: Role[]][] = [
  ['/checkout', BUYERS],
  ['/orders', BUYERS],
  ['/favourites', BUYERS],
  ['/business', ['restaurant']],
  ['/farm', ['farmer']],
  ['/farm/earnings', ['farmer']],
  ['/drive', ['driver']],
  ['/office', ['employee', 'admin']],
  ['/office/orders', ['employee', 'admin']],
  ['/office/stock', ['employee', 'admin']],
  ['/admin', ['admin']],
  ['/admin/revenue', ['admin']],
  ['/admin/users', ['admin']],
];

test.describe('R3 everybody stays in their own area', () => {
  for (const role of ROLES)
    test(`${role}: the server refuses every page of the others`, async ({ open }) => {
      const { page } = await open(role);
      for (const [path, allowed] of AREAS) {
        const answer = await page.goto(path);
        expect(answer?.status(), path).toBe(allowed.includes(role) ? 200 : 403);
        const refusal = page.getByRole('heading', { name: 'This page is not for your account' });
        await expect(refusal, path).toBeVisible({ visible: !allowed.includes(role) });
      }
    });

  test('a guest is asked to sign in, and comes back to the page', async ({ open }) => {
    const { page } = await open('guest');
    await page.goto('/office/orders?status=pending');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByLabel('Email').fill(emailOf('employee'));
    await page.getByRole('textbox', { name: 'Password' }).fill('wrong password');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.getByRole('alert').filter({ hasText: /password/i })).toBeVisible();
    await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page).toHaveURL(/\/office\/orders\?status=pending$/);
  });

  test('a link in the address cannot send people to another website', async ({ open }) => {
    const { page } = await open('guest');
    await page.goto('/sign-in?next=//evil.example/basket');
    await page.getByLabel('Email').fill(emailOf('driver'));
    await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page).toHaveURL(/localhost:\d+\/drive$/);
  });

  test('an order of somebody else does not exist', async ({ open, join }) => {
    const staff = { farmer: await open('farmer'), employee: await open('employee') };
    const apple = await sell(staff, { stock: { Brisbane: 2 } });
    const order = await buy(await join('customer'), [{ productId: apple.id, quantity: 1 }], NEW_FARM);
    const { page } = await join('customer');
    const answer = await page.goto(`/orders/${order.id}`);
    expect(answer?.status()).toBe(404);
    await expect(page.getByText(order.number)).toBeHidden();
  });
});
