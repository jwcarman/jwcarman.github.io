# Release Announcements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every release of James's carded projects appears on jwcarman.org automatically, and feature releases and new projects get a drafted write-up as a pull request.

**Architecture:** A `releases` content collection (one Markdown record per release) feeds project cards, a `/releases/` page and a releases feed. An hourly GitHub Actions workflow runs a Node script that polls GitHub, commits new records to `main`, deploys, and opens draft write-up pull requests. All decisions live in pure TypeScript modules under `scripts/releases/`, unit-tested; the script's I/O (GitHub REST, Claude API, git, `gh`) is a thin shell around them.

**Tech Stack:** Astro 7, Zod 4, Node 24 (runs `.ts` directly via type stripping), Vitest, Playwright, GitHub Actions, `gh` CLI, Anthropic Messages API (`fetch`, no SDK).

**Spec:** `docs/superpowers/specs/2026-12-16-release-announcements-design.md`

## Global Constraints

- No change to any project repo or to the `cutting-oss-release` skill.
- Records commit straight to `main`; write-ups only ever arrive as pull requests. Nothing publishes a write-up without a merge.
- Drafts only for releases published after `draftsAfter` in `src/data/releases-config.json`; the first run backfills records only.
- `ignore` list in the same file: `["aoc-utils", "netwerx"]`.
- No model identifier and no API key committed: `ANTHROPIC_API_KEY` secret and `ANNOUNCE_MODEL` variable, read from the environment. Without the key, drafts use a template.
- Drafted text follows the house voice rules: first person, active voice, Oxford commas, no em-dashes or en-dashes, no hype vocabulary, no claims beyond the release notes, README and card.
- Releases stay out of "Latest writing" and the writing feed; only merged write-ups appear there.
- Existing rules hold: no client JS, AA contrast, 375px-safe, `astro check` 0/0/0, no warning suppression, no star imports. Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. A release tagged `v0.21.1` and one tagged `0.26.0` → records named by version without the `v`, both sorted correctly by semver within a project. (Task 2 unit.)
2. A minor release whose notes are a plain bullet list (a2ui-chakra v0.6.0) → drafted; a minor with only `### Changed` (roux v0.21.0) → not drafted; `<!-- no-announce -->` beats everything. (Task 2 unit, using those real bodies as fixtures.)
3. The poller runs twice in a row, or after James closed a draft → no duplicate records, no second pull request. (Task 2 unit, Task 4 dry run.)
4. A release body containing `---`, `<script>` or front-matter-looking text → stored safely and rendered as text on `/releases/`, not executed. (Task 1 e2e fixture.)
5. GitHub API pagination: a project with more than 30 releases (roux has 28, who 27, growing) → all recorded. (Task 3 unit on the paginator with a fake fetch.)

---

### Task 1: Releases collection, new cards, Releases page and feed

**Files:** Modify `src/content.config.ts`, `src/components/ProjectCard.astro`, `src/layouts/Base.astro` (footer link), `README.md`. Create `src/content/projects/{substrate,a2ui-surface-schema,a2ui-schema-form}.md`, `src/lib/releases.ts`, `src/pages/releases/index.astro`, `src/pages/releases/rss.xml.ts`, `tests/unit/releases.test.ts`, `tests/e2e/releases.spec.ts`, fixtures `tests/fixtures/releases/who/{0.25.0,0.26.0}.md`, `tests/fixtures/releases/roux/0.21.1.md` (body with `---`, `<script>alert(1)</script>`).

**Interfaces:**
- Collection `releases`: loader `glob({ pattern: '**/*.md', base: './src/content/releases' })`, `z.strictObject({ repo: z.string(), version: z.string(), tag: z.string(), date: z.coerce.date(), url: z.url() })`, `repo` validated against project ids like `writing.projects`. Body = release notes Markdown.
- `src/lib/releases.ts`: `compareVersions(a: string, b: string): number` (semver, numeric, prerelease after nothing); `latestByProject<R extends ReleaseLike>(releases: readonly R[]): Map<string, R>`; `newestFirst` by date then version; `summaryOf(markdown: string): string` (first non-heading paragraph or bullet, plain text, ≤ 200 chars).
- `ProjectCard` gains `release?: CollectionEntry<'releases'>` → line "v{version} · {formatDate(date)}" linking to `url`, plus "All releases" → `/releases/#{repo}`.
- `/releases/`: h1 "Releases", grouped by month (h2 "December 2026"), entries `article id="{repo}-{version}"` with project name, version, date, `summaryOf`, "Release notes" link to GitHub, and a "Write-up" link when a writing post has `projects: [repo]` and the same `date`. Anchors `id="{repo}"` on the first entry of each project.
- `/releases/rss.xml`: title "James Carman: releases", items "{name} {version}", link = GitHub release URL, content = rendered notes via the same container + `absolutizeUrls` path as the writing feed.
- e2e servers copy `tests/fixtures/releases` the same way as writing fixtures.

