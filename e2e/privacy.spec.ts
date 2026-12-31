import { addTo, anyProduct } from './support/shop';
import { emailOf, expect, NEW_FARM, PASSWORD, test } from './support/test';

test.describe('R3 nothing private stays behind or leaks', () => {
  test('signing out leaves nothing in the browser, and the way back shows nothing', async ({ join }) => {
    const { page, api } = await join('customer', NEW_FARM);
    await addTo(page, await anyProduct(api));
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
    await addTo(page, await anyProduct(api));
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

  test('a form waits for the scripts, so nothing typed is lost or written into the address', async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto('/sign-in');
    await page.getByLabel('Email').fill(emailOf('customer'));
    await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD);
    await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeDisabled();
    await page.getByRole('textbox', { name: 'Password' }).press('Enter');
    await page.waitForLoadState();
    expect(page.url()).toBe(`${baseURL}/sign-in`);
    await expect(page.getByLabel('Email')).toHaveValue(emailOf('customer'));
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

  test('the shop does not say what it earns or how much lies on a shelf', async ({ open, join }) => {
    const food = await anyProduct((await open('guest')).api);
    // Not only what the eye sees: the page also carries the data for its scripts.
    const pages = ['/', '/how-it-works', '/products', `/products/${food.id}`, '/farms', '/sign-up'];
    const answers = ['/products?pageSize=48', `/products/${food.id}`, '/warehouses', '/farms', '/prices'];
    for (const { page } of [await open('guest'), await join('restaurant', NEW_FARM)]) {
      const shelf = await page.request.get('/api/v1/warehouses/nearest?city=New%20Farm&postalCode=4005');
      const { id } = (await shelf.json()).data.warehouse;
      const paths = [...pages, ...answers.map((path) => `/api/v1${path}`), `/api/v1/products?at=${id}`];
      for (const path of paths) {
        const answer = await page.request.get(path);
        expect(answer.status(), path).toBeLessThan(400);
        const text = (await answer.text()).replaceAll('\\"', '"');
        expect(text, path).not.toMatch(/\d+ ?% on top|we (take|add) \d|payout|\b\d+ in stock/i);
        expect(text, path).not.toMatch(/"(farmCents|sharePercent|bulkSharePercent|sold|lowStockAt)"/);
        const counts = [...text.matchAll(/"(?:stock|here)":(\d+)/g)].map(([, count]) => Number(count));
        expect(Math.max(0, ...counts), `${path} says how much is there`).toBeLessThanOrEqual(10);
        if (path.includes('/products')) expect(counts.length, path).toBeGreaterThan(0);
      }
      expect([401, 403]).toContain((await page.request.get('/api/v1/terms')).status());
    }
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
