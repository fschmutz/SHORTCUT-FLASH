// Shared by the suites that scan the tree. Not a suite: its name does not end
// in .test.mjs, so `node --test test/*.test.mjs` does not run it.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Every tracked file still on disk, as [path, Buffer]. */
export function trackedFiles() {
  const out = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' });
  return out
    .split('\0')
    .filter((f) => f && existsSync(join(ROOT, f)))
    .map((f) => [f, readFileSync(join(ROOT, f))]);
}

export function trackedTextFiles() {
  return trackedFiles().filter(([, buf]) => !buf.includes(0));
}
