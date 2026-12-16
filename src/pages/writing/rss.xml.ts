import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { getCollection, render } from 'astro:content';
import { absolutizeUrls } from '../../lib/feed';
import { visiblePosts } from '../../lib/writing';

export async function GET(context: APIContext) {
  const site = context.site ?? new URL('https://jwcarman.org');
  const posts = visiblePosts(await getCollection('writing'));
  const container = await AstroContainer.create();
  const items = await Promise.all(
    posts.map(async (post) => {
      const { Content } = await render(post);
      const html = await container.renderToString(Content);
      return {
        title: post.data.title,
        description: post.data.description,
        pubDate: post.data.date,
        link: `/writing/${post.id}/`,
        content: absolutizeUrls(html, site),
      };
    }),
  );
  return rss({
    title: 'James Carman: writing',
    description: 'Articles and notes by James Carman on software, agents, and the judgment around them.',
    site,
    items,
    customData: '<language>en-us</language>',
  });
}
