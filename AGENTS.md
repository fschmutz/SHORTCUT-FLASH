# AGENTS.md

The house contract for every AI assistant working in this repository: Cursor,
Claude Code, Copilot, Codex, and whatever replaces them next.

This file is the single contract. `CLAUDE.md` is a pointer to it, not a second
opinion. When they disagree, this file wins; fix the pointer.

Humans: the same rules apply to you. [`CONTRIBUTING.md`](CONTRIBUTING.md) adds
how to run the app and how the wiki is published.

## 1. Start from the remote tip, never from what is on disk

Several people and several assistants share these repositories, and a cloned
working copy is stale the moment it is made.

```bash
git fetch origin main
git log --oneline origin/main -5
```

Read `origin/main`, branch from `origin/main`, and diff against `origin/main`.
If a file you were told about is missing from the checkout, the checkout is
behind: fetch before you conclude the file does not exist.

Before you write anything, check whether someone else already has uncommitted
work in the tree. `git status` costs nothing and prevents the worst class of
collision.

## 2. Direct to `main` for the owner, pull requests for everyone else

- **The owner pushes directly to `main`.** That is the norm in house
  repositories. An assistant working for the owner commits atomically on `main`
  and hands the owner the push; it does not push on its own initiative.
- **Everyone else uses a branch and a pull request**: contributors other than
  the owner, and anyone at all when a ruleset with no owner bypass protects
  `main`. Branch off `main` and name the branch for the change: `feat/<slug>`,
  `fix/<slug>`, `docs/<slug>`, `chore/<slug>`. One pull request per concern; a
  diff nobody can hold in their head gets approved on trust, and trust is not
  review.
- Never force-push `main`, and never force-push a branch that someone else may
  have pulled.
- Do not merge your own pull request, do not enable auto-merge, and do not
  dismiss a review. A human decides when something lands.

## 3. Respect CODEOWNERS

`.github/CODEOWNERS` says who reviews what. Changing a file under `/.github/`,
`SECURITY.md`, `LICENSE`, `.github/gitleaks.toml`, or `.pre-commit-config.yaml`
changes the rules everyone else works under, so those paths are reviewed
separately and deliberately.

Never edit `CODEOWNERS` to route a review around its owner, and never weaken a
ruleset, a required check, or a secret-scanning gate to make a pull request
mergeable. If a gate blocks the change, the gate has found something.

## 4. No secrets, ever

- No credentials, tokens, private keys, AWS access keys, connection strings, or
  customer identifiers in the tree, in a workflow file, in an issue, or in a
  commit message.
- `gitleaks` is a hard gate: pre-commit reads the staged change, and the CI job
  `secrets` the whole tree. A finding is the bug: fix the change, never relax the
  config to land it.
- Secrets live in AWS Secrets Manager or SSM Parameter Store and are referenced
  by name. Workflows read them through `secrets.*` only.
- If a secret does reach a commit, stop and tell the owner, who revokes it first.
  Deleting it in a later commit does not remove it from history.

Example and placeholder values must be unmistakably fake. `EXAMPLE-NOT-A-REAL-SECRET`
is a placeholder; a plausible-looking key is a liability even when it is invalid.

## 5. Point at doctrine, do not clone it

House doctrine, platform runbooks, and the production CI estate live in the
repositories that own them. Link to them.

- Do not copy a production platform's workflow estate into this repository. It
  is sized for a production platform and bills runner minutes for nothing here.
- Do not copy customer trees, customer configuration, or customer names into
  this repository or into anything generated from it.
- Do not vendor another repository's documentation here so it can drift. A link
  that is occasionally stale beats a copy that is silently wrong.

## 6. Write in English

Every file, comment, commit message, pull request description, issue, and wiki
page in this repository is written in English, regardless of the language of the
conversation that produced it. The owner reads and reviews these repositories
in English, and a mixed-language tree is unreviewable.

Write plainly. Explain _why_ where the diff cannot. Skip the marketing voice.

## 7. Commits

- Conventional commits: `feat(scope):`, `fix(scope):`, `docs(scope):`,
  `chore(scope):`, `ci(scope):`.
- Atomic, split by concern. One commit per concern.
- **No `Co-Authored-By` trailers and no assistant attribution.** Not in the
  commit message, not in the pull request body, not in a file header. The author
  of record is the human who owns the change.
- Never amend or force-push a commit that is already on `main`.

On a pull request this one is enforced, not requested; on a direct push to
`main` nothing reads the commits, so it is on you. The `attribution guard` job
reads every commit in the pull request, plus its title and body, and fails on
an author or committer address that is not in `.github/attribution-allow.txt`, on an author
or committer **name** that reads as a tool even when the address is fine, on a
`Co-authored-by:` trailer naming anybody else or a tool, and on an assistant footer: a
"Generated with …" line, an agent run link, the body markers a tool wraps a
description in. Commit as the human who owns the change, with that human's
name as well as their address, write the title and the description yourself,
and do not touch the allow-list to get a green check: adding the identity you
are running as, or deleting the file, is the one thing the rule exists to stop.

