import { expect, test } from '@playwright/test';

const TAGLINE =
  'I write about software, agents, and the judgment around them, and I build open-source tools for Java and AI agents.';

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

test('leads the latest writing with the newest article, full width', async ({ page }) => {
  const section = page.locator('section', { has: page.getByRole('heading', { name: 'Latest writing' }) });
  const lead = section.locator('article.lead');
  await expect(lead).toHaveCount(1);
  await expect(lead).toContainText('Fixture from the future');
  await expect(lead).toContainText(/\d+ min read/);
  await expect(lead.getByRole('link', { name: 'Fixture from the future' })).toHaveAttribute('href', '/writing/fixture-future/');
  await expect(lead.locator('.badge')).toHaveCount(0);

  const leadBox = await lead.boundingBox();
  const sectionBox = await section.locator('.block-head').boundingBox();
  expect(leadBox?.width).toBeCloseTo(sectionBox?.width ?? 0, 0);
  await expect(section.getByRole('link', { name: 'All writing' })).toHaveAttribute('href', '/writing/');
});

test('shows the next three posts in one row below the lead', async ({ page }) => {
  const section = page.locator('section', { has: page.getByRole('heading', { name: 'Latest writing' }) });
  const cards = section.locator('.latest article');
  await expect(cards).toHaveCount(3);
  const tops = await cards.evaluateAll((elements) => elements.map((element) => Math.round(element.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
});

test('shows exactly the featured projects', async ({ page }) => {
  const section = page.locator('section', { has: page.getByRole('heading', { name: 'Featured projects' }) });
  await expect(section.locator('article h3')).toHaveText(['nessy', 'who', 'bulla', 'clew', 'pawl', 'varve']);
  await expect(section.locator('article img.logo')).toHaveCount(6);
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
  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
  await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');
  await expect(page.locator('meta[property="og:image:type"]')).toHaveAttribute('content', 'image/png');
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', 'James Carman');
  await expect(page.locator('meta[property="article:published_time"]')).toHaveCount(0);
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

// Brightest background under the hero tagline, with the text hidden, as a WCAG relative luminance.
async function brightestUnderTagline(page: import('@playwright/test').Page): Promise<number> {
  const box = await page.locator('.hero .tagline').boundingBox();
  if (!box) {
    throw new Error('tagline not visible');
  }
  await page.addStyleTag({ content: '.hero .tagline { color: transparent !important; }' });
  const png = (await page.screenshot({ clip: box })).toString('base64');
  const decoder = await page.context().newPage();
  const luminance = await decoder.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('no canvas');
    }
    context.drawImage(img, 0, 0);
    const pixels = context.getImageData(0, 0, img.width, img.height).data;
    const channel = (value: number) => {
      const c = value / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    let max = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const l = 0.2126 * channel(pixels[i] ?? 0) + 0.7152 * channel(pixels[i + 1] ?? 0) + 0.0722 * channel(pixels[i + 2] ?? 0);
      max = Math.max(max, l);
    }
    return max;
  }, png);
  await decoder.close();
  return luminance;
}

const DARK_INK_LUMINANCE = 0.8374; // #EEEAFF

for (const moment of ['start', 'end'] as const) {
  test(`dark hero tagline meets AA on a phone at the glow's ${moment}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await page.locator('.glow.hero span').evaluateAll((spans, at) => {
      for (const span of spans) {
        const el = span as HTMLElement;
        const duration = getComputedStyle(el).animationDuration;
        el.style.animationPlayState = 'paused';
        el.style.animationDelay = at === 'end' ? `-${duration}` : '0s';
      }
    }, moment);
    const background = await brightestUnderTagline(page);
    const contrast = (DARK_INK_LUMINANCE + 0.05) / (background + 0.05);
    expect(contrast).toBeGreaterThanOrEqual(4.5);
  });
}

test('links the J favicon and a phone home-screen icon', async ({ page, request }) => {
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg');
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/apple-touch-icon.png');

  const svg = await (await request.get('/favicon.svg')).text();
  expect(svg).toContain('<path');
  expect(svg).not.toContain('<text');

  const png = await (await request.get('/apple-touch-icon.png')).body();
  expect(png.subarray(1, 4).toString('latin1')).toBe('PNG');
  expect(png.readUInt32BE(16)).toBe(180);
  expect(png.readUInt32BE(20)).toBe(180);
});

test('serves robots.txt and llms.txt for crawlers and agents', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain('Sitemap: https://jwcarman.org/sitemap-index.xml');

  const llms = await request.get('/llms.txt');
  expect(llms.status()).toBe(200);
  const text = await llms.text();
  expect(text).toContain('[Fixture note](https://jwcarman.org/writing/fixture-note/)');
  expect(text).toContain('[who](https://jwcarman.org/who/)');
  expect(text).toContain('Guide for agents: https://jwcarman.org/who/llms.txt');
});

test('lays the featured projects out two to a row on a wide screen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const section = page.locator('section', { has: page.getByRole('heading', { name: 'Featured projects' }) });
  const tops = await section.locator('article').evaluateAll((elements) => elements.map((element) => Math.round(element.getBoundingClientRect().top)));
  expect(tops[0]).toBe(tops[1]);
  expect(tops[2]).toBe(tops[3]);
  expect(tops[2]).toBeGreaterThan(tops[0]);
});
