# jwcarman.org: writing + open source — design

Date: 2026-12-16 · Status: approved ("make it so"), look chosen from mockups
Builds on: `2026-12-16-portfolio-site-design.md` (the live project catalog)

## Intent

jwcarman.org becomes James Carman's one home on the web, with two halves:

- **Writing** — a blog for everything he writes: full articles from his
  editorial process, lighter posts, and posts about his own projects. The site
  is the canonical, original home of his writing; he owns it.
- **Open source** — the project catalog that is live today.

The private `writing-portfolio` repo stays the workshop where pieces are
researched, drafted and edited. Only final, approved versions reach the site.
Medium becomes optional: a later mirror that credits jwcarman.org as original.

## Goals

- Publish an approved article from `writing-portfolio` to the site in one step,
  with James's approval as an explicit, recorded act.
- Write lighter posts directly in the site repo with no workshop ceremony.
- A post can name the projects it is about; the project and the post link to
  each other.
- Readers can subscribe (RSS) and find everything (writing index, sitemap).
- Visitors landing on `/` see both halves without clicking.

## Non-goals (v1)

- Importing older writing (Medium, the defunct Callibrity blog, the 2020 Jekyll
  blog in `jwcarman.github.io-2020-blog`). Planned as a later phase.
- Syncing to Medium or LinkedIn automation. Later phase.
- Topic tags, search, comments, newsletter/email signup, analytics.
- Drafts on the live site. Unfinished lighter posts live on a branch.

## Anti-goals

- Anything from `writing-portfolio` other than an approved article and its
  images reaching the public site repo (no `notes.md`, `linkedin.md`, drafts,
  `weekly/`, `editorial/`). The writing repo stays private.
- A piece going live without James merging it.
- Breaking existing URLs: `jwcarman.org/<project>/` docs sites must keep
  working, so site routes must never collide with a project repo name.

## Constraints

- Static Astro 7 site on GitHub Pages (repo `jwcarman/jwcarman.github.io`,
  deploys on push to `main` after tests pass). No server, no client JS on
  content pages unless a feature truly needs it.
