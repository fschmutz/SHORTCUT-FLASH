// Offline play needs every file the page loads in the list sw.js precaches, and
// one wrong path there makes the whole install fail without a word.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { trackedFiles } from './tracked-files.mjs';

const files = new Map(trackedFiles());

const text = (f) => files.get(f).toString('utf8');
const CACHE = text('sw.js').match(/^const CACHE = '([^']+)';$/m)[1];

/** Runs one step of sw.js. `names` are the caches already on the origin. */
async function runWorker(type, { names = [], event = {} } = {}) {
  const on = {};
  const seen = { added: [], asked: [], skipped: 0, names: new Set(names) };
  vm.runInNewContext(text('sw.js'), {
    self: {
      addEventListener: (name, fn) => { on[name] = fn; },
      skipWaiting() { seen.skipped++; },
      clients: { claim() {} },
      location: { origin: 'https://x.test' }
    },
    caches: {
      open: async () => ({ addAll: async (list) => { seen.added.push(...list); } }),
      match: async () => undefined,
      keys: async () => [...seen.names],
      delete: async (name) => seen.names.delete(name)
    },
    URL,
    fetch: async (_req, init) => { seen.asked.push(init?.cache); return { ok: false }; },
    Request: class { constructor(url, init) { this.url = url; this.cache = init?.cache; } }
  });
  let done;
  const until = (p) => { done = p; };
  on[type]({ ...event, waitUntil: until, respondWith: until });
  await done;
  return seen;
}

test('a new build takes over at once', async () => {
  assert.equal((await runWorker('install')).skipped, 1, 'the reload button waits for a build that takes over at once');
});

/** The requests the install step of sw.js would store. */
const installRequests = async () => (await runWorker('install')).added;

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
  const { asked } = await runWorker('fetch', { event: { request: { method: 'GET', url: 'https://x.test/?x=1' } } });
  assert.deepEqual(asked, ['no-cache'], 'a page outside SHELL is stored without asking the server');
});

/** Caches of the other games on the same origin, and one with racc- inside its name. */
const OTHERS = [
  'flash-v8', 'fach-v5', 'dp-v3', 'arcade-v4', 'my-racc-v1',
  'deonto-flash-2026.09.07.3', 'physique-flash-v3', 'english-flash-v3'
];

test('a new build deletes the old caches of this game and no other', async () => {
  const old = ['racc-v1', 'racc-v5', 'racc-2026.12.25.1'];
  const { names } = await runWorker('activate', { names: [...OTHERS, ...old, CACHE] });
  assert.deepEqual([...names], [...OTHERS, CACHE]);
});

test('every release has its own cache, or the reload button would find nothing new', () => {
  const app = text('js/version.js').match(/APP_VERSION = '([^']+)'/)[1];
  assert.equal(CACHE, `racc-${app}`);
  assert.equal(JSON.parse(text('version.json')).version, app);
});
