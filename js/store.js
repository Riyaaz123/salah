// All data lives in localStorage on this device. Export/import provides backups.
const KEY = 'salah-app-v1';

const DEFAULTS = {
  settings: {
    city: '',
    lat: null,
    lng: null,
    method: 'MWL',
    asr: 'standard',
    adjust: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
    hijriOffset: 0,
    showTranslation: true,
    showTransliteration: true,
  },
  days: {},      // 'YYYY-MM-DD' -> { fard: {fajr:'ontime'|...}, sunnah: {id:true} }
  qada: 0,       // outstanding missed prayers to make up
  myDuas: [],    // [{id,title,arabic,translation,notes}]
  quran: { lastSurah: null, lastAyah: null, bookmarks: [] },
};

let state = load();

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (!raw) return structuredClone(DEFAULTS);
    return {
      ...structuredClone(DEFAULTS),
      ...raw,
      // asr is always Shafi'i (standard): the app follows the Shafi'i madhab
      settings: { ...DEFAULTS.settings, ...raw.settings, asr: 'standard', adjust: { ...DEFAULTS.settings.adjust, ...(raw.settings?.adjust || {}) } },
      quran: { ...DEFAULTS.quran, ...raw.quran },
    };
  } catch {
    return structuredClone(DEFAULTS);
  }
}

export function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export const store = {
  get state() { return state; },
  get settings() { return state.settings; },

  day(dateKey) {
    if (!state.days[dateKey]) state.days[dateKey] = { fard: {}, sunnah: {} };
    return state.days[dateKey];
  },

  setFard(dateKey, prayer, status) {
    const d = this.day(dateKey);
    const prev = d.fard[prayer];
    if (prev === 'missed') state.qada = Math.max(0, state.qada - 1);
    if (status === 'missed') state.qada += 1;
    if (status) d.fard[prayer] = status; else delete d.fard[prayer];
    save();
  },

  toggleSunnah(dateKey, id, value) {
    const d = this.day(dateKey);
    const v = value ?? !d.sunnah[id];
    if (v) d.sunnah[id] = true; else delete d.sunnah[id];
    save();
  },

  updateSettings(patch) {
    Object.assign(state.settings, patch);
    save();
  },

  exportJSON() { return JSON.stringify(state, null, 2); },

  importJSON(text) {
    const data = JSON.parse(text);
    if (!data || typeof data !== 'object' || !data.settings) throw new Error('Not a Salah app backup file');
    localStorage.setItem(KEY, JSON.stringify(data));
    state = load();
  },

  reset() {
    localStorage.removeItem(KEY);
    state = load();
  },
};

export const dateKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