- Route prefixes `/writing` and `/projects` must not match any repo name under
  `jwcarman` (they don't today; the build should check — see below).
- James's code rules: no warning suppression, no star imports.
- Existing quality bar holds: zod-validated content, build fails on bad data,
  Vitest + Playwright tests, light/dark, mobile-safe, AA contrast.

## Approaches considered (for getting articles from the workshop to the site)

1. **Copy on approval via pull request — chosen.** A publish step in
   `writing-portfolio` copies one finished article (and its images) into the
   site repo on a branch and opens a PR. Merging the PR is the approval; the
   site deploys on merge. Lighter posts are written directly in the site repo.
   One place holds all published writing, no secrets, a full record of what went
   live when. Cost: the published text is a copy, so later edits are re-published
   or made in the site repo.
2. **Site build reads the private repo.** Articles flagged `status: published`
   are pulled at build time with a stored token. Single source, but needs a
   secret, cross-repo rebuild triggers, two content sources, and approval is a
   flag flip rather than a reviewed merge. Rejected.
3. **Make `writing-portfolio` public.** Exposes notes, drafts, idea slates and
   editorial memory. Rejected (anti-goal).

## Design

### Information architecture

| Route | Contents |
|-------|----------|
| `/` | Intro (name, one line, profile links); **Latest writing** (5 newest posts, title + date + description, "All writing →"); **Featured projects** (cards with `featured: true`, "All projects →"). |
| `/writing/` | All posts, newest first: title, date, description, kind badge for notes. |
| `/writing/<slug>/` | The post: title, date (and "updated" date if set), reading time, body, related projects ("This post is about: who"), previous/next links. |
| `/writing/rss.xml` | RSS 2.0 feed of all posts, full content. Linked via `<link rel="alternate">` on every page. |
| `/projects/` | The current catalog, moved from `/`. Cards gain "Posts about this →" when a post names the project. |
| `/sitemap-index.xml` | Generated sitemap. |

Site header on every page: name (links home), "Writing", "Open source"
(`/projects/`). Footer: GitHub link, RSS link, copyright.

The intro tagline broadens from project-only to cover writing as well; exact
copy is James's call (builder ships a placeholder he edits — see Open questions).

### Writing content

One collection, `writing`, at `src/content/writing/<slug>/index.md` (folder per
post so images sit beside the text and use Astro image optimization). Schema
(zod, strict — unknown keys fail the build):

| Field | Required | Notes |
|-------|----------|-------|
| `title` | yes | |
| `description` | yes | One or two sentences; used on lists, meta description, OG, RSS. |
| `date` | yes | Publish date. Posts dated in the future are excluded from the build; a daily scheduled deploy publishes them on their date. CI builds include future posts so they can be reviewed. |
| `updated` | no | Shown when set. |
| `subtitle` | no | Shown under the title on the post page. |
| `kind` | no | `article` (default) or `note` (lighter post). Notes get a small "Note" badge; otherwise identical. |
| `projects` | no | List of project slugs; validated as references to the `projects` collection (a typo fails the build). |
| `canonical` | no | Absolute URL, only for pieces whose original lives elsewhere (future imports). Defaults to the post's own URL. |
| `image` | no | Social preview image (relative path in the post folder); falls back to the site `og.png`. |

The slug is the folder name and is permanent. Slugs equal to a project repo
name are fine (they live under `/writing/`).

Markdown features: headings, links, images, code blocks with syntax
highlighting (Astro's built-in Shiki, light + dark themes), tables, footnotes,
blockquotes. No MDX in v1.

### Reading experience

A comfortable reading column (~70ch), larger body size than the catalog, clear
heading scale, readable code blocks that scroll horizontally on mobile rather
than overflow the page, images max-width 100%. Same palette and light/dark
behaviour as the existing site. Exact typography is the builder's call within
those constraints.

### Publishing from `writing-portfolio` (the workshop)

A publish step lives in `writing-portfolio` and runs after the editorial ship
gate, only on James's instruction ("publish <slug>").

1. Reads `<slug>/article.md`. Field mapping (the workshop's front-matter is
   inconsistent today; this is the contract going forward):
   - `title` → `title`.
   - `description` ← first of `description`, `meta_description`, `dek`, `subtitle`.
   - `subtitle` → optional `subtitle` on the site (shown under the title).
   - `date` ← `publish_date` if it is a real date, otherwise today; the step
     writes the chosen date back to the workshop article.
   - `projects`, `kind`, `updated` pass through.
   - Everything else (`status`, `venue`, `series`, `target`, `pattern`,
     `seo_title`, …) is dropped. The leading `# Title` heading in the body is
     removed (the page renders the title). Articles with no front-matter, or
     missing a title or description source, stop with a clear message.
2. Copies `article.md` → `src/content/writing/<slug>/index.md` and any files
   referenced from `<slug>/images/` → `src/content/writing/<slug>/images/`.
   Nothing else in the folder is copied. Files starting with `_` (e.g.
   `_preview.png`) are skipped unless referenced.
3. In a clone of `jwcarman/jwcarman.github.io`: branch `publish/<slug>`,
   commit, push, open a PR titled "Publish: <title>". Re-publishing an existing
   slug produces a PR that updates it.
4. Runs the site's tests locally before pushing and reports the PR link.
5. When James merges, the site deploys. The piece's STATUS phase becomes
   `Shipped` and `canonical_url` is set to `https://jwcarman.org/writing/<slug>/`
   (either by the step after merge, or by James; builder's call).

The step is a script (e.g. `editorial/publish.py`, Python, stdlib + `gh`) plus a
short section in `writing-portfolio/CLAUDE.md`. Updating that CLAUDE.md also
changes the settled publishing model: jwcarman.org is canonical; LinkedIn
promos link to jwcarman.org; Medium is an optional later mirror.

### Lighter posts

Written directly in the site repo: add `src/content/writing/<slug>/index.md`
with `kind: note`. James can push to `main` or open a PR; either way the tests
gate the deploy. README documents both paths.

### Project ↔ post links

`projects: [who]` on a post renders "About: who" under the post title, linking
to the project's card on `/projects/#who`. Each project card lists up to three
of the newest posts that name it ("Writing about who"), newest first, linking to
each post; a card with no posts shows nothing extra.

### Route collision check

A build-time test fails if any top-level route segment the site generates
(`writing`, `projects`, `rss.xml`, etc.) equals the name of a public repo under
`jwcarman` that has GitHub Pages enabled. The list of such repos is a checked-in
file (`src/data/pages-repos.json`) refreshed by hand; the test reads that file,
so the build needs no network access.

### Visual redesign: "Aurora" (chosen by James from mockups)

James picked direction C, "Aurora", without pink. Reference mockup:
`docs/superpowers/specs/assets/c2-aurora-blue-{light,dark}.png`, from
`docs/superpowers/specs/assets/aurora-mockup.html`.

- **Hero:** a soft, blurred glow of three color fields (violet `#7B5CFF`, teal
  `#00B8A9`, blue `#3D6BFF`) behind a centered avatar with a gradient ring, the
  name in a wide display face, the one-line intro, and two buttons ("Read the
  writing", "See the projects"). The glow drifts slowly; it is static under
  `prefers-reduced-motion`. The glow appears only in the hero (home) and as a
  faint band at the top of other pages.
- **Glass:** the top nav is a translucent rounded bar over the glow.
- **Cards:** posts and projects are rounded cards on a soft surface; the newest
  post is a large lead card.
- **Type:** Unbounded (display: name, page titles, section headings) and
  Figtree (UI and body); post bodies use a reading serif (Newsreader) at ~70ch.
  Fonts self-hosted via Fontsource, latin subset only.
- **Light:** background `#F7F6FF`, ink `#1A1530`, muted `#5B5675`.
  **Dark:** background `#0D0A1C`, ink `#EEEAFF`, muted `#A8A2C8`. Switches with
  the system setting (`prefers-color-scheme`), no toggle.

Non-negotiables: AA contrast in both modes, mobile-safe at 375px, no client JS
needed to read anything, no web-font payload over ~150 KB, no third-party
requests.

James's usual avatar (his GitHub profile picture) appears in the intro and as
the author byline on posts. It is downloaded once and committed as
`src/assets/avatar.png` (served optimized by Astro, not hot-linked from
GitHub), so James can replace the file to change it.

### Launch post

The first post is a "welcome to my world" announcement of the new site,
`kind: note`, written in James's voice per the rules in
`writing-portfolio/CLAUDE.md` and `editorial/AI-TELLS.md` (notably: no
em-dashes). It says what the site is (his writing, now published here first,
and his open-source work), why he moved his writing home, and where to start
(a few projects, RSS). James approves the text in the PR; nothing ships
unapproved.

### Carried over from the catalog

- The 10 project files' `docs` links move from `jwcarman.github.io/<p>/` to
  `jwcarman.org/<p>/`.
- Existing catalog tests move with the catalog to `/projects/`; the home page
  gets new tests.

## Delivery order

Two plans, in this order:

1. **Site** (this repo): IA, writing collection, post pages, RSS, sitemap, home
   page, project↔post links, collision check, the redesign, and the launch post
   (James approves its text before merge).
2. **Publish step** (`writing-portfolio`): script + CLAUDE.md update, tested by
   publishing one real article James picks.

## Left to the builder

- Typography and spacing for the reading column.
- Reading-time calculation (words / 230, rounded up).
- RSS/sitemap via the official `@astrojs/rss` and `@astrojs/sitemap`.
- Exact wording of section headings and the "All writing →" style links.

## Builder-check calls (made by Claude; James can override)

- Field mapping and H1 stripping for the publish step: as above.
- Future-dated posts: daily scheduled deploy (cron) plus future posts visible
  in PR builds.

## Open questions for James

- Intro tagline covering both halves (placeholder: "Software, agents and the
  judgement around them — writing and open source.").
- Which article to publish first to exercise the pipeline.
- (Plan 2) Already-published pieces: may the publish step bring over articles
  whose original is on Medium (keeping `canonical` → Medium) or on the defunct
  Callibrity blog (jwcarman.org becomes canonical)? Until decided, the step
  refuses articles whose `canonical_url` points elsewhere.
- Does the launch post go through the full editorial room, or is it opted out?
  `writing-portfolio/CLAUDE.md` requires the room unless James opts out.
