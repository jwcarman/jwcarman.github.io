import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORY_IDS } from './lib/categories';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.strictObject({
    name: z.string().min(1),
    pitch: z.string().min(1),
    category: z.enum(CATEGORY_IDS),
    language: z.string().min(1),
    links: z.strictObject({
      github: z.url(),
      docs: z.url().optional(),
      maven: z.url().optional(),
      npm: z.url().optional(),
    }),
    featured: z.boolean().default(false),
    sort: z.number().int().optional(),
  }),
});

export const collections = { projects };
