# Writing, Home and Aurora Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn jwcarman.org into a writing + open-source site: a `writing` collection with post pages and RSS, a new home page, the catalog moved to `/projects/`, and the "Aurora" redesign.

**Architecture:** Astro 7 static site (existing). New `writing` content collection (folder per post) validated by zod and cross-referenced to `projects`. Pure helpers in `src/lib/writing.ts` decide visibility, order, reading time and project links; pages are `.astro` components with zero client JS. One shared layout carries the Aurora look, header nav and footer.

**Tech Stack:** Astro 7, TypeScript strict, zod 4 (`astro/zod`), `@astrojs/rss`, `@astrojs/sitemap`, Fontsource (`@fontsource-variable/unbounded`, `@fontsource-variable/figtree`, `@fontsource-variable/newsreader`), Vitest, Playwright, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-16-writing-and-home-design.md` (mockup: `docs/superpowers/specs/assets/aurora-mockup.html` and `c2-aurora-blue-{light,dark}.png`)

## Global Constraints

- No client-side `<script>` on any page (the existing "ships no scripts" test extends to every route).
- Light/dark via `prefers-color-scheme` only; no toggle. AA contrast in both. No horizontal scroll at 375px on any route.
- Glow motion only in the hero; static under `prefers-reduced-motion: reduce`.
- Fonts self-hosted via Fontsource, latin subset; total font payload for the home page ≤ 150 KB. No third-party requests.
- Colors — light: bg `#F7F6FF`, ink `#1A1530`, muted `#5B5675`; dark: bg `#0D0A1C`, ink `#EEEAFF`, muted `#A8A2C8`; glow `#7B5CFF`, `#00B8A9`, `#3D6BFF`.
- Type — Unbounded (display), Figtree (UI/body), Newsreader (post body, ~70ch).
- Route prefixes: `/writing/`, `/projects/`, `/writing/rss.xml`, `/sitemap-index.xml`. Must not equal any Pages-enabled repo name.
- No warning suppression, no star imports. `astro check` must report 0 errors / 0 warnings / 0 hints.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. A post whose `projects` names a slug that doesn't exist → build fails naming the post. (Task 1 build test.)
2. A post dated tomorrow → absent from `/writing/`, home and RSS in a normal build; present when `INCLUDE_FUTURE_POSTS=true`. (Task 1 unit + Task 5 e2e.)
3. A post with a long unbroken code line or wide table at 375px → the code block scrolls, the page doesn't. (Task 3 e2e with a fixture post.)
4. A project with 0, 1 and 4+ posts → card shows nothing / one link / three newest. (Task 1 unit, Task 3 e2e.)
5. Every existing `jwcarman.org/<project>/` docs URL still resolves after the deploy (no route collision). (Task 5 test against `src/data/pages-repos.json`.)

---

## File Structure

```
src/content.config.ts                 # + writing collection
src/content/writing/<slug>/index.md   # posts (+ images/)
src/lib/writing.ts                    # visibility, sort, reading time, posts-for-project
src/data/pages-repos.json             # repo names with Pages (collision check)
src/assets/avatar.png                 # James's GitHub avatar
src/styles/global.css                 # Aurora tokens, base, nav, cards
src/styles/prose.css                  # post body typography
src/layouts/Base.astro                # head/meta, header nav, footer, glow band
src/components/Hero.astro             # home hero with aurora
src/components/PostCard.astro         # post in lists (lead + normal variants)
src/components/ProjectCard.astro      # existing, restyled, + "Writing about"
src/components/CategorySection.astro  # existing
src/pages/index.astro                 # home
src/pages/projects/index.astro        # catalog (moved)
src/pages/writing/index.astro         # all posts
src/pages/writing/[...slug].astro     # post page
src/pages/writing/rss.xml.ts          # feed
tests/unit/writing.test.ts
tests/build/invalid-content.test.ts   # + writing cases
tests/build/routes.test.ts            # collision check
tests/e2e/{home,projects,writing}.spec.ts
tests/fixtures/                        # fixture posts copied in by tests only
.github/workflows/deploy.yml           # + daily schedule
```

