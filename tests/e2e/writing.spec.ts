import { expect, test } from '@playwright/test';

test.describe('writing index', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/writing/');
  });

  test('lists posts newest first, including future posts in this build', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Writing');
    const titles = await page.locator('main article h2, main article h3').allTextContents();
    expect(titles.filter((title) => title.startsWith('Fixture '))).toEqual([
      'Fixture from the future',
      'Fixture note',
      'Fixture wide content',
      'Fixture older article',
    ]);
  });

  test('marks notes with a badge', async ({ page }) => {
    const note = page.locator('article', { hasText: 'Fixture note' });
    await expect(note.locator('.badge')).toHaveText('Note');
    const article = page.locator('article', { hasText: 'Fixture older article' });
    await expect(article.locator('.badge')).toHaveCount(0);
  });

  test('is marked current in the nav and ships no scripts', async ({ page }) => {
    await expect(page.locator('nav a[aria-current="page"]')).toHaveText('Writing');
    await expect(page.locator('script')).toHaveCount(0);
  });
});

test.describe('post page', () => {
  test('shows title, subtitle, byline, reading time and project link', async ({ page }) => {
    await page.goto('/writing/fixture-wide/');
    await expect(page.locator('h1')).toHaveText('Fixture wide content');
    await expect(page.locator('.subtitle')).toHaveText('Long code lines and wide tables must not break the page');
    await expect(page.locator('.byline img[alt="James Carman"]')).toBeVisible();
    await expect(page.locator('.byline')).toContainText('November 20, 2026');
    await expect(page.locator('.byline')).toContainText('1 min read');
    await expect(page.locator('.about').getByRole('link', { name: 'who', exact: true })).toHaveAttribute('href', '/projects/#who');
    await expect(page.locator('script')).toHaveCount(0);
  });

  test('uses its own canonical URL and article metadata', async ({ page }) => {
    await page.goto('/writing/fixture-wide/');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://jwcarman.org/writing/fixture-wide/');
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
    await expect(page).toHaveTitle('Fixture wide content | James Carman');
  });

  test('has a link-preview card of its own', async ({ page }) => {
    await page.goto('/writing/fixture-note/');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://jwcarman.org/og/fixture-note.png');
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', 'https://jwcarman.org/og/fixture-note.png');
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', 'Fixture note, by James Carman');
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
    await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', 'James Carman');
    await expect(page.locator('meta[property="article:published_time"]')).toHaveAttribute('content', '2026-11-25T00:00:00.000Z');
  });

  test('serves its link-preview image as a 1200 by 630 PNG', async ({ request }) => {
    const response = await request.get('/og/fixture-note.png');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toBe('image/png');
    const png = await response.body();
    expect(png.subarray(1, 4).toString('latin1')).toBe('PNG');
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
  });

  test('keeps the time of a post dated with one', async ({ page }) => {
    await page.goto('/writing/fixture-wide/');
    await expect(page.locator('meta[property="article:published_time"]')).toHaveAttribute('content', '2026-11-20T12:00:00.000Z');
    await expect(page.locator('.byline')).toContainText('November 20, 2026');
  });

  test('shows the updated date when set', async ({ page }) => {
    await page.goto('/writing/fixture-old/');
    await expect(page.locator('.byline')).toContainText('Updated November 1, 2026');
  });

  test('links to the newer and older posts', async ({ page }) => {
    await page.goto('/writing/fixture-wide/');
    await expect(page.getByRole('link', { name: /Newer.*Fixture note/ })).toHaveAttribute('href', '/writing/fixture-note/');
    await expect(page.getByRole('link', { name: /Older.*Fixture older article/ })).toHaveAttribute(
      'href',
      '/writing/fixture-old/',
    );
  });

  test('scrolls wide code inside its block, not the page, at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/writing/fixture-wide/');
    const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(pageWidth).toBeLessThanOrEqual(375);
    const codeOverflows = await page.locator('.prose pre').evaluate((pre) => pre.scrollWidth > pre.clientWidth);
    expect(codeOverflows).toBe(true);
  });
});

test('project cards list writing about them', async ({ page }) => {
  await page.goto('/projects/');
  const who = page.locator('#who');
  await expect(who.getByRole('link', { name: 'Fixture wide content' })).toHaveAttribute('href', '/writing/fixture-wide/');
  await expect(page.locator('#accent .about')).toHaveCount(0);
});

test('publishes an RSS feed with full content, newest first', async ({ request }) => {
  const response = await request.get('/writing/rss.xml');
  expect(response.ok()).toBe(true);
  const feed = await response.text();
  expect(feed).toContain('<title>James Carman: writing</title>');
  const links = [...feed.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)].map((match) => match[1] ?? '');
  expect(links[0]).toBe('https://jwcarman.org/writing/fixture-future/');
  expect(links.filter((link) => link.includes('/writing/fixture-')).slice(0, 2)).toEqual([
    'https://jwcarman.org/writing/fixture-future/',
    'https://jwcarman.org/writing/fixture-note/',
  ]);
  expect(feed).toContain('<content:encoded>');
  expect(feed).toContain('A short note used only in tests.');
});

test('publishes a sitemap listing the writing and the projects', async ({ request }) => {
  const index = await (await request.get('/sitemap-index.xml')).text();
  const sitemapUrl = /<loc>([^<]+)<\/loc>/.exec(index)?.[1] ?? '';
  expect(sitemapUrl).toMatch(/^https:\/\/jwcarman\.org\/sitemap-\d+\.xml$/);
  const sitemap = await (await request.get(new URL(sitemapUrl).pathname)).text();
  expect(sitemap).toContain('<loc>https://jwcarman.org/writing/</loc>');
  expect(sitemap).toContain('<loc>https://jwcarman.org/projects/</loc>');
  expect(sitemap).toContain('<loc>https://jwcarman.org/writing/fixture-wide/</loc>');
});

test('feed content uses absolute links and real image sources', async ({ request }) => {
  const xml = await (await request.get('/writing/rss.xml')).text();
  const feed = xml.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&amp;', '&');
  expect(feed).toContain('href="https://jwcarman.org/projects/#who"');
  expect(feed).toMatch(/<img[^>]*src="https:\/\/jwcarman\.org\/_astro\/[^"]+"/);
  expect(feed).not.toContain('__ASTRO_IMAGE_');
  expect(feed).not.toMatch(/(href|src)="\//);
});

test('a post page loads at most 150 KB of web fonts', async ({ browser, baseURL }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  const fontSizes: Promise<number>[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'font' && response.status() === 200) {
      fontSizes.push(response.body().then((body) => body.length));
    }
  });
  await page.goto(`${baseURL}/writing/fixture-wide/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const fontBytes = (await Promise.all(fontSizes)).reduce((sum, size) => sum + size, 0);
  await context.close();
  expect(fontBytes).toBeGreaterThan(0);
  expect(fontBytes).toBeLessThanOrEqual(150 * 1024);
});
