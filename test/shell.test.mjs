// Offline play needs every file the page loads in the list sw.js precaches, and
// one wrong path there makes the whole install fail without a word.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { trackedFiles } from './tracked-files.mjs';

const files = new Map(trackedFiles());

/** Runs the install step of sw.js and returns the requests it would store. */
async function installRequests() {
  const on = {};
  const added = [];
  vm.runInNewContext(files.get('sw.js').toString('utf8'), {
    self: { addEventListener: (type, fn) => { on[type] = fn; }, skipWaiting() {} },
    caches: { open: async () => ({ addAll: async (list) => { added.push(...list); } }) },
    Request: class { constructor(url, init) { this.url = url; this.cache = init?.cache; } }
  });
  let installed;
  on.install({ waitUntil: (p) => { installed = p; } });
  await installed;
  return added;
}

test('sw.js precaches every script, style and font, and nothing that is missing', async () => {
  const shell = (await installRequests()).map((r) => r.url.replace(/^\.\//, '')).filter(Boolean);
  const wanted = [...files.keys()].filter((f) => /^(js\/.+\.js|css\/.+\.css|fonts\/.+\.woff2)$/.test(f));
  assert.ok(wanted.includes('js/app.js'), 'the tree was not read');
  assert.deepEqual(wanted.filter((f) => !shell.includes(f)), [], 'not precached');
  assert.deepEqual(shell.filter((f) => !files.has(f)), [], 'precached but not in the tree');
});

test('an update never fills its cache from the HTTP cache', async () => {
  const stale = (await installRequests()).filter((r) => r.cache !== 'reload').map((r) => r.url ?? r);
  assert.deepEqual(stale, []);
});