---

### Task 1: Writing collection and helpers

**Files:** Modify `src/content.config.ts`, `tests/build/invalid-content.test.ts`. Create `src/lib/writing.ts`, `tests/unit/writing.test.ts`.

**Interfaces:**
- Produces: collection `writing`: `{ title: string; description: string; subtitle?: string; date: Date; updated?: Date; kind: 'article' | 'note' (default 'article'); projects: CollectionReference<'projects'>[] (default []); canonical?: string (url); image?: ImageMetadata }` — `z.strictObject`, loader `glob({ pattern: '**/index.md', base: './src/content/writing' })`; entry id = folder name.
- Produces in `src/lib/writing.ts`:
  - `type PostLike = { id: string; data: { title: string; date: Date; projects: { id: string }[] } }`
  - `isVisible(date: Date, now: Date, includeFuture: boolean): boolean` — true when `includeFuture` or `date <= now`.
  - `newestFirst<P extends PostLike>(posts: readonly P[]): P[]` — by `date` desc, then `title` asc (`localeCompare(…, 'en')`).
  - `visiblePosts<P extends PostLike>(posts: readonly P[], now?: Date): P[]` — `isVisible` with `includeFuture = import.meta.env.INCLUDE_FUTURE_POSTS === 'true'`, then `newestFirst`.
  - `postsAbout<P extends PostLike>(posts: readonly P[], projectId: string, limit = 3): P[]` — already-sorted input, filtered by project, first `limit`.
  - `readingMinutes(markdown: string): number` — `Math.max(1, Math.ceil(words / 230))`, words = whitespace-separated tokens after stripping fenced code blocks.

- [ ] **Step 1: Failing unit tests** `tests/unit/writing.test.ts`: `isVisible` (past true; future false; future + includeFuture true; exactly now true); `newestFirst` (dates desc; same date → title asc); `postsAbout` (0 matches → []; 4 matches → newest 3); `readingMinutes` (460 words → 2; 1 word → 1; fenced code block of 1000 words ignored → 1).
- [ ] **Step 2: Failing build tests** in `invalid-content.test.ts` (reuse `buildWithProjectFile`, generalise to `buildWithFile(relPath, contents)`): post with `projects: [nosuchproject]` → non-zero exit, output contains `nosuchproject`; post missing `description` → non-zero, contains `description`.
- [ ] **Step 3: Run** `npm test` — Expected: FAIL (module missing; builds succeed).
- [ ] **Step 4: Implement** the collection (`reference('projects')`, `image()` via the schema function form) and helpers.
- [ ] **Step 5: Run** `npm test` and `npm run build` — Expected: PASS; 0/0/0 from `astro check`. Confirm a scratch `welcome/index.md` gets id `welcome` (delete it after).
- [ ] **Step 6: Commit** "Add writing collection and helpers".

---

### Task 2: Aurora layout, fonts and the catalog at /projects/

**Files:** Create `src/styles/prose.css`, `src/assets/avatar.png` (from `https://github.com/jwcarman.png?size=460`), `src/pages/projects/index.astro`, `tests/e2e/projects.spec.ts`. Modify `src/layouts/Base.astro`, `src/styles/global.css`, `src/components/ProjectCard.astro`, `src/components/CategorySection.astro`, `package.json` (Fontsource deps), `src/content/projects/*.md` (docs links → `https://jwcarman.org/<p>/`). Move catalog assertions from `tests/e2e/home.spec.ts` to `projects.spec.ts`.

**Interfaces:**
- `Base.astro` props: `{ title: string; description: string; image?: string (absolute URL); glow?: 'hero' | 'band' (default 'band'); type?: 'website' | 'article' }`. Renders header nav (home link "jwcarman", "Writing" → `/writing/`, "Open source" → `/projects/`, "RSS" → `/writing/rss.xml`), `<link rel="alternate" type="application/rss+xml" href="/writing/rss.xml">`, footer (GitHub, RSS, ©), and `aria-current="page"` on the active nav link.
- `ProjectCard.astro` props: `{ project: CollectionEntry<'projects'>; posts?: CollectionEntry<'writing'>[] }` — renders "Writing about {name}" list when `posts` non-empty; card root has `id={project.id}`.

