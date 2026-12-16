import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { renderOgImage } from '../../lib/og-image';
import { readingMinutes, visiblePosts } from '../../lib/writing';

export const getStaticPaths = (async () => {
  const posts = visiblePosts(await getCollection('writing'));
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ post: CollectionEntry<'writing'> }> = async ({ props }) => {
  const { post } = props;
  const png = await renderOgImage({ title: post.data.title, date: post.data.date, minutes: readingMinutes(post.body ?? '') });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