- [ ] **Step 1: Failing unit tests** — `compareVersions('0.10.0','0.9.0') > 0`, `('1.0.0','1.0.0-rc.1') > 0`, `('v0.21.1','0.21.0') > 0` after normalising; `latestByProject` picks 0.26.0 over 0.25.0; `summaryOf('### Added\n\n- `resend()` sends again.')` → "resend() sends again."
- [ ] **Step 2: Failing e2e** — `/releases/` h1 and a month h2; who 0.26.0 listed before 0.25.0; roux entry shows the `<script>` text literally and `page.on('dialog')` never fires; `/projects/` who card shows "v0.26.0" linking to the fixture URL and "All releases"; `/releases/rss.xml` first item title "who 0.26.0" (or newest fixture); footer links "Releases"; no scripts; 375px no scroll; nav unchanged (Writing, Open source).
- [ ] **Step 3: Failing build test** — a release record with `repo: nosuch` fails the build naming it.
- [ ] **Step 4: Run** `npm test && npm run test:e2e` — Expected: FAIL for the reasons above.
- [ ] **Step 5: Implement** the collection, lib, cards (the three new card files with the pitches, categories and links from the spec), page, feed, footer link.
- [ ] **Step 6: Run** — Expected: PASS; `astro check` 0/0/0. Screenshot `/releases/` light/dark 1280/375 and fix what doesn't fit the Aurora look.
- [ ] **Step 7: Commit** "Releases collection, page and feed; cards for substrate and the a2ui schemas".

---

### Task 2: Poller decisions (pure)

**Files:** Create `scripts/releases/decide.ts`, `scripts/releases/config.ts`, `src/data/releases-config.json`, `tests/unit/decide.test.ts`, `tests/unit/fixtures/notes/*.md` (real bodies: who 0.26.0, a2ui-chakra v0.6.0 and v0.5.0, roux v0.21.0, a substrate "## Upgrading" release, a patch with only "### Fixed").

**Interfaces:**
- `src/data/releases-config.json`: `{ "draftsAfter": "<ISO timestamp of the first production run, set in Task 4>", "ignore": ["aoc-utils", "netwerx"] }`. Until set, `draftsAfter` is far future (no drafts).
- Types: `GhRelease { repo: string; tag: string; name: string; body: string; publishedAt: string; url: string; draft: boolean; prerelease: boolean }`; `State { carded: Set<string>; recorded: Set<string> /* "repo@version" */; announceBranches: Set<string> /* any PR state */; firstReleaseRepos: Set<string> /* repos whose earliest published release this is */ }`.
- `normalizeVersion(tag: string): string` strips a leading `v`.
- `isFeatureRelease(version: string, body: string): boolean` per spec: minor/major AND (Added/Breaking heading at any level OR inline `Breaking:` OR no headings at all); `<!-- announce -->` → true for any version; `<!-- no-announce -->` → false always.
- `decide(releases: GhRelease[], state: State, config: Config): Action[]` where `Action = { kind: 'record'; release } | { kind: 'draft-feature'; release } | { kind: 'draft-new-project'; release; addCard: boolean }`. Rules: skip draft/prerelease/ignored; carded + unrecorded → `record`; uncarded + after cutoff + first release → `draft-new-project` with `addCard: true` (record goes in that PR, not `record`); carded + first release + after cutoff → `record` and `draft-new-project` `addCard: false`; carded + after cutoff + feature + branch `announce/{repo}-{version}` not in `announceBranches` → `draft-feature`. Uncarded and not first release → nothing.

