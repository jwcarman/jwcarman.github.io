# jwcarman.org

James Carman's site, served at <https://jwcarman.org>: his writing (`/writing/`) and his
open-source projects (`/projects/`). It is a static site built with [Astro](https://astro.build)
and hosted on GitHub Pages.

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
  maven: org.jwcarman.who:who-spring-boot-starter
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
| `links.docs` | no | A link is only shown when present. |
| `links.npm` | no | The npm package, by name (`"@jwcarman/a2ui-chakra"`). The card shows an npm pill with the version npm tags latest, looked up when the site builds. |
| `logo` | no | The project's own logo, as a path next to the card (`./logos/<id>.svg`). It shows beside the name; a card without one shows the name alone. |
| `links.maven` | no | The artifact as `group:artifact`. The card shows a Maven Central pill with its latest release, looked up when the site builds. |
| `featured` | no | Featured projects come first in their category and get an accent border. |
| `sort` | no | Lower numbers come first; projects without one sort by name after those with one. |

A typo in a field name or category fails the build, so a bad entry never reaches the site.
Categories and their headings live in `src/lib/categories.ts`.

## Writing

Posts live in `src/content/writing/<slug>/index.md`; the folder name is the URL
(`/writing/<slug>/`). Put images for a post in the same folder and link them relatively.

| Field | Required | Meaning |
|-------|----------|---------|
| `title` | yes | Post title. |
| `description` | yes | One or two sentences for lists, the feed and link previews. |
| `date` | yes | Publish date (`2026-12-16`), optionally with a UTC time (`2026-12-16T14:40:00Z`). The time orders posts published on the same day. A date in the future keeps the post off the site until the first rebuild after it. |
| `subtitle` | no | A line under the title on the post page. |
| `updated` | no | Date of a meaningful revision, shown on the post. |
| `kind` | no | `article` (default) or `note`, for shorter pieces; notes get a "Note" badge. |
| `projects` | no | Project slugs the post is about, e.g. `[who]`. The post links to them and their cards link back. A slug that doesn't exist fails the build. |
| `canonical` | no | Absolute URL if the post was first published elsewhere. |
| `image` | no | Relative path to a link-preview image in the post folder. |

Articles from the private writing workshop arrive as pull requests here: merging one is the
approval to publish. Short notes can be written straight in this repo.

**Link previews.** Each post gets a 1200 by 630 card with its title, drawn at build time and served at
`/og/<slug>.png` (`src/lib/og-image.ts`). A post with an `image` uses that image instead. Other pages use
`public/og.png`.

**Flagships.** Projects with `featured: true` lead the Open source page in their own Flagships
section, and appear there only, not again in their category. They are also the home page's
featured projects.

**Package versions.** The npm pill works like the Maven Central one below, reading the registry's `latest` tag; set `NPM_REGISTRY_URL=off` to skip those lookups.

**Maven Central versions.** Each build reads the latest release of every card's `links.maven`
artifact from Maven Central's `maven-metadata.xml`. If Maven Central can't be reached, the build
still succeeds: the pill shows without a version and the build log warns. Set
`MAVEN_CENTRAL_URL=off` to skip the lookups. The site rebuilds on every push and daily, and a
release can rebuild it at once with a `repository_dispatch` event of type `release-published`.

**Crawlers and agents.** `robots.txt` lets every crawler in, AI crawlers included, and points to the
sitemap. `llms.txt` (https://llmstxt.org) is built from the content on every deploy: the tagline
(`src/data/site.ts`), every published post, and every project, linking each project's own
`llms.txt` when its card sets `links.llms`.

**Analytics.** Every page loads Cloudflare Web Analytics (cookieless, no banner needed), the
site's only script. It is left out of `npm run dev` and of any build run with `ANALYTICS=off`, which
the end-to-end tests use. Stats are in the Cloudflare dashboard under Web Analytics.

**Scheduled posts.** The deploy workflow rebuilds every day at 11:17 UTC, so a post with a future
`date` appears on that day. GitHub pauses scheduled workflows in a repository with no activity for
60 days; re-enable it under Actions if that happens. To preview a scheduled post before its date,
run `npm run dev`: the dev server always shows future posts. A production build shows them only
with `INCLUDE_FUTURE_POSTS=true`.

**Look.** Colours, fonts and the glow live in `src/styles/global.css`; post body type in
`src/styles/prose.css`. Fonts are self-hosted from Fontsource packages.

**Routes.** Project docs sites are served from `jwcarman.org/<repo>/`, so no page here may use a
repo name as its first path segment. `src/data/pages-repos.json` lists those repos and
`tests/build/routes.test.ts` fails the build if a page clashes. Refresh the list when a new repo
turns on Pages:

```bash
gh api "users/jwcarman/repos?per_page=100" --paginate -q '.[] | select(.has_pages) | .name'
```

## Commands

| Command | What it does |
|---------|--------------|
| `npm run dev` | Local dev server at http://localhost:4321 |
| `npm run build` | Type-check and build to `dist/` |
| `npm test` | Unit tests and content-validation tests (Vitest) |
| `npm run test:e2e` | Builds the site and checks the page in Chromium (Playwright) |

## Hosting on GitHub Pages

This repo is the `jwcarman.github.io` user site. Every push to `main` runs the tests and, if they pass,
builds the site and deploys it to GitHub Pages (`.github/workflows/deploy.yml`). Pull requests run the
same tests (`.github/workflows/ci.yml`).

Because this is the *user* site, its custom domain is inherited by every project site on the account:
once `jwcarman.org` is set here, `jwcarman.github.io/who` is served at `jwcarman.org/who`, and the old
`github.io` URLs redirect.

One-time setup:

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
2. **DNS in Cloudflare** for `jwcarman.org`, all records **DNS only** (grey cloud) to start:
   - Delete the existing apex and `www` records that point at the GoDaddy Website Builder.
   - `A` `jwcarman.org` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `AAAA` `jwcarman.org` → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `CNAME` `www` → `jwcarman.github.io`
3. **Settings → Pages → Custom domain:** enter `jwcarman.org` and save. When the certificate is issued
   (minutes to an hour), tick **Enforce HTTPS**. GitHub redirects `www.jwcarman.org` to the apex itself.
4. Optional, once HTTPS works: switch the records to **Proxied** (orange cloud) and set Cloudflare
   **SSL/TLS → Full** so Cloudflare's caching and traffic analytics apply. Never use **Flexible**: with
   Enforce HTTPS on, it causes a redirect loop.
