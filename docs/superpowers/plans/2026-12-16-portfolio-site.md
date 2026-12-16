# jwcarman.org Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A single static page at jwcarman.org listing James Carman's open-source projects by category, built with Astro and deployed on Cloudflare.

**Architecture:** Astro static output, no adapter. Projects are Markdown files in an Astro content collection validated by a zod schema; a pure `groupProjects()` function orders them for the page. The page is `.astro` components only (zero client JS); React is installed as an integration but unused until an interactive island is needed.

**Tech Stack:** Node 26, Astro 6, TypeScript (strict), `@astrojs/react`, Vitest, Playwright (pre-installed Chromium), Cloudflare Workers static assets.

**Spec:** `docs/superpowers/specs/2026-12-16-portfolio-site-design.md`

## Global Constraints

- Static output only; no `@astrojs/cloudflare` adapter, no server rendering.
- No `<script>` tags in the built `dist/index.html`.
- No UI library; plain CSS; light and dark via `prefers-color-scheme`.
- No warning suppression of any kind (`eslint-disable`, `@ts-ignore`, `@ts-expect-error`, etc.).
- No star imports (`import * as x`).
- Categories (exact ids → headings, in page order): `spring-boot` → "Spring Boot", `java` → "Java libraries", `agents` → "Agents & A2UI", `app-foundations` → "App foundations".
- Header copy: name "James Carman", tagline "Java, Spring Boot & agent tooling — open source."
- Contact links: GitHub `https://github.com/jwcarman`. LinkedIn and email: James supplies these before Task 3; if he doesn't, they are omitted (not stubbed).
- Site URL: `https://jwcarman.org`.
- Every commit message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. A project with no docs/Maven/npm link → its card shows only the links it has, with no empty or `#` anchors. (Test in Task 3.)
2. The longest pitch (accent's, ~250 chars) at a 375px viewport → wraps, no horizontal scroll. (Test in Task 3.)
3. A category with no projects → its heading is not rendered. (Test in Task 2.)
4. A typo'd category or missing `github` in a project file → `astro build` fails with the file named. (Test in Task 1.)
5. Two projects with equal or missing `sort` → stable order by name, so the page doesn't reshuffle between builds. (Test in Task 2.)

---

## File Structure

```
package.json, astro.config.mjs, tsconfig.json, vitest.config.ts, playwright.config.ts
cf.config.ts                       # Cloudflare static-assets config (Task 4)
src/content.config.ts              # projects collection + schema
src/content/projects/<slug>.md     # one file per project
src/lib/categories.ts              # CATEGORIES list (id, heading), in order
src/lib/projects.ts                # groupProjects()
src/layouts/Base.astro             # <html>, <head> meta, global CSS
src/components/Intro.astro         # name, tagline, contact links
src/components/ProjectCard.astro   # one project row
src/components/CategorySection.astro
src/pages/index.astro
src/styles/global.css
public/favicon.svg, public/og.png
tests/unit/projects.test.ts        # Vitest
tests/e2e/home.spec.ts             # Playwright against `astro preview`
tests/build/invalid-content.test.ts
README.md
```

---

### Task 1: Scaffold Astro and the validated projects collection

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`, `src/content.config.ts`, `src/lib/categories.ts`, `src/content/projects/*.md`, `tests/build/invalid-content.test.ts`

**Interfaces:**
- Produces:
  - `CATEGORIES: readonly { id: CategoryId; heading: string }[]` and `type CategoryId = 'spring-boot' | 'java' | 'agents' | 'app-foundations'` in `src/lib/categories.ts`.
  - Collection `projects` with data `{ name: string; pitch: string; category: CategoryId; language: string; links: { github: string; docs?: string; maven?: string; npm?: string }; featured: boolean (default false); sort?: number }`. Entry `id` is the file slug.

- [ ] **Step 1: Scaffold** with `npm create astro@latest -- --template minimal --typescript strict --no-install --no-git .`, then `npx astro add react --yes`, `npm i -D vitest @playwright/test`. Set `site: 'https://jwcarman.org'` in `astro.config.mjs`. Scripts: `dev`, `build` (`astro check && astro build`), `preview`, `test` (`vitest run`), `test:e2e` (`playwright test --trace off`).

- [ ] **Step 2: Write the failing build test** `tests/build/invalid-content.test.ts`:
  - `it('fails the build for an unknown category')`: copy the project to a temp dir (exclude `node_modules`, symlink it), write `src/content/projects/bad.md` with `category: springboot`, run `npx astro build`; assert non-zero exit and stderr/stdout contains `bad.md` and `category`.
  - `it('fails the build when github link is missing')`: same with a file lacking `links.github`; assert non-zero exit and output contains `github`.
  - Give each test a 120 s timeout.

- [ ] **Step 3: Run it** — `npx vitest run tests/build` — Expected: FAIL (no schema yet, build succeeds).

- [ ] **Step 4: Implement** `src/lib/categories.ts` and `src/content.config.ts` (`defineCollection` from `astro:content`, `glob({ pattern: '**/*.md', base: './src/content/projects' })` from `astro/loaders`, `z` from `astro/zod`; `category: z.enum([...])` built from `CATEGORIES`; URLs via `z.string().url()`).

- [ ] **Step 5: Seed project files** from these repos (pitch = GitHub description verbatim; `github` = `https://github.com/jwcarman/<repo>`; `docs` = the `jwcarman.github.io` URL where listed; `maven` = `https://central.sonatype.com/namespace/org.jwcarman.<repo>` only if that URL returns 200):
  - `spring-boot`: who (docs), migratory (docs), odyssey, mimeo, bolt-spring-boot
  - `java`: codec (docs), occlude (docs), bulla, accent (docs), continuum (docs), jpa-utils, specular, methodical
  - `agents`: nessy (docs), a2ui-chakra (docs, TypeScript), library-skill (Shell)
  - `app-foundations`: roux (docs, TypeScript)
  - Excluded, listed in the PR/hand-off for James to decide: netwerx, a2ui-schema-form, a2ui-surface-schema (no descriptions), forks, private repos.
  - Set `featured: true` and `sort: 1` on who, nessy, roux.

- [ ] **Step 6: Verify** — `npx vitest run tests/build` PASS, and `npm run build` succeeds with zero warnings from `astro check`.

- [ ] **Step 7: Commit** — `git add -A && git commit -m "Scaffold Astro site with validated projects collection"`

---

### Task 2: Order and group projects

**Files:**
- Create: `src/lib/projects.ts`, `tests/unit/projects.test.ts`

**Interfaces:**
- Consumes: `CATEGORIES`, `CategoryId` (Task 1); `CollectionEntry<'projects'>` from `astro:content`.
- Produces: `groupProjects(entries: ProjectLike[]): { category: { id: CategoryId; heading: string }; projects: ProjectLike[] }[]` where `ProjectLike = { id: string; data: { name: string; category: CategoryId; featured: boolean; sort?: number } & Record<string, unknown> }` (so tests don't need Astro).

- [ ] **Step 1: Write failing tests** in `tests/unit/projects.test.ts`:
  - `returns groups in CATEGORIES order` — input with `java` before `spring-boot`; `result.map(g => g.category.id)` equals `['spring-boot','java']`.
  - `omits categories with no projects` — input only `agents`; `result.length === 1`.
  - `orders featured first, then sort ascending, then name` — within one category: `{name:'b', featured:false}`, `{name:'a', featured:false}`, `{name:'z', featured:true}`, `{name:'m', featured:false, sort:1}` → names `['z','m','a','b']` (missing `sort` sorts after any number).
  - `is stable for equal keys` — two entries same featured/sort, names `'beta','alpha'` → `['alpha','beta']`.
- [ ] **Step 2: Run** `npx vitest run tests/unit` — Expected: FAIL (module not found).
- [ ] **Step 3: Implement** `groupProjects` in `src/lib/projects.ts`; comparator: featured desc, `sort ?? Infinity` asc, `name.localeCompare` asc.
- [ ] **Step 4: Run** `npx vitest run tests/unit` — Expected: PASS.
- [ ] **Step 5: Commit** — `git commit -am "Group and order projects by category"` (add new files first).

---

### Task 3: The page

**Files:**
- Create: `src/layouts/Base.astro`, `src/components/Intro.astro`, `src/components/ProjectCard.astro`, `src/components/CategorySection.astro`, `src/styles/global.css`, `public/favicon.svg`, `public/og.png` (1200×630, name + tagline on a plain background), `playwright.config.ts`, `tests/e2e/home.spec.ts`
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: `getCollection('projects')`, `groupProjects` (Task 2).
- `Base.astro` props: `{ title: string; description: string }`. Title `James Carman — Open Source`; description `Open-source Java, Spring Boot and agent tooling by James Carman.`

- [ ] **Step 1: Write failing e2e tests** `tests/e2e/home.spec.ts` (`playwright.config.ts` runs `npm run build && npm run preview` as `webServer`, port 4321):
  - `shows intro` — `h1` text `James Carman`; tagline visible; link with href `https://github.com/jwcarman`.
  - `shows categories in order` — `h2` texts equal `['Spring Boot','Java libraries','Agents & A2UI','App foundations']`.
  - `who card links` — the card containing `who` has links with hrefs `https://jwcarman.github.io/who/` and `https://github.com/jwcarman/who`.
  - `no empty links` — every `a` has a non-empty `href` that isn't `#`; a card without docs (`odyssey`) has no "Docs" link.
  - `ships no scripts` — `page.locator('script')` count is 0.
  - `head meta` — `og:title`, `og:description`, `og:image` (absolute URL starting `https://jwcarman.org/`), `link[rel=canonical]` = `https://jwcarman.org/`.
  - `no horizontal scroll at 375px` — set viewport 375×812; `document.documentElement.scrollWidth <= 375`.
  - `dark mode applies` — `page.emulateMedia({ colorScheme: 'dark' })`; body background colour differs from light mode.
- [ ] **Step 2: Run** `npm run test:e2e` — Expected: FAIL.
- [ ] **Step 3: Implement** the layout, components and CSS. Cards: name (h3), pitch, then a meta line of language and only the links present. External links get `rel="noopener"`. Use CSS custom properties for colours, switched in `@media (prefers-color-scheme: dark)`. Single column, max width ~60rem.
- [ ] **Step 4: Run** `npm run test:e2e` and `npm test` — Expected: all PASS.
- [ ] **Step 5: Screenshot** desktop (1280) and mobile (375) light/dark at deviceScaleFactor 2 into the scratchpad for James to review.
- [ ] **Step 6: Commit** — `git add -A && git commit -m "Build the portfolio page"`

---

### Task 4: Cloudflare config, README, and CI

**Files:**
- Create: `cf.config.ts` (or `wrangler.jsonc` — whichever the Astro Cloudflare deploy guide, static/no-adapter path, prescribes at execution time; check with Context7 `/withastro/docs`), `README.md`, `.github/workflows/ci.yml`

- [ ] **Step 1: Write the Cloudflare config** for static assets: worker name `jwcarman-org`, assets directory `./dist`, `compatibilityDate` = execution date. No adapter.
- [ ] **Step 2: Verify** a local dry run succeeds (`npx cf deploy --dry-run`, or the equivalent the guide names). Expected: lists `dist` assets, no upload, no errors. **Do not deploy.**
- [ ] **Step 3: CI** — `.github/workflows/ci.yml` on push/PR: `npm ci`, `npm test`, `npx playwright install --with-deps chromium`, `npm run test:e2e -- --trace off`.
- [ ] **Step 4: README** — how to add a project (copy an existing `.md`, fields table, categories list), local commands, and the go-live steps James performs: create the GitHub repo and push; in Cloudflare, Workers & Pages → Create → Import a repository → this repo, build command `npm run build`, output `dist`; add custom domain `jwcarman.org` and `www.jwcarman.org` (redirect www → apex); remove the old GoDaddy DNS records that point the apex at the GoDaddy builder.
- [ ] **Step 5: Run** `npm test && npm run test:e2e` — Expected: PASS.
- [ ] **Step 6: Commit** — `git add -A && git commit -m "Add Cloudflare config, CI and README"`

---

## Go-live (needs James, not the implementer)

Each of these publishes something, so each waits for James's explicit OK in chat:
1. Create the public GitHub repo `jwcarman/jwcarman.org` and push `main`.
2. Connect it in Cloudflare and attach the domain (dashboard; James does this).
3. Confirm https://jwcarman.org serves the new page and the GoDaddy site is gone.
