import type { Category } from './categories';
import { formatDate } from './writing';

/** What llms.txt needs from a post. */
export interface LlmsPost {
  readonly id: string;
  readonly data: { readonly title: string; readonly description: string; readonly date: Date };
}

/** What llms.txt needs from a project card. */
export interface LlmsProject {
  readonly id: string;
  readonly data: {
    readonly name: string;
    readonly pitch: string;
    readonly links: { readonly github: string; readonly docs?: string | undefined; readonly llms?: string | undefined };
  };
}

export interface LlmsInput {
  readonly site: string;
  readonly tagline: string;
  readonly posts: readonly LlmsPost[];
  readonly groups: readonly { readonly category: Category; readonly projects: readonly LlmsProject[] }[];
}

const sentence = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`);

function projectLine({ data }: LlmsProject): string {
  const { github, docs, llms } = data.links;
  const parts = [`- [${data.name}](${docs ?? github}): ${sentence(data.pitch)}`];
  if (docs) parts.push(`Source: ${github}.`);
  if (llms) parts.push(`Guide for agents: ${llms}`);
  return parts.join(' ');
}

/** The site's llms.txt (https://llmstxt.org): who James is, every post, and every project. */
export function llmsTxt({ site, tagline, posts, groups }: LlmsInput): string {
  const lines = [
    '# James Carman',
    '',
    `> ${tagline}`,
    '',
    `This is James Carman's own site. His writing publishes here first, at ${site}/writing/. His open-source projects are listed at ${site}/projects/, and each project's documentation lives at ${site}/<project>/.`,
    '',
    '## Writing',
    '',
    ...posts.map((post) => `- [${post.data.title}](${site}/writing/${post.id}/): ${sentence(post.data.description)} (${formatDate(post.data.date)})`),
    '',
    '## Open source',
    '',
  ];
  for (const group of groups) {
    lines.push(`### ${group.category.heading}`, '', ...group.projects.map(projectLine), '');
  }
  lines.push('## Optional', '', `- [Writing feed (RSS)](${site}/writing/rss.xml)`, `- [Sitemap](${site}/sitemap-index.xml)`, '');
  return lines.join('\n');
}

/** Every crawler, AI crawlers included, may read the whole site. */
export function robotsTxt(site: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap-index.xml\n`;
}
