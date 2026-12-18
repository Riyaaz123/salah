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
  days: {},      // 'YYYY-MM-DD' -> { fard: {fajr:'ontime'|...}, sunnah: {id:true}, read: {id:true} }
  // Qada (Shafi'i: every missed fard must be made up). Owed per prayer =
  //   tracked "missed" days + qadaExtra (estimates from before tracking) - qadaDone.
  // 'any' holds counts whose prayer isn't known (e.g. the old single qada counter).
  qadaExtra: { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0, any: 0 },
  qadaDone: { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0, any: 0 },
  qadaLog: {},   // 'YYYY-MM-DD' -> number of qada prayers made up that day
  qadaPlan: 5,   // qada per day the user aims for
  startDate: null, // 'YYYY-MM-DD' to count "since inception" from (default: first tracked day)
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
      ...migrateQada(raw),
    };
  } catch {
    return structuredClone(DEFAULTS);
  }
}

export const FARD_IDS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

/** Missed prayers recorded on the tracker, per prayer. */
function trackedMissed(days) {
  const m = Object.fromEntries(FARD_IDS.map((p) => [p, 0]));
  for (const d of Object.values(days || {})) for (const p of FARD_IDS) if (d.fard?.[p] === 'missed') m[p]++;
  return m;
}

/** Older versions kept one number (qada). Carry it over into the per-prayer model once. */
function migrateQada(raw) {
  const extra = { ...DEFAULTS.qadaExtra, ...(raw.qadaExtra || {}) };
  const done = { ...DEFAULTS.qadaDone, ...(raw.qadaDone || {}) };
  if (!raw.qadaDone && typeof raw.qada === 'number') {
    const tracked = Object.values(trackedMissed(raw.days)).reduce((a, b) => a + b, 0);
    if (raw.qada > tracked) extra.any = raw.qada - tracked; // added by hand with +
    else done.any = tracked - raw.qada;                      // made up with −
  }
  return { qadaExtra: extra, qadaDone: done, qadaLog: raw.qadaLog || {}, qadaPlan: raw.qadaPlan || 5 };
}

/** { perPrayer: {fajr:{missed,extra,done,owed}...}, any, total } */
export function qadaSummary() {
  const m = trackedMissed(state.days);
  const perPrayer = {};
  let total = 0;
  for (const p of FARD_IDS) {
    const owed = Math.max(0, m[p] + (state.qadaExtra[p] || 0) - (state.qadaDone[p] || 0));
    perPrayer[p] = { missed: m[p], extra: state.qadaExtra[p] || 0, done: state.qadaDone[p] || 0, owed };
    total += owed;
  }
  const any = Math.max(0, (state.qadaExtra.any || 0) - (state.qadaDone.any || 0));
  total += any;
  const made = FARD_IDS.reduce((a, p) => a + (state.qadaDone[p] || 0), 0) + (state.qadaDone.any || 0);
  return { perPrayer, any, total, made };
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
    if (status) d.fard[prayer] = status; else delete d.fard[prayer];
    save();
  },

  /** Record one qada prayer made up (or undo with delta -1). Falls back to the 'any' bucket. */
  makeUpQada(prayer, delta, today) {
    const sum = qadaSummary();
    let bucket = prayer;
    if (delta > 0 && sum.perPrayer[prayer].owed === 0) {
      if (sum.any > 0) bucket = 'any'; else return false;
    }
    if (delta < 0 && (state.qadaDone[prayer] || 0) === 0) {
      if ((state.qadaDone.any || 0) > 0) bucket = 'any'; else return false;
    }
    state.qadaDone[bucket] = Math.max(0, (state.qadaDone[bucket] || 0) + delta);
    state.qadaLog[today] = Math.max(0, (state.qadaLog[today] || 0) + delta);
    save();
    return true;
  },

  /** Add (or remove) estimated missed prayers, e.g. from before you started tracking. */
  addQadaEstimate(prayer, n) {
    state.qadaExtra[prayer] = Math.max(0, (state.qadaExtra[prayer] || 0) + n);
    save();
  },

  /** Tick a recommended surah as read for that date; returns the new state. */
  toggleRead(dateKey, id) {
    const d = this.day(dateKey);
    d.read ||= {};
    const v = !d.read[id];
    if (v) d.read[id] = true; else delete d.read[id];
    save();
    return v;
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
