import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { visiblePosts } from '../../lib/writing';

export async function GET(context: APIContext) {
  const posts = visiblePosts(await getCollection('writing'));
  return rss({
    title: 'James Carman: writing',
    description: 'Articles and notes by James Carman on software, agents and the judgement around them.',
    site: context.site ?? 'https://jwcarman.org',
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: `/writing/${post.id}/`,
      content: post.rendered?.html ?? '',
    })),
    customData: '<language>en-us</language>',
  });
}
