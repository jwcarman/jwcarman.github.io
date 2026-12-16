import { expect, test } from '@playwright/test';

// Runs against a build without INCLUDE_FUTURE_POSTS: a future-dated post must not be published anywhere.

test('a future-dated post is not on the writing page, the home page or the feed', async ({ page, request }) => {
  await page.goto('/writing/');
  await expect(page.getByRole('link', { name: 'Fixture note' })).toBeVisible();
  await expect(page.getByText('Fixture from the future')).toHaveCount(0);

  await page.goto('/');
  await expect(page.getByText('Fixture from the future')).toHaveCount(0);

  const feed = await (await request.get('/writing/rss.xml')).text();
  expect(feed).toContain('Fixture note');
  expect(feed).not.toContain('Fixture from the future');
});

test('a future-dated post has no page', async ({ request }) => {
  const response = await request.get('/writing/fixture-future/');
  expect(response.status()).toBe(404);
});

test('a future-dated post has no link-preview image', async ({ request }) => {
  const response = await request.get('/og/fixture-future.png');
  expect(response.status()).toBe(404);
});

test('a future-dated post is not in llms.txt', async ({ request }) => {
  const text = await (await request.get('/llms.txt')).text();
  expect(text).toContain('Fixture note');
  expect(text).not.toContain('Fixture from the future');
});