- [ ] **Step 1: Failing tests** — one per rule above, plus Review Focus 1–3: the six real-note fixtures classify as spec says (chakra v0.6.0 true, v0.5.0 true, roux v0.21.0 false, who 0.26.0 true, Fixed-only patch false, substrate Upgrading-only minor false); markers override; second `decide` run with the first run's records in `recorded` returns no actions; closed branch in `announceBranches` blocks redraft; release before `draftsAfter` gets `record` only.
- [ ] **Step 2: Run** `npx vitest run tests/unit/decide.test.ts` — Expected: FAIL (module missing).
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npm test` — Expected: PASS.
- [ ] **Step 5: Commit** "Decide which releases to record and draft".

---

### Task 3: Poller I/O and drafting

**Files:** Create `scripts/releases/github.ts`, `scripts/releases/draft.ts`, `scripts/releases/files.ts`, `scripts/poll-releases.ts`, `tests/unit/{github,draft,files}.test.ts`, `tests/build/no-dashes.test.ts`.

**Interfaces:**
- `github.ts`: `listRepos(fetchFn, owner)` (public, non-fork, non-archived, paginated via `Link` header); `listReleases(fetchFn, owner, repo)` (paginated, `per_page=100`). `fetchFn` is injected for tests.
- `files.ts`: `recordPath(repo, version)` → `src/content/releases/{repo}/{version}.md`; `renderRecord(release): string` (front matter via JSON-quoted strings so `---` or `:` in names can't break it; body verbatim); `renderPost(draft): string`; `renderCard(repoInfo): string`.
- `draft.ts`: `buildPrompt(input): { system: string; user: string }` with the voice rules from Global Constraints; `draftWithClaude(fetchFn, apiKey, model, input): Promise<PostDraft>` calling `POST https://api.anthropic.com/v1/messages` (headers `x-api-key`, `anthropic-version: 2023-06-01`), asking for JSON `{ title, description, body }`; `templateDraft(input): PostDraft` when no key; `checkVoice(text): string[]` (em/en dashes) — a draft that fails is replaced by the template and the PR body says why.
- `poll-releases.ts` (entry, run with `node scripts/poll-releases.ts`): flags `--dry-run`, `--no-drafts`. Reads state from the working tree (`src/content/projects`, `src/content/releases`) and `gh pr list --state all --search head:announce/ --json headRefName`; writes records; for each draft action creates branch `announce/{repo}-{version}` from `origin/main`, writes post (and card + record for new projects), pushes, `gh pr create` with title "Announce {repo} {version}" / "New project: {repo}" and a body linking the GitHub release and saying "Merge to publish, close to skip."; prints a summary.
- `no-dashes.test.ts`: every `src/content/writing/**/index.md` has no U+2014 or U+2013.

- [ ] **Step 1: Failing tests** — paginator follows `Link: <…page=2>; rel="next"` across 3 pages (Review Focus 5); `renderRecord` round-trips a body with `---` and a name with `: "` through the real Zod schema; `buildPrompt` includes "no em-dashes" and the notes; `draftWithClaude` sends the headers and model from args (fake fetch) and parses JSON; a draft containing "—" makes `checkVoice` report it; `templateDraft` output passes `checkVoice`; no-dashes build test passes on current content and fails on a fixture with "—".
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement.** Confirm the Messages API request shape with the `claude-api` skill before writing `draftWithClaude`.
- [ ] **Step 4: Run** `npm test`; then `GITHUB_TOKEN=$(gh auth token) node scripts/poll-releases.ts --dry-run` — Expected: tests PASS; dry run lists record actions for every carded repo's releases (who 27, roux 28, …) and zero drafts (cutoff unset).
- [ ] **Step 5: Commit** "Poll GitHub releases and draft announcements".

---

### Task 4: Workflow, backfill and go-live

**Files:** Create `.github/workflows/releases.yml`. Modify `.github/workflows/deploy.yml` (add `workflow_call`), `src/data/releases-config.json`, `README.md`. Backfilled `src/content/releases/**`.

**Interfaces:** `releases.yml`: `schedule: cron '23 * * * *'` and `workflow_dispatch`; permissions `contents: write`, `pull-requests: write`; job `poll` (checkout full history, Node 24, `npm ci`, `node scripts/poll-releases.ts` with `GITHUB_TOKEN`, `ANTHROPIC_API_KEY`, `ANNOUNCE_MODEL`; commit records to `main` as `github-actions[bot]` with message "Record releases: …"; output `changed`); job `deploy` `if: needs.poll.outputs.changed == 'true'` uses `./.github/workflows/deploy.yml`. Concurrency group `releases`.

- [ ] **Step 1: Backfill locally** — `node scripts/poll-releases.ts --no-drafts`; run `npm test && npm run test:e2e`; screenshot `/releases/` and `/projects/`. Expected: green; every carded project with releases shows a version.
- [ ] **Step 2: Set `draftsAfter`** to the time of this commit; README section "Releases" (how it works, markers, where the config lives, the two settings).
- [ ] **Step 3: Commit** "Backfill releases and schedule the poller".
- [ ] **Step 4: STOP for James** — he turns on "Allow GitHub Actions to create and approve pull requests", adds secret `ANTHROPIC_API_KEY` and variable `ANNOUNCE_MODEL`, and approves merging/pushing to `main`.
- [ ] **Step 5: After his go-ahead** — push, run the workflow once by `workflow_dispatch`. Expected: "no new releases", deploy skipped; `/releases/` live.

---

## Delivery

Branch `release-announcements`; push and merge only at Task 4 Step 4 with James's go-ahead.