## 8. Before you open the pull request

```bash
pre-commit install                                 # once per clone
pre-commit run --all-files                         # hygiene, workflow syntax
node --test test/*.test.mjs                        # the suites
gitleaks dir --config .github/gitleaks.toml .      # the hook reads staged changes only
```

Then describe the change honestly in the pull request: what changed, how you
verified it, and what you did not verify.

## 9. Scope discipline

Do what was asked. Do not reformat files you were not asked to touch, do not
rename things in passing, do not add a dependency to save three lines, and do
not add a workflow that a job in `ci.yml` could have done.

If the task turns out to need something outside its scope, say so and stop:
an unexpected change is worse than an unfinished one.

## 10. This repository's own rules

Shortcut Flash (on screen: Raccourcis Flash) is a public, static GitHub Pages
quest that teaches children keyboard shortcuts.
How it works is in [`wiki/Architecture.md`](wiki/Architecture.md); its rules are:

- **The quest stays in the tab.** No analytics, no cookies, no CDN, no backend,
  no third-party request at runtime. Fonts are self-hosted in `fonts/`, and the
  Content-Security-Policy in `index.html` stays `default-src 'self'`. Language, OS,
  hands (phone or keyboard), mode, the last copy word and progress go to
  `localStorage` through `js/store.js`, and nowhere else.
- **The player's name never stays on the device.** It lives in the page until
  the tab closes: no storage, no cookie. `test/storage.test.mjs` names every
  field that may be saved and fails on any other.
- **Pages serves the repository root of `main`** (`.nojekyll`, no build), so a
  committed file is on the live site too, `.github/` excepted. Pages does not
  wait for `ci-gate`. Do not move the app to `docs/`.
- **The name is `SHORTCUT-FLASH`, upper case, in every link to this repository
  or its site.** Pages paths are case-sensitive; `test/self-urls.test.mjs` fails
  on any other case.
- **Versioning moves together.** A change to the live app bumps `APP_VERSION` in
  `js/version.js`, `CACHE` in `sw.js` and `version.json` in the same commit.
  `sw.js` precaches the app shell: a new app file goes in that list.
- **The wiki is `wiki/`.** The `wiki` workflow is its only publisher; never edit
  pages in the wiki UI and never publish by hand.
- **Every `uses:` is pinned to a full commit SHA**, its version in a trailing
  comment, one `uses:` per line: the `pinned` job in `ci.yml` fails any other
  form. There is no Dependabot here, so bumps are made by hand.
- **Images live in `assets/`.** When a screen shown in the README or the wiki
  changes, update its image in the same commit, with no real person's data in it.
- **Language exception to section 6.** The game is French first with an English
  toggle: player-facing copy in `js/`, `index.html` and `404.html`, the README and
  `wiki/` are French and English by design. Code, comments, commit messages and
  the house files stay English.
- Generators live in `js/challenges.js` and stay unit-testable;
  `node --test test/*.test.mjs` green before "done".

## Repository map

| Path                 | What it is                                                            |
| -------------------- | --------------------------------------------------------------------- |
| `index.html`         | The screens and the Content-Security-Policy                           |
| `js/missions.js`     | Mission ids, blurbs and fact pools                                    |
| `js/challenges.js`   | Challenge and boss generators, unit-tested                            |
| `js/keys.js`         | Per-OS combo maps, keydown matcher, hands detection                   |
| `js/app.js`          | Campaign, drawn keyboard                                              |
| `js/store.js`        | The saved fields; the only file that touches `localStorage`           |
| `js/fx.js`           | Canvas fireworks, stars, crown                                        |
| `js/reload.js`       | The reload button; never unregisters a service worker                 |
| `js/i18n.js`         | French and English interface strings                                  |
| `js/version.js`      | `APP_VERSION`, bumped with `sw.js` and `version.json`                 |
| `sw.js`              | Service worker, precaches the app shell                               |
| `css/`, `fonts/`     | Arcade styles and the self-hosted woff2 fonts (OFL)                   |
| `assets/`            | Icons and README images                                               |
| `test/`              | `node --test` suites, no browser: keys, storage, offline, self-URLs   |
| `scripts/`           | `play-20.mjs` simulation, the wiki sync, the attribution guard        |
| `wiki/`              | Source of the GitHub wiki, published by the `wiki` workflow           |
| `.github/workflows/` | `ci.yml` (the gate), `attribution-guard.yml`, `wiki.yml`              |
