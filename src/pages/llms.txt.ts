import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { TAGLINE } from '../data/site';
import { llmsTxt } from '../lib/agents';
import { groupProjects } from '../lib/projects';
import { visiblePosts } from '../lib/writing';

export const GET: APIRoute = async ({ site }) => {
  const text = llmsTxt({
    site: (site?.toString() ?? 'https://jwcarman.org/').replace(/\/$/, ''),
    tagline: TAGLINE,
    posts: visiblePosts(await getCollection('writing')),
    groups: groupProjects(await getCollection('projects')),
  });
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
