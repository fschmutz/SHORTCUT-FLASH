// The house rule: nothing that names a person stays on the device. This suite
// names every storage key and field the game may write, and every shipped file
// that may touch browser storage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STORAGE_KEY, SAVED_FIELDS, readSaved, writeSaved } from '../js/store.js';
import { readFileSync } from 'node:fs';
import { trackedTextFiles } from './tracked-files.mjs';

const TYPED = 'Zorblax';
const PROGRESS = {
  lang: 'en',
  os: 'linux',
  hands: 'touch',
  handsForced: true,
  keyboardSeen: true,
  mode: 'typing',
  beaten: { copy: 3, undo: 1 },
  boss: true,
  lastCopy: 'dragon'
};

function fakeStorage(entries = {}) {
  const map = new Map(Object.entries(entries));
  return {
    map,
    writes: 0,
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { this.writes += 1; map.set(k, String(v)); },
    removeItem(k) { map.delete(k); }
  };
}

test('one storage key, and these fields only', () => {
  assert.equal(STORAGE_KEY, 'shortcut-flash');
  assert.deepEqual([...SAVED_FIELDS].sort(), Object.keys(PROGRESS).sort());
  const store = fakeStorage();
  writeSaved(PROGRESS, store);
  assert.deepEqual([...store.map.keys()], ['shortcut-flash']);
  assert.deepEqual(JSON.parse(store.map.get('shortcut-flash')), PROGRESS);
});

test('a name handed to the store is not written', () => {
  const store = fakeStorage();
  writeSaved({ ...PROGRESS, name: TYPED, player: { name: TYPED } }, store);
  assert.equal([...store.map.values()].join().includes(TYPED), false);
  assert.deepEqual(readSaved(store), PROGRESS);
});

test('reading an earlier visit erases its name and keeps the progress', () => {
  const store = fakeStorage({ 'shortcut-flash': JSON.stringify({ name: TYPED, age: 12, ...PROGRESS }) });
  assert.deepEqual(readSaved(store), PROGRESS);
  assert.deepEqual(JSON.parse(store.map.get('shortcut-flash')), PROGRESS);
  assert.equal(store.writes, 1);
  readSaved(store);
  assert.equal(store.writes, 1, 'nothing left to erase, nothing rewritten');
});

test('the entry of the first build, under its former key, is erased', () => {
  const former = JSON.stringify({ name: TYPED, beaten: { copy: 3 } });
  const alone = fakeStorage({ 'raccourcis-flash': former });
  assert.equal(readSaved(alone), null);
  assert.deepEqual([...alone.map.keys()], []);
  const both = fakeStorage({ 'raccourcis-flash': former, 'shortcut-flash': JSON.stringify(PROGRESS) });
  assert.deepEqual(readSaved(both), PROGRESS);
  assert.deepEqual([...both.map.keys()], ['shortcut-flash']);
});

test('a first visit, a broken entry and a blocked storage are not errors', () => {
  assert.equal(readSaved(fakeStorage()), null);
  assert.equal(readSaved(fakeStorage({ 'shortcut-flash': '{oops' })), null);
  assert.equal(readSaved(fakeStorage({ 'shortcut-flash': '"text"' })), null);
  const blocked = {
    getItem() { throw new Error('blocked'); },
    setItem() { throw new Error('blocked'); },
    removeItem() { throw new Error('blocked'); }
  };
  assert.equal(readSaved(blocked), null);
  assert.doesNotThrow(() => writeSaved(PROGRESS, blocked));
});

test('js/store.js reaches the storage once and writes in one place', () => {
  const code = readFileSync(new URL('../js/store.js', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const lines = (re) => code.split('\n').filter((l) => re.test(l)).map((l) => l.trim());
  assert.deepEqual(lines(/localStorage/), ['const device = (storage) => storage ?? localStorage;']);
  assert.deepEqual(lines(/setItem/), ['device(storage).setItem(STORAGE_KEY, JSON.stringify(onlySavedFields(data)));']);
});

test('js/app.js erases a name that a tab on an earlier version writes again', () => {
  /* app.js needs a DOM, so the line is read, not run. */
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /^window\.addEventListener\('storage', \(\) => readSaved\(\)\);$/m);
});

/** Where a page can leave something behind, and the one shipped file allowed to use each. */
const STORAGE_APIS = /\b(localStorage|sessionStorage|indexedDB|cookieStore|caches|getDirectory)\b|\bdocument\s*\.\s*(cookie)\b|\bwindow\s*\.\s*(name)\b/g;
const ALLOWED = ['js/store.js: localStorage', 'sw.js: caches'];

test('no other shipped file touches browser storage', () => {
  const shipped = trackedTextFiles().filter(([f]) => /^(js\/.+\.js|[^/]+\.(js|html))$/.test(f));
  const names = shipped.map(([f]) => f);
  for (const f of ['index.html', 'js/app.js', 'js/store.js', 'sw.js']) assert.ok(names.includes(f), f + ' not scanned');
  const hits = new Set();
  for (const [f, buf] of shipped) {
    for (const m of buf.toString('utf8').matchAll(STORAGE_APIS)) hits.add(`${f}: ${m[1] || m[2] || m[3]}`);
  }
  assert.deepEqual([...hits].sort(), ALLOWED);
});
