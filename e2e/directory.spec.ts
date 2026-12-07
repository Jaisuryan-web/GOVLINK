import { expect, test } from '@playwright/test';

test('loads the built app with security headers and no external startup resources', async ({page}) => {
  const urls: string[] = [];
  const errors: string[] = [];
  page.on('request', (request) => urls.push(request.url()));
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (event) => { if (event.type() === 'error') errors.push(event.text()); });
  const response = await page.goto('/');
  expect(response?.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(response?.headers()['referrer-policy']).toBe('no-referrer');
  expect(response?.headers()['x-content-type-options']).toBe('nosniff');
  await expect(page.getByRole('heading', { name: 'Find Indian government services' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('23 results');
  expect(urls.every((url) => url.startsWith('http://127.0.0.1:4173/'))).toBe(true);
  expect(errors).toEqual([]);
  await expect(page.getByRole('link', {name: /official portal\s*:\s*voter id/i})).toHaveAttribute('href', 'https://voters.eci.gov.in/');
  await expect(page.getByRole('link', {name: /official portal\s*:\s*voter id/i})).toHaveAttribute('rel', 'noopener noreferrer');
  const width = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  expect(width[0]).toBeLessThanOrEqual(width[1]);
});

test('filters local services and remembers a saved item across reloads', async ({page}) => {
  await page.goto('/');
  await page.getByRole('searchbox', {name: 'Search'}).fill(' aadhar ');
  await expect(page.getByRole('status')).toHaveText('1 result');
  await expect(page.getByRole('heading', {name: 'Aadhaar Update'})).toBeVisible();
  await page.getByRole('button', {name: 'Reset filters'}).click();
  await page.getByLabel('Region').selectOption('tamil-nadu');
  await page.getByRole('combobox', {name: 'Category', exact: true}).selectOption('bills');
  await expect(page.getByRole('status')).toHaveText('3 results');
  await expect(page.getByText(/Chennai uses its own portal/).first()).toBeVisible();
  await page.getByRole('button', {name: 'Save: Electricity Bill'}).click();
  await page.getByRole('checkbox', {name: /show saved only/i}).check();
  await expect(page.getByRole('status')).toHaveText('1 result');
  await page.reload();
  await page.getByRole('checkbox', {name: /show saved only/i}).check();
  await expect(page.getByRole('heading', {name: 'Electricity Bill'})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Save: Electricity Bill'})).toHaveAttribute('aria-pressed', 'true');
});

test('supports Tamil search and persists an accessible document language', async ({page}) => {
  await page.goto('/');
  await page.getByLabel('Language').selectOption('ta');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ta');
  await page.getByRole('searchbox', {name: 'தேடல்'}).fill('நீர் கட்டணம்');
  await expect(page.getByRole('heading', {name: 'நீர் கட்டணம்'})).toBeVisible();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ta');
  await expect(page.getByRole('link', {name: /செயல்படாத இணைப்பைப் புகாரளி/})).toHaveAttribute('href', /github\.com\/Jaisuryan-web\/GOVLINK\/issues\/new/);
});

test('keyboard users can skip navigation and search without browser storage', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage disabled', 'SecurityError'); },
    });
  });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', {name: 'Browse services'})).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#directory')).toBeFocused();
  await page.getByRole('searchbox', {name: 'Search'}).fill('passport');
  await expect(page.getByRole('heading', {name: 'Passport'})).toBeVisible();
  await page.getByRole('button', {name: 'Save: Passport'}).click();
  await expect(page.getByRole('button', {name: 'Save: Passport'})).toHaveAttribute('aria-pressed', 'true');
});
