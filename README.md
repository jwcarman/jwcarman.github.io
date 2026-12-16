# jwcarman.org

The portfolio of James Carman's open-source projects, served at <https://jwcarman.org>.
It is a single static page built with [Astro](https://astro.build) and hosted on Cloudflare.

## Adding or changing a project

Each project is one Markdown file in `src/content/projects/`. Copy an existing one and edit it:

```markdown
---
name: who
pitch: "One sentence on what it does."
category: spring-boot
language: Java
links:
  github: https://github.com/jwcarman/who
  docs: https://jwcarman.github.io/who/
  maven: https://central.sonatype.com/namespace/org.jwcarman.who
featured: true
sort: 1
---
```

| Field | Required | Notes |
|-------|----------|-------|
| `name` | yes | Shown as the card title. |
| `pitch` | yes | One line; quote it if it contains a colon. |
| `category` | yes | One of `spring-boot`, `java`, `agents`, `app-foundations`. |
| `language` | yes | Shown as a tag. |
| `links.github` | yes | |
| `links.docs`, `links.maven`, `links.npm` | no | A link is only shown when present. |
| `featured` | no | Featured projects come first in their category and get an accent border. |
| `sort` | no | Lower numbers come first; projects without one sort by name after those with one. |

A typo in a field name or category fails the build, so a bad entry never reaches the site.
Categories and their headings live in `src/lib/categories.ts`.

## Commands

| Command | What it does |
|---------|--------------|
| `npm run dev` | Local dev server at http://localhost:4321 |
| `npm run build` | Type-check and build to `dist/` |
| `npm test` | Unit tests and content-validation tests (Vitest) |
| `npm run test:e2e` | Builds the site and checks the page in Chromium (Playwright) |
| `npm run deploy` | Deploys `dist/` to Cloudflare from your machine (needs `npx cf login`) |

## Hosting on Cloudflare

The site is an assets-only Cloudflare Worker named `jwcarman-org` (see `cloudflare.config.ts`); there is
no server code.

One-time setup in the Cloudflare dashboard:

1. **Workers & Pages → Create application → Import a repository**, and pick `jwcarman/jwcarman.org`.
2. Production branch: `main`.
   Build command: `npm run build`.
   Deploy command: `npx cf deploy dist`.
3. Save and deploy, then open the `workers.dev` preview URL and check the page.
4. **Settings → Domains & Routes → Add → Custom domain**: add `jwcarman.org` and `www.jwcarman.org`.
   Remove the old DNS records that point the domain at the GoDaddy Website Builder when Cloudflare asks.
5. Redirect `www` to the apex with a **Rules → Redirect Rules** rule
   (`www.jwcarman.org/*` → `https://jwcarman.org/${1}`, 301).

After that, every push to `main` deploys, and other branches get preview URLs.
