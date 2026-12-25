# CLAUDE.md

**Follow [`AGENTS.md`](AGENTS.md)**, the house contract for every assistant in
this repository, section 10 included. This page adds only the Claude-specific
notes.

## What this is

Shortcut Flash (Raccourcis Flash on screen): a kid-sized quest of eleven
missions and a boss that teaches keyboard shortcuts on Windows, Mac and Linux,
on a real keyboard or a phone. Plain HTML, CSS and ES modules served by GitHub
Pages from the root of `main`. No build, no dependencies, nothing leaves the
tab. French first, English toggle.

## Commands

```bash
python3 -m http.server 8080              # http://localhost:8080
node --test test/*.test.mjs              # the suites, must be green
node scripts/play-20.mjs                 # 20 simulated campaigns
scripts/tests/attribution-guard-test.sh  # the attribution guard's suite
pre-commit run --all-files               # gitleaks (staged), actionlint, hygiene
```

## Claude-specific notes

- Read the file before you describe or change it: the tree is small enough to
  read end to end.
- No "generated with" footer in a commit, a pull request, an issue comment or a
  file. The `attribution guard` job catches one in a pull request's commits,
  title or body; comments, files and direct pushes to `main` are on you.
- Subagents inherit this contract: restate it when you delegate.
