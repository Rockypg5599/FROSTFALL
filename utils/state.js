const KEY = 'frostfall:v1';
const DEFAULT = {
  version: 1,
  musicOn: false,
  eggsFound: [],
  theme: 'classic',
  ornamentLayout: [],
  wishlist: [],
  snowIntensity: 60,
  seenReveal: false,
  boxOpenTimestamps: {},
};

let state = null;
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT };
    const parsed = JSON.parse(raw);
    return migrate(parsed);
  } catch (e) {
    console.warn('state load failed', e);
    return { ...DEFAULT };
  }
}

function migrate(s) {
  return { ...DEFAULT, ...s, version: 1 };
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('state save failed', e); }
}

export const State = {
  init() { if (!state) state = load(); return state; },
  get() { if (!state) state = load(); return state; },
  set(patch) {
    if (!state) state = load();
    Object.assign(state, patch);
    save();
    listeners.forEach((fn) => fn(state));
  },
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  reset() { state = { ...DEFAULT }; save(); listeners.forEach((fn) => fn(state)); return state; },
};
