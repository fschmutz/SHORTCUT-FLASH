// GitHub Pages paths are case-sensitive: the repo is SHORTCUT-FLASH, so every
// self-URL must use that exact case. A lowercase one 404s for crawlers, curl and
// og/canonical consumers (no JS redirect runs for them).
// This file holds no literal wrong-case URL: fixtures are built at runtime, so
// the scan below covers every tracked file, this one included.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'SHORTCUT-FLASH';
const HOSTS = [
  'fschmutz\\.github\\.io/',
  'github\\.com[/:]fschmutz/',
  'raw\\.githubusercontent\\.com/fschmutz/',
  'api\\.github\\.com/repos/fschmutz/'
].join('|');
// The name must not continue as a longer repo name (shortcut-flash-extra);
// anything else may follow (/, #, ?, ., .git, punctuation, end of input).
const SELF_URL = new RegExp(`(?:${HOSTS})(${REPO.replace(/[-.]/g, '\\$&')})(?![A-Za-z0-9_-])`, 'gi');

export function wrongCaseSelfUrls(text) {
  return [...text.matchAll(SELF_URL)].filter((m) => m[1] !== REPO).map((m) => m[0]);
}

function trackedTextFiles() {
  const out = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' });
  return out
    .split('\0')
    .filter((f) => f && existsSync(join(ROOT, f)))
    .map((f) => [f, readFileSync(join(ROOT, f))])
    .filter(([, buf]) => !buf.includes(0));
}

const lower = REPO.toLowerCase();
const mixed = lower.replace(/^./, (c) => c.toUpperCase());

test('detector flags wrong-case self-URLs whatever follows the name', () => {
  const bad = [
    `https://fschmutz.github.io/${lower}/`,
    `https://fschmutz.github.io/${lower}`,
    `https://fschmutz.github.io/${lower}#play`,
    `https://fschmutz.github.io/${lower}?a=1`,
    `[x](https://fschmutz.github.io/${lower}/)`,
    `see https://fschmutz.github.io/${lower}.`,
    `https://fschmutz.github.io/${lower}, then`,
    `<https://fschmutz.github.io/${lower}>`,
    `https://fschmutz.github.io/${lower};`,
    `https://fschmutz.github.io/${lower}:`,
    `https://github.com/fschmutz/${mixed}/wiki`,
    `http://www.github.com/fschmutz/${lower}`,
    `https://github.com/fschmutz/${lower}.git`,
    `https://github.com/fschmutz/${lower}.wiki.git`,
    `git@github.com:fschmutz/${lower}.git`,
    `https://api.github.com/repos/fschmutz/${lower}`,
    `https://raw.githubusercontent.com/fschmutz/${lower}/main/a.png`
  ];
  for (const s of bad) assert.equal(wrongCaseSelfUrls(s).length, 1, s);
});

test('detector leaves the real name, other repos and identifiers alone', () => {
  const ok = [
    `https://fschmutz.github.io/${REPO}/assets/og.png`,
    `https://github.com/fschmutz/${REPO}.wiki.git`,
    `git@github.com:fschmutz/${REPO}.git`,
    `https://fschmutz.github.io/${lower}-extra/`,
    `const LS = '${lower}';`,
    `"name": "${lower}",`
  ];
  for (const s of ok) assert.deepEqual(wrongCaseSelfUrls(s), [], s);
});

test('no tracked file links to this repo or its Pages site with the wrong case', () => {
  const hits = [];
  for (const [f, buf] of trackedTextFiles()) {
    for (const u of wrongCaseSelfUrls(buf.toString('utf8'))) hits.push(`${f}: ${u}`);
  }
  assert.deepEqual(hits, [], `use ${REPO} in self-URLs:\n${hits.join('\n')}`);
});
