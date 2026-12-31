import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/projects/');
});

function card(page: import('@playwright/test').Page, name: string) {
  return page.locator('article', { has: page.locator('h3', { hasText: new RegExp(`^${name}$`) }) });
}

test('is titled Open source and marked current in the nav', async ({ page }) => {
  await expect(page.locator('h1')).toHaveText('Open source');
  await expect(page.locator('nav a[aria-current="page"]')).toHaveText('Open source');
});

test('opens with the flagships, then the categories that still have projects', async ({ page }) => {
  await expect(page.locator('main h2')).toHaveText(['Flagships', 'Spring Boot', 'Java libraries', 'Agents & A2UI', 'App foundations']);
});

test('shows the flagships first, each only once', async ({ page }) => {
  const flagships = page.locator('section', { has: page.getByRole('heading', { name: 'Flagships' }) });
  await expect(flagships.locator('article h3')).toHaveText(['nessy', 'who', 'bulla', 'clew', 'pawl', 'varve']);
  for (const name of ['nessy', 'who', 'bulla', 'clew', 'pawl', 'varve']) {
    await expect(card(page, name)).toHaveCount(1);
  }
});

test('shows a project logo beside its name, and none where a project has no logo', async ({ page }) => {
  for (const name of ['nessy', 'who', 'roux', 'bulla', 'a2ui-chakra', 'specular', 'methodical', 'migratory', 'mimeo', 'clew', 'pawl', 'odyssey', 'varve', 'bolt-spring-boot']) {
    const logo = card(page, name).locator('img.logo');
    await expect(logo).toBeVisible();
    await expect(logo).toHaveAttribute('alt', '');
  }
  await expect(card(page, 'accent').locator('img.logo')).toHaveCount(0);
});

test('does not list library-skill', async ({ page }) => {
  await expect(card(page, 'library-skill')).toHaveCount(0);
});

test('who card links to docs on jwcarman.org and to source', async ({ page }) => {
  const who = card(page, 'who');
  await expect(who).toHaveAttribute('id', 'who');
  await expect(who.locator('a[href="https://jwcarman.org/who/"]')).toHaveText('Docs');
  await expect(who.locator('a[href="https://github.com/jwcarman/who"]')).toHaveText('GitHub');
});

test('cards only show links they have, and no link is empty', async ({ page }) => {
  const hrefs = await page.locator('a').evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href') ?? ''));
  for (const href of hrefs) {
    expect(href).not.toBe('');
    expect(href).not.toBe('#');
  }
  const roux = card(page, 'roux');
  await expect(roux.getByRole('link', { name: /Maven Central|npm/ })).toHaveCount(0);
  await expect(roux.getByRole('link', { name: /GitHub$/ })).toHaveCount(1);
  await expect(card(page, 'bolt-spring-boot').getByRole('link', { name: /Maven Central/ })).toHaveCount(1);
});

test('card links name their project for screen readers', async ({ page }) => {
  await expect(page.getByRole('link', { name: 'who Docs', exact: true })).toHaveAttribute('href', 'https://jwcarman.org/who/');
});

test('ships no scripts', async ({ page }) => {
  await expect(page.locator('script')).toHaveCount(0);
});

test('links the RSS feed', async ({ page }) => {
  await expect(page.locator('link[rel="alternate"][type="application/rss+xml"]')).toHaveAttribute('href', '/writing/rss.xml');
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
  expect(light).toBe('rgb(247, 246, 255)');
  expect(dark).toBe('rgb(13, 10, 28)');
});

test.describe('Maven Central version', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/projects/');
  });

  test('shows the version Maven Central lists, linking its artifact page', async ({ page }) => {
    const central = page.locator('#who').getByRole('link', { name: 'who on Maven Central, version 9.9.9' });
    await expect(central).toHaveAttribute('href', 'https://central.sonatype.com/artifact/org.jwcarman.who/who-spring-boot-starter');
    await expect(central).toHaveText(/Maven Central\s*9\.9\.9/);
  });

  test('still links Maven Central when it lists no version', async ({ page }) => {
    const central = page.locator('#bulla').getByRole('link', { name: 'bulla on Maven Central' });
    await expect(central).toHaveAttribute('href', 'https://central.sonatype.com/artifact/org.jwcarman.bulla/bulla-spring-boot-starter');
    await expect(central).toHaveText('Maven Central');
  });

  test('is left off a project that is not on Maven Central', async ({ page }) => {
    await expect(page.locator('#roux').getByRole('link', { name: /Maven Central/ })).toHaveCount(0);
  });
});

test.describe('npm version', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/projects/');
  });

  test('shows the version npm tags latest, linking the package page', async ({ page }) => {
    const npm = page.locator('#a2ui-chakra').getByRole('link', { name: 'a2ui-chakra on npm, version 9.8.7' });
    await expect(npm).toHaveAttribute('href', 'https://www.npmjs.com/package/@jwcarman/a2ui-chakra');
    await expect(npm).toHaveText(/npm\s*9\.8\.7/);
  });

  test('still links npm when the registry lists no version', async ({ page }) => {
    const npm = page.locator('#a2ui-surface-schema').getByRole('link', { name: 'a2ui-surface-schema on npm' });
    await expect(npm).toHaveAttribute('href', 'https://www.npmjs.com/package/@jwcarman/a2ui-surface-schema');
    await expect(npm).toHaveText('npm');
  });

  test('lists all three a2ui projects under Agents & A2UI', async ({ page }) => {
    const section = page.locator('section', { has: page.getByRole('heading', { name: 'Agents & A2UI' }) });
    for (const name of ['a2ui-chakra', 'a2ui-surface-schema', 'a2ui-schema-form']) {
      await expect(section.locator(`#${name}`)).toHaveCount(1);
      await expect(section.locator(`#${name} img.logo`)).toBeVisible();
    }
  });
});

test('lays the flagships out two to a row on a wide screen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/projects/');
  const flagships = page.locator('section', { has: page.getByRole('heading', { name: 'Flagships' }) });
  const tops = await flagships.locator('article').evaluateAll((elements) => elements.map((element) => Math.round(element.getBoundingClientRect().top)));
  expect(tops[0]).toBe(tops[1]);
  expect(tops[2]).toBe(tops[3]);
  expect(tops[2]).toBeGreaterThan(tops[0]);
});
