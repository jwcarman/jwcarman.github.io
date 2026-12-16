import { expect, test } from '@playwright/test';

const TAGLINE =
  'I write about software, agents and the judgement around them, and I build open-source tools for Java and AI agents.';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('introduces James with his avatar and tagline', async ({ page }) => {
  await expect(page.locator('h1')).toHaveText('James Carman');
  await expect(page.locator('.hero img[alt="James Carman"]')).toBeVisible();
  await expect(page.getByText(TAGLINE)).toBeVisible();
});

test('points to the writing and the projects', async ({ page }) => {
  await expect(page.getByRole('link', { name: 'Read the writing' })).toHaveAttribute('href', '/writing/');
  await expect(page.getByRole('link', { name: 'See the projects' })).toHaveAttribute('href', '/projects/');
});

test('shows the latest writing with the newest post as the lead', async ({ page }) => {
  const section = page.locator('section', { has: page.getByRole('heading', { name: 'Latest writing' }) });
  const cards = section.locator('article');
  expect(await cards.count()).toBeGreaterThan(0);
  expect(await cards.count()).toBeLessThanOrEqual(5);
  await expect(cards.first()).toHaveClass(/lead/);
  await expect(cards.first()).toContainText('Fixture from the future');
  await expect(section.getByRole('link', { name: 'All writing' })).toHaveAttribute('href', '/writing/');
});

test('shows exactly the featured projects', async ({ page }) => {
  const section = page.locator('section', { has: page.getByRole('heading', { name: 'Featured projects' }) });
  await expect(section.locator('article h3')).toHaveText(['nessy', 'roux', 'who']);
  await expect(section.getByRole('link', { name: 'All projects' })).toHaveAttribute('href', '/projects/');
});

test('ships no scripts', async ({ page }) => {
  await expect(page.locator('script')).toHaveCount(0);
});

test('has link-preview and canonical meta', async ({ page }) => {
  await expect(page).toHaveTitle('James Carman');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'James Carman');
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', TAGLINE);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://jwcarman.org/og.png');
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

test('applies the Aurora backgrounds in light and dark mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  const light = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.emulateMedia({ colorScheme: 'dark' });
  const dark = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(light).toBe('rgb(247, 246, 255)');
  expect(dark).toBe('rgb(13, 10, 28)');
});

test('animates the hero glow, but not under reduced motion', async ({ page }) => {
  const animation = () => page.locator('.glow.hero span').first().evaluate((el) => getComputedStyle(el).animationName);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  expect(await animation()).not.toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await animation()).toBe('none');
});

test('loads at most 150 KB of web fonts', async ({ browser, baseURL }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  const fontSizes: Promise<number>[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'font' && response.status() === 200) {
      fontSizes.push(response.body().then((body) => body.length));
    }
  });
  await page.goto(`${baseURL}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const fontBytes = (await Promise.all(fontSizes)).reduce((sum, size) => sum + size, 0);
  await context.close();
  expect(fontBytes).toBeGreaterThan(0);
  expect(fontBytes).toBeLessThanOrEqual(150 * 1024);
});
