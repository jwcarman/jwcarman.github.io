import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('shows intro', async ({ page }) => {
  await expect(page.locator('h1')).toHaveText('James Carman');
  await expect(page.getByText('Java, Spring Boot & agent tooling — open source.')).toBeVisible();
  await expect(page.locator('header a[href="https://github.com/jwcarman"]')).toBeVisible();
});

test('shows categories in order', async ({ page }) => {
  await expect(page.locator('h2')).toHaveText(['Spring Boot', 'Java libraries', 'Agents & A2UI', 'App foundations']);
});

test('who card links to docs and source', async ({ page }) => {
  const card = page.locator('article', { has: page.locator('h3', { hasText: /^who$/ }) });
  await expect(card.locator('a[href="https://jwcarman.github.io/who/"]')).toHaveText('Docs');
  await expect(card.locator('a[href="https://github.com/jwcarman/who"]')).toHaveText('GitHub');
});

test('card links name their project for screen readers', async ({ page }) => {
  await expect(page.getByRole('link', { name: 'who Docs', exact: true })).toHaveAttribute(
    'href',
    'https://jwcarman.github.io/who/',
  );
  await expect(page.getByRole('link', { name: 'odyssey GitHub', exact: true })).toHaveCount(1);
});

test('has no empty links, and cards only show links they have', async ({ page }) => {
  const hrefs = await page.locator('a').evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href') ?? ''));
  for (const href of hrefs) {
    expect(href).not.toBe('');
    expect(href).not.toBe('#');
  }
  const odyssey = page.locator('article', { has: page.locator('h3', { hasText: /^odyssey$/ }) });
  await expect(odyssey.getByRole('link', { name: /Docs$/ })).toHaveCount(0);
  await expect(odyssey.getByRole('link', { name: /GitHub$/ })).toHaveCount(1);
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
    'James Carman — Java, Spring Boot & agent tooling — open source.',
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
