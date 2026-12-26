# Contributing

PRs welcome. The quest must stay in the tab. Do not add analytics, CDNs, or a backend.

## How to run

```bash
python3 -m http.server 8080
node --test test/*.test.mjs
```

## Layout

The repository map is in [`AGENTS.md`](AGENTS.md#repository-map), with the rules every change follows.

- `wiki/` — source of truth for the GitHub wiki, published only by the `wiki` workflow (`.github/workflows/wiki.yml`) on push to the default branch (it publishes only when the repository variable `WIKI_SYNC` is `true`, and leaves a warning otherwise); never edit pages in the wiki UI and never publish by hand

If you change the live app, bump `APP_VERSION` in `js/version.js` **and** `CACHE` in `sw.js` together, and `version.json`: `CACHE` is `racc-` and the version, and the reload button loads nothing new without it.