- [ ] **Step 1: Failing e2e** `projects.spec.ts`: everything the old home spec asserted for the catalog, at `/projects/` (h1 "Open source"; h2 order; who card links; odyssey has no Docs; no empty links; no scripts; 375px no scroll); new: `nav a[aria-current="page"]` text is "Open source"; who card docs href is `https://jwcarman.org/who/`; `#who` exists.
- [ ] **Step 2: Run** `npm run test:e2e` — Expected: FAIL (no `/projects/`).
- [ ] **Step 3: Implement** layout, tokens from Global Constraints, glass nav, cards, glow band, Fontsource imports (latin subsets only), the moved page, and the docs-link update. Match the mockup's look.
- [ ] **Step 4: Run** `npm test && npm run test:e2e` — Expected: projects spec PASS (home spec may fail until Task 4; mark the old catalog-at-home tests removed in this step, not skipped).
- [ ] **Step 5: Screenshot** `/projects/` light/dark at 1280 and 375 into the scratchpad and compare with the mockup; fix what doesn't match.
- [ ] **Step 6: Commit** "Aurora layout and the catalog at /projects/".

---

### Task 3: Writing index and post pages

**Files:** Create `src/pages/writing/index.astro`, `src/pages/writing/[...slug].astro`, `src/components/PostCard.astro`, `tests/e2e/writing.spec.ts`, `tests/fixtures/writing/fixture-wide/index.md` (long code line, wide table, `projects: [who]`), plus fixture posts used by tests. Modify `src/pages/projects/index.astro` (pass `postsAbout`).

**Interfaces:**
- `PostCard.astro` props: `{ post: CollectionEntry<'writing'>; lead?: boolean }` — title, date (`MMMM d, yyyy`, en-US), description, "Note" badge when `kind === 'note'`.
- Post page shows: h1 title, subtitle, avatar byline "James Carman", date, "Updated …" when set, "N min read", "About: who" links to `/projects/#who`, body in `.prose`, previous/next links (older/newer), canonical = `canonical ?? own URL`, `og:type` article, OG image = post `image` or `/og.png`.
- Test fixtures: e2e runs against a build with `INCLUDE_FUTURE_POSTS=true` and fixtures copied into `src/content/writing/` by the Playwright `webServer` command into a temp copy of the project (same approach as `buildWithFile`), so fixtures never ship.

- [ ] **Step 1: Failing e2e** `writing.spec.ts`: `/writing/` lists posts newest first (h2/h3 order matches fixture dates); the note shows a "Note" badge; post page has h1, "min read", byline with avatar `img[alt="James Carman"]`; `fixture-wide` at 375px: `scrollWidth <= 375` while its `pre` has `scrollWidth > clientWidth`; "About: who" href `/projects/#who`; `/projects/` who card lists the fixture title under "Writing about who"; canonical on a post equals `https://jwcarman.org/writing/<slug>/`; no scripts on either page.
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement** pages, `prose.css` (Newsreader body, ~70ch, Shiki dual theme `github-light`/`github-dark` via `markdown.shikiConfig.themes` + CSS variables, `pre { overflow-x: auto }`, tables in a scroll wrapper or `display:block; overflow-x:auto`, images `max-width:100%`).
- [ ] **Step 4: Run** `npm test && npm run test:e2e` — Expected: PASS.
- [ ] **Step 5: Screenshot** a post page light/dark, 1280 and 375; fix readability issues.
- [ ] **Step 6: Commit** "Writing index and post pages".

---

### Task 4: Home page

**Files:** Create `src/components/Hero.astro`. Rewrite `src/pages/index.astro`, `tests/e2e/home.spec.ts`. Regenerate `public/og.png` in the Aurora style (1200×630, name + tagline on glow).

**Interfaces:** Hero copy: name "James Carman"; tagline (spec placeholder, James to confirm) "I write about software, agents and the judgement around them, and I build open-source tools for Java and AI agents."; buttons "Read the writing" → `/writing/`, "See the projects" → `/projects/`.

