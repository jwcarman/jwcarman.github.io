# jwcarman.org

The portfolio of James Carman's open-source projects, served at <https://jwcarman.org>.
It is a single static page built with [Astro](https://astro.build) and hosted on GitHub Pages.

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
