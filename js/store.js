/**
 * What the game keeps on the device between two visits. No DOM.
 * Never the player's name, nor anything else that names a person: the name
 * field starts empty on every visit.
 */
export const STORAGE_KEY = 'shortcut-flash';
/** The first build's key. Nothing has read it since; its entry holds a name. */
const FORMER_KEY = 'raccourcis-flash';

/** Every field that may be written. Anything else is dropped. */
export const SAVED_FIELDS = [
  'lang', 'os', 'hands', 'handsForced', 'keyboardSeen', 'mode', 'beaten', 'boss', 'lastCopy'
];

const device = (storage) => storage ?? localStorage;

function onlySavedFields(data) {
  return Object.fromEntries(SAVED_FIELDS.filter((f) => f in data).map((f) => [f, data[f]]));
}

export function writeSaved(data, storage) {
  try {
    device(storage).setItem(STORAGE_KEY, JSON.stringify(onlySavedFields(data)));
  } catch { /* quota, or storage blocked */ }
}

/**
 * The last visit, or null. Versions up to 2026.09.08.1 also stored the name:
 * it is erased from the device here, before the player touches anything.
 */
export function readSaved(storage) {
  try {
    const area = device(storage);
    area.removeItem(FORMER_KEY);
    const data = JSON.parse(area.getItem(STORAGE_KEY) || 'null');
    if (!data || typeof data !== 'object') return null;
    const saved = onlySavedFields(data);
    if (Object.keys(data).length > Object.keys(saved).length) writeSaved(saved, area);
    return saved;
  } catch {
    return null; /* storage blocked, or not JSON */
  }
}
