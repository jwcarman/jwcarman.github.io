import { readdirSync } from "node:fs";
import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { CATEGORY_IDS } from "./lib/categories";

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: ({ image }) =>
    z.strictObject({
      name: z.string().min(1),
      // The project's own logo, shown beside its name on its card.
      logo: image().optional(),
      pitch: z.string().min(1),
      category: z.enum(CATEGORY_IDS),
      language: z.string().min(1),
      links: z.strictObject({
        github: z.url(),
        docs: z.url().optional(),
        // The artifact the card shows the Maven Central version of, as group:artifact.
        maven: z
          .string()
          .regex(
            /^[\w.-]+:[\w.-]+$/,
            "Write the Maven artifact as group:artifact",
          )
          .optional(),
        // The npm package the card shows the latest version of, by name.
      npm: z
        .string()
        .regex(/^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/, 'Write the npm package by its name')
        .optional(),
        llms: z.url().optional(),
      }),
      featured: z.boolean().default(false),
      sort: z.number().int().optional(),
    }),
});

const PROJECTS_DIR = "./src/content/projects";
const projectIds = new Set(
  readdirSync(PROJECTS_DIR)
    .filter((file) => file.endsWith(".md"))
    .map((file) => file.slice(0, -".md".length)),
);

const writing = defineCollection({
  loader: glob({ pattern: "**/index.md", base: "./src/content/writing" }),
  schema: ({ image }) =>
    z.strictObject({
      title: z.string().min(1),
      description: z.string().min(1),
      subtitle: z.string().min(1).optional(),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      kind: z.enum(["article", "note"]).default("article"),
      projects: z
        .array(reference("projects"))
        .default([])
        .superRefine((refs, ctx) => {
          for (const ref of refs) {
            if (!projectIds.has(ref.id)) {
              ctx.addIssue({
                code: "custom",
                message: `Unknown project "${ref.id}" (no ${PROJECTS_DIR}/${ref.id}.md)`,
              });
            }
          }
        }),
      canonical: z.url().optional(),
      image: image().optional(),
    }),
});

export const collections = { projects, writing };
