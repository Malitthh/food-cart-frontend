import { addTo } from './support/shop';
import { emailOf, expect, NEW_FARM, PASSWORD, test } from './support/test';

test.describe('R3 nothing private stays behind or leaks', () => {
  test('signing out leaves nothing in the browser, and the way back shows nothing', async ({ join }) => {
    const { page, api } = await join('customer', NEW_FARM);
    const [apple] = (await api.products({ q: 'apple', inStock: true })).data;
    if (!apple) throw new Error('The demo has no apple');
    await addTo(page, apple);
    await page.goto('/account');
    await page.getByRole('button', { name: 'Grace', exact: true }).click();
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByRole('link', { name: 'Sign in' }).first()).toBeVisible();

    const kept = await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)]);
    expect(kept.filter((key) => key !== 'shop.visit')).toEqual([]);
    const cookies = await page.context().cookies();
    expect(cookies.map(({ name }) => name)).toEqual([]);

    await page.goBack();
    await expect(page.getByText('Grace Miller')).toBeHidden();
    await expect(page.getByLabel('Street and number')).toBeHidden();
    await page.goto('/orders');
    await expect(page).toHaveURL(/sign-in\?next=%2Forders/);
  });

  test('the browser stores only what a guest could have too', async ({ join }) => {
    const { page, api } = await join('customer', NEW_FARM);
    const [apple] = (await api.products({ q: 'apple', inStock: true })).data;
    if (!apple) throw new Error('The demo has no apple');
    await addTo(page, apple);
    await page.goto('/checkout');
    await expect(page.getByLabel('Street and number')).toHaveValue('12 Example Lane');
    const stored = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
    for (const secret of ['Grace', 'Example Lane', '0491', '@foodcart.example', 'session'])
      expect(stored).not.toContain(secret);
    const session = (await page.context().cookies()).find(({ name }) => name === 'foodcart_session');
    expect(session).toMatchObject({ httpOnly: true, sameSite: 'Lax' });
  });

  test('pages and answers with private data are never kept', async ({ join }) => {
    const { page } = await join('customer', NEW_FARM);
    for (const path of ['/account', '/orders', '/checkout', '/api/v1/me']) {
      const answer = await page.goto(path);
      expect(answer?.headers()['cache-control'], path).toContain('no-store');
    }
  });

  test('scripts run only with the word of this page', async ({ page }) => {
    const policyOf = async () => (await page.goto('/'))?.headers()['content-security-policy'] ?? '';
    const [first, second] = [await policyOf(), await policyOf()];
    const scripts = /script-src ([^;]+)/.exec(first)?.[1] ?? '';
    expect(scripts).toMatch(/'nonce-[\w+/=]+'/);
    expect(scripts).not.toContain('unsafe');
    expect(first).not.toBe(second);
    const ran = await page.evaluate(() => {
      const picture = document.createElement('div');
      picture.innerHTML = '<img src="/nothing" onerror="window.hacked = true">';
      document.body.append(picture);
      return new Promise((done) => setTimeout(() => done('hacked' in window), 500));
    });
    expect(ran).toBe(false);
  });

  test('a form that is sent before the scripts are there does not write the password into the address', async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto('/sign-in');
    await page.getByLabel('Email').fill(emailOf('customer'));
    await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await page.waitForLoadState();
    expect(page.url()).toBe(`${baseURL}/sign-in`);
    await context.close();
  });

  test('staff find a person without a name in the address', async ({ open }) => {
    const { page } = await open('admin');
    await page.goto('/admin/users?role=customer');
    await page.getByRole('searchbox', { name: 'Name or email' }).fill('emma');
    await page.getByRole('button', { name: 'Search' }).click();
    await expect(page.getByRole('rowheader', { name: /Emma Clarke/ })).toBeVisible();
    await expect(page.getByRole('row')).toHaveCount(2);
    expect(page.url()).not.toContain('emma');
    await expect(page).toHaveURL(/role=customer&found=yes$/);
    await page.goto('/office/orders');
    await expect(page.getByRole('searchbox')).toHaveValue('');
  });

  test('the shop does not say what it earns or how much lies on a shelf', async ({ open }) => {
    const { page } = await open('guest');
    for (const path of ['/', '/how-it-works', '/products', '/farms', '/sign-up']) {
      await page.goto(path);
      const text = await page.getByRole('main').innerText();
      expect(text, path).not.toMatch(/\d+ ?% on top|we (take|add) \d|payout|\b\d+ in stock/i);
    }
    const refused = await page.request.get('/api/v1/terms');
    expect(refused.status()).toBe(401);
  });
});

test.describe('R3 closing an account', () => {
  test('asks for the password, says what stays, and the account is gone', async ({ join }) => {
    const { page, api } = await join('customer', NEW_FARM);
    const { email } = await api.me();
    await page.goto('/account');
    const close = page.getByRole('region', { name: 'Close my account' });
    await expect(close).toContainText('What you bought stays in our books');
    await close.getByRole('button', { name: 'Close my account' }).click();
    const ask = page.getByRole('dialog', { name: 'Close your account for ever?' });
    const password = ask.getByRole('textbox', { name: 'Your password' });
    await password.fill('not my password');
    await ask.getByRole('button', { name: 'Yes, close my account' }).click();
    await expect(password).toBeFocused();
    await expect(password).toHaveAccessibleDescription('This is not your password');
    await password.fill(PASSWORD);
    await ask.getByRole('button', { name: 'Yes, close my account' }).click();
    await expect(page).toHaveURL(/localhost:\d+\/$/);
    await expect(page.getByRole('link', { name: 'Sign in' }).first()).toBeVisible();

    await page.goto('/sign-in');
    await page.getByLabel('Email').fill(email);
    await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.getByRole('alert').filter({ hasText: /password/i })).toBeVisible();
  });
});
