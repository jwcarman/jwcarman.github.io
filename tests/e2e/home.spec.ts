import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('shows intro', async ({ page }) => {
  await expect(page.locator('h1')).toHaveText('James Carman');
  await expect(page.getByText('Java, Spring Boot & agent tooling — open source.')).toBeVisible();
  await expect(page.locator('header a[href="https://github.com/jwcarman"]')).toBeVisible();
});





test('ships no scripts', async ({ page }) => {
  await expect(page.locator('script')).toHaveCount(0);
});

test('has link-preview and canonical meta', async ({ page }) => {
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'James Carman — Open Source');
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
    'content',
    'Open-source Java, Spring Boot and agent tooling by James Carman.',
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:\/\/jwcarman\.org\//);
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
    'content',
    'James Carman: writing and open source',
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://jwcarman.org/');
});

test('has no horizontal scroll at 375px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(375);
});

test('applies a dark background in dark mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  const light = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.emulateMedia({ colorScheme: 'dark' });
  const dark = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(dark).not.toBe(light);
});
