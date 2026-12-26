// Early versions carried a real child's first name as the default player. It
// must never come back. The name is not written here either: this suite knows
// its length and its SHA-256 (lower case), and reports a place, never the text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { trackedFiles } from './tracked-files.mjs';

const OLD_NAME = {
  length: 6,
  sha256: '86f426b91150406161f2781857fa82495bc433d32659d536a26b021cc31ab503'
};

const sha256 = (s) => createHash('sha256').update(s).digest('hex');

/** Lines of `text` holding `name` in any case, alone or inside a longer word. */
function linesHolding(text, name, seen = new Map()) {
  const isName = (s) => {
    if (!seen.has(s)) seen.set(s, sha256(s) === name.sha256);
    return seen.get(s);
  };
  const hits = [];
  text.toLowerCase().split('\n').forEach((line, i) => {
    for (const [run] of line.matchAll(/[a-z]+/g)) {
      for (let at = 0; at + name.length <= run.length; at++) {
        if (isName(run.slice(at, at + name.length))) hits.push(i + 1);
      }
    }
  });
  return hits;
}

test('detector finds a name in any case, alone or inside a word', () => {
  const madeUp = { length: 7, sha256: sha256('zorblax') };
  const text = "name: 'Zorblax'\nnothing\nZORBLAX\nmyZorblaxQuest\nzorblax2.png\nzorbla x";
  assert.deepEqual(linesHolding(text, madeUp), [1, 3, 4, 5]);
});

test('no tracked file holds the old default name, in its path or its bytes', () => {
  const seen = new Map();
  const files = trackedFiles();
  assert.ok(files.some(([f]) => f === 'index.html'), 'the tree was not read');
  const hits = [];
  for (const [f, buf] of files) {
    if (linesHolding(f, OLD_NAME, seen).length) hits.push(`${f}: in its path`);
    for (const n of linesHolding(buf.toString('latin1'), OLD_NAME, seen)) hits.push(`${f}:${n}`);
  }
  assert.deepEqual(hits, []);
});