- [ ] **Step 1: Failing e2e** `home.spec.ts`: h1 "James Carman"; avatar `img[alt="James Carman"]` visible; buttons' hrefs; "Latest writing" section shows ≤ 5 posts, first is the newest and is the lead card; "Featured projects" shows exactly the `featured: true` projects (who, nessy, roux) with link to `/projects/`; meta/canonical/OG tests from the old spec; no scripts; 375px no scroll; dark background differs; under `reducedMotion: 'reduce'` the glow element's computed `animation-name` is `none`.
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement** the hero (CSS-only drifting glow keyframes, static under reduced motion), latest writing, featured projects, new `og.png`.
- [ ] **Step 4: Run** `npm test && npm run test:e2e` — Expected: PASS. Measure font bytes requested on `/` with Playwright (`page.on('response')`, sum `font/*`) ≤ 150 KB; add this as a test.
- [ ] **Step 5: Screenshot** home light/dark, 1280/375; compare with the mockup.
- [ ] **Step 6: Commit** "New home page with Aurora hero".

---

### Task 5: Feed, sitemap, route safety, scheduled publishing, docs

**Files:** Create `src/pages/writing/rss.xml.ts`, `src/data/pages-repos.json`, `tests/build/routes.test.ts`. Modify `astro.config.mjs` (`@astrojs/sitemap`), `.github/workflows/deploy.yml`, `.github/workflows/ci.yml`, `README.md`, `tests/e2e/writing.spec.ts`.

- [ ] **Step 1: Failing tests:**
  - e2e: `/writing/rss.xml` is valid XML whose first `<item><link>` is the newest visible post's absolute URL and includes `<content:encoded>`; `/sitemap-index.xml` exists and the sitemap lists `/writing/` and `/projects/`; in a build **without** `INCLUDE_FUTURE_POSTS` a future fixture post is absent from `/writing/`, home and RSS (run one extra Playwright project against a second build on port 4322).
  - build: `routes.test.ts` reads `src/data/pages-repos.json` (array of repo names: who, migratory, codec, occlude, accent, continuum, nessy, roux, a2ui-chakra, substrate — refresh with `gh api` at execution time) and the top-level entries of `dist/` after a build; fails if any name is in both.
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement** RSS (full content via `render` → `experimental_AstroContainer` or `sanitize-html` of the Markdown body per current `@astrojs/rss` docs), sitemap, the routes check. Deploy workflow: add `schedule: - cron: '17 11 * * *'` (daily, off the hour). CI workflow: set `INCLUDE_FUTURE_POSTS: 'true'` for the e2e job only.
- [ ] **Step 4: README:** how to write a note (folder, fields table incl. `kind`, `projects`, `subtitle`, `image`), how a workshop article arrives (PR from the publish step, merge = approve), future-dated posts, and the Aurora color/font tokens location.
- [ ] **Step 5: Run** `npm test && npm run test:e2e` — Expected: PASS.
- [ ] **Step 6: Commit** "RSS, sitemap, route safety and scheduled publishing".

---

### Task 6: Launch post (draft for James's approval)

**Files:** Create `src/content/writing/welcome/index.md`.

- [ ] **Step 1: Draft** `kind: note`, title "Welcome to my world" (James may retitle), description one sentence, `date: 2026-12-16`, `projects: []`. Body ~300–450 words in James's voice: what the site is (writing published here first; open-source projects), why he moved his writing home (owning his work; Medium becomes optional), where to start (two or three articles once published, three featured projects, RSS). Follow `writing-portfolio/CLAUDE.md` voice rules and `editorial/AI-TELLS.md` — no em-dashes. Do not invent facts about his career; only what this conversation established.
- [ ] **Step 2: Run** `npm test && npm run test:e2e` — Expected: PASS with the real post present.
- [ ] **Step 3: Commit** "Draft launch post (for James's approval)". The PR description flags that the post must be approved, and whether the editorial room ran, before merge.

---

## Delivery

Work on branch `writing-and-home`. Push and open a PR against `main` only after James answers the launch-post question; merging deploys.
