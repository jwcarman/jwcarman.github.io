# jwcarman.org portfolio site — design

Date: 2026-12-16 · Status: approved

## Intent

One home on jwcarman.org for James Carman's open-source projects, replacing the
GoDaddy Website Builder placeholder that serves the domain today. The main
visitor is developers (confirmed by James) deciding whether a library is worth adopting,
so the page leads with the project catalog; the personal intro stays short.

## Goals

- A single, fast, static page at https://jwcarman.org listing the projects,
  grouped by area, each with a one-line pitch and links to its docs, source and
  package registry.
- Adding or editing a project means editing one small file in the repo.
- A bad project entry fails the build rather than shipping a broken page.
- Good link previews when the URL is shared (LinkedIn, Slack).

## Non-goals (for now)

- Blog, articles or RSS.
- A CMS editing UI (Keystatic/Decap can be layered on the same files later).
- Per-project pages; projects link out to their existing docs sites.
- Moving project docs from `jwcarman.github.io/<project>` to `jwcarman.org/<project>`.

## Anti-goals

- Shipping a client-side app (JS runtime) to render a page that never changes.
- Auto-scraping GitHub so that forks, spikes or private repos appear unchosen.

## Constraints

- Hosted on GitHub Pages as the `jwcarman.github.io` user site, so project docs
  inherit the domain (`jwcarman.org/<project>`). DNS stays at Cloudflare.
  (Changed 2026-12-16 from Cloudflare hosting, at James's request.)
- React is the component language where components are needed.
- Owner's global rules: no warning suppression, no star imports.

## Approaches considered

1. **Vite + React SPA** — familiar, but renders in the browser; search engines
   and link previews only see `index.html`. Rejected: sends an app for a static page.
2. **Next.js** — built for server rendering and many routes; overkill for one page.
3. **Hosted headless CMS (Sanity/Contentful/Tina) + static build** — polished
   editor, but adds an account, API key and a second home for content. Not
   needed while the only content is the project list.
4. **Hugo / MkDocs** — fast, but not React.
5. **Astro with content collections — chosen.** Static HTML output, Markdown
   files as the "CMS", schema-validated content, React islands where needed,
   first-class Cloudflare deployment (Cloudflare owns the Astro team since
   January 2026).

## Design

### Page

```
James Carman
Java, Spring Boot & agent tooling — open source.
[GitHub] [LinkedIn] [Email]

── Spring Boot ─────────────────────────────
 who        Identity, sign-in and permissions…   Java · Docs · GitHub · Maven
 migratory  Runs library Liquibase migrations…    Java · Docs · GitHub · Maven
 …
── Java libraries ─────── (codec, occlude, bulla, accent, continuum…)
── Agents & A2UI ──────── (nessy, a2ui-chakra, library-skill…)
── App foundations ────── (roux)
```

### Content

- One file per project: `src/content/projects/<slug>.md`.
- Frontmatter fields: `name`, `pitch` (one line), `category`, `language`,
  `links` (`docs`, `github`, `maven`, `npm` — all optional except `github`),
  optional `featured` flag, optional `sort` order. Body: optional longer blurb.
- Astro content-collection schema (zod) validates every file; a missing or
  misspelled field fails `astro build`.
- Initial entries seeded from James's public repos that have descriptions;
  forks (e.g. `website`, `spring-security`), spikes and private repos excluded.
  James curates the final list.

### Presentation

- Plain CSS, light and dark mode via `prefers-color-scheme`. No UI library.
- No client-side JavaScript on the initial version; React islands only if an
  interactive feature (e.g. category filter) is added later.
- `<head>`: title, description, canonical URL, Open Graph and Twitter card
  tags, an OG image, favicon.

### Hosting

- Repo `jwcarman/jwcarman.github.io` (the user site; the 2020 Jekyll blog was
  renamed to `jwcarman.github.io-2020-blog` and archived), branch `main`.
- Every push to `main` runs the tests, then builds with `withastro/action` and
  deploys with `actions/deploy-pages`.
- James attaches the custom domain jwcarman.org in the repo's Pages settings and
  sets the DNS records in Cloudflare; the README documents the exact records.

## Left to the builder

- Exact visual styling (type scale, spacing, colors) within the plain-CSS,
  light/dark constraint.
- Category names and ordering, and the seed list of projects, for James to
  review before going live.
