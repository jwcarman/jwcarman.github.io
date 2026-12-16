# Release announcements: design

Status: approach approved by James ("I like that idea"), with his refinement on which releases earn a
write-up, and his answer on uncarded repos. Details below marked *(Claude's call)* are proposals he can correct.

## Why

James releases often (who shipped 0.25.0 and 0.26.0 a day apart; roux shipped two versions on
2026-12-07). He wants jwcarman.org to tell readers about that work with as little manual effort as
possible, while keeping the writing section for things worth reading. His words: "Every release
doesn't have to be a major announcement, but new features that are pretty important and stuff like
that, we would want a full write-up about. New projects, of course, would get a write-up."

## Goals

- Every release of every public project shows up on the site automatically, with no action from James.
- Important feature releases and every new project get a drafted write-up in James's voice, which he
  approves by merging a pull request (the site's existing "merge = publish" rule).
- Nothing changes in the project repos or in the `cutting-oss-release` skill.

## Non-goals

- Announcing to anywhere other than jwcarman.org (Medium, LinkedIn, social).
- Writing release notes. The changelog section James already writes is the source.

## Anti-goals

- Release entries crowding articles out of "Latest writing" on the home page or the writing feed.
- Anything publishing a write-up without James merging it.
- Copying the private `writing-portfolio` repo's tooling or content into this public repo.

## Approaches considered

1. **Every release becomes a post.** Rejected: floods "Latest writing" and the feed with changelogs.
2. **Only hand-picked releases, as drafted posts.** Fully under James's control but misses the
   "every release visible" goal.
3. **Both: an automatic Releases list, plus drafted write-ups for important releases and new
   projects.** Chosen.

How releases reach the site *(Claude's call, replacing the per-project workflow first floated)*:

- **A. Per-project workflow** that notifies the site on `release: published`. Needs a token with write
  access to the site repo stored in every project repo, and a change to each repo.
- **B. The site polls** all of James's public, non-fork, non-archived repos for releases on a
  schedule. No change to any project repo, no cross-repo secrets. Latency up to the poll interval.
  **Chosen.**

## The design

### What readers see

- **Project cards** (`/projects/` and featured cards on the home page) show the latest version and
  date, linking to the GitHub release, e.g. "v0.26.0 · Nov 20, 2026".
- **`/releases/`**: every release, newest first, grouped by month: project name, version, date, the
  first line or two of the notes, a link to the full GitHub release, and a link to the write-up when
  one exists. Linked from the footer and from each project card ("All releases").
- **`/releases/rss.xml`**: a feed of every release, separate from the writing feed.
- **Write-ups** are ordinary posts in the `writing` collection (`kind: article` or `note`), tagged
  with the project in `projects:`, so they appear in "Latest writing", the writing feed and the
  project's "Writing about" list like any other post.

### The poller (scheduled GitHub Actions workflow in this repo)

- Runs hourly *(Claude's call)* and on `workflow_dispatch`.
- Lists James's public, non-fork, non-archived repos and their published (non-draft, non-prerelease)
  releases.
- For each release not yet recorded, writes a record to `src/content/releases/<repo>/<tag>.md`:
  front matter `repo`, `version`, `date` (published_at), `url` (html_url), `prerelease: false`, and
  the release body as the Markdown body. Records are committed straight to `main` with no review:
  they are facts, not opinions.
- Records only repos that have a project card. A release from a repo with no card goes into that
  repo's new-project pull request instead (below), so a closed pull request leaves no orphan records.
- First run backfills existing releases as records only, with no drafts. Drafts are made only for
  releases published after the poller's first run; that cutoff date is stored in the repo
  *(Claude's call, from the builder check)*.
- Projects with no GitHub releases (e.g. `library-skill`) show no version line on their card.
- After committing, it triggers the existing deploy (pushes made with `GITHUB_TOKEN` do not start
  other workflows, so the poller calls the deploy workflow itself or runs the same build-and-deploy
  jobs).

### Which releases get a drafted write-up

- **Feature releases:** a minor or major release (`x.Y.0` or `X.0.0`, with or without a `v` prefix)
  whose notes show new or breaking behaviour: an "Added" or "Breaking" heading at any level, an
  inline "Breaking:" bullet, or no headings at all (notes like a2ui-chakra's plain bullet lists,
  where the detector can't tell, err toward drafting). A minor whose notes have only "Fixed",
  "Changed" or "Upgrading" sections gets no draft unless marked *(Claude's call, from the builder
  check: real notes vary by project)*.
- **Marked releases:** any release whose notes contain `<!-- announce -->`. James can add that line to
  force a write-up for a patch, and `<!-- no-announce -->` suppresses one for a feature release.
- **New projects:** the first release ever of a public repo (after the cutoff). If the repo already
  has a card (as `accent` did), the pull request is just the launch write-up. If it has no card, the
  draft pull request adds a project card (`src/content/projects/<repo>.md`, with name, pitch, language and
  links filled in from the repo, and a best-guess category James checks) and a launch write-up.
- Everything else (patches, releases with only "Fixed" or "Changed") gets the list entry only.
- James closes any draft he doesn't want; closing is the "no".

### Drafting

- One pull request per write-up, on a branch `announce/<repo>-<version>`, titled
  "Announce <repo> <version>" (or "New project: <repo>").
- The draft is written by the Claude API from the release notes, the project card, the repo's README
  and the previous release's notes. The prompt carries James's house voice rules: first person,
  plain and direct, active voice, Oxford commas, no em-dashes or en-dashes, no hype vocabulary, no
  invented claims, and it explains why the change matters and how to upgrade where relevant.
- Post fields: `title` (e.g. "who 0.26.0: resend invitations"), `description`, `date` (release
  date), `kind: note` for feature releases and `article` for new projects *(Claude's call)*,
  `projects: [<repo>]`.
- Without an API key, the pull request contains a plain template filled from the release notes, so
  the pipeline still works.
- The API key and model name live in this repo's Actions secrets/variables (`ANTHROPIC_API_KEY`,
  `ANNOUNCE_MODEL`); no model identifier is committed.

### Guards

- The site's CI gains a check that no writing post contains an em-dash or en-dash, so the voice rule
  holds for hand-written and drafted posts alike *(Claude's call)*.
- The poller is idempotent: a release already recorded, or with an open or closed announce pull
  request, is never drafted twice. A closed new-project pull request means "not a project here":
  that repo is never proposed again unless James lists it.

## Existing repos without cards (James's answer)

Five public repos had releases but no card. James: "substrate and the two a2ui schema repos, skip the
rest."

- Add cards now, so their releases backfill like everyone else's. Pitches are taken from each
  README's opening line *(Claude's call; James checks in the pull request)*:
  - `substrate`: category `java`, Java, Maven namespace `org.jwcarman.substrate`. "Distributed
    primitives for Java: Atom, Journal and Mailbox, which behave the same on Redis, PostgreSQL, NATS,
    DynamoDB and the other supported backends."
  - `a2ui-surface-schema`: category `agents`, TypeScript, npm `@jwcarman/a2ui-surface-schema`.
    "Derive a JSON Schema for an A2UI surface's data model from its catalog."
  - `a2ui-schema-form`: category `agents`, TypeScript, npm `@jwcarman/a2ui-schema-form`. "Render a
    JSON Schema (an MCP tool's inputSchema) as an A2UI confirmation form, and check what comes back."
- `aoc-utils` and `netwerx` stay off the site. They released before the cutoff, so the poller never
  proposes them; they are also listed in an ignore list in the repo so a future release doesn't
  either.

## Constraints

- Public repos only; the private `writing-portfolio` stays untouched.
- GitHub Pages hosting, Astro build, existing test and deploy workflows.
- Repo setting "Allow GitHub Actions to create and approve pull requests" must be turned on (currently
  off); James approves that change.
- Pull requests opened with `GITHUB_TOKEN` do not trigger CI on themselves; the deploy workflow's test
  job still gates anything merged.

## Left to the builder

- The exact poll query and pagination, file naming for tags with `v` prefixes, the drafting prompt's
  wording within the rules above, and the Releases page layout within the Aurora look.
