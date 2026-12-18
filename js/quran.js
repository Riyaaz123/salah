// Qur'an text: the app's own copy in data/quran (built by tools/build-quran-data.mjs).
//   Arabic: Indo-Pak script (Quran.com text_indopak). English: Sahih International.
// The service worker caches every file once read, so anything read once works offline.
const BASE = new URL('../data/quran/', import.meta.url);
const mem = new Map();

function getJSON(path) {
  if (mem.has(path)) return mem.get(path);
  const p = fetch(new URL(path, BASE)).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  });
  mem.set(path, p);
  p.catch(() => mem.delete(path));
  return p;
}

export const toArabicDigits = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);

/** Al-Fatihah 1:1 in Indo-Pak script (copied from the data, not typed). */
export const BASMALA = "بِسۡمِ اللهِ الرَّحۡمٰنِ الرَّحِيۡمِ";

let metaP;
const meta = () => (metaP ||= getJSON('meta.json').then((m) => m.surahs).catch((e) => { metaP = null; throw e; }));

export async function surahList() {
  return (await meta()).map((s) => ({ n: s.n, ar: s.ar, en: s.en, meaning: s.meaning, ayahs: s.ayahs, type: s.type }));
}

export async function surah(n) {
  const [list, d] = await Promise.all([meta(), getJSON(`s/${n}.json`)]);
  const m = list[n - 1];
  return {
    n,
    name: m.ar,
    englishName: m.en,
    meaning: m.meaning,
    ayahs: d.ar.map((ar, i) => ({ n: i + 1, ar, en: d.en[i] || '' })),
  };
}

/** ref like "2:255" (single ayah), "2:285-286" (range) or "112" (whole surah). */
export async function passage(ref) {
  if (ref.includes(':')) {
    const [s, range] = ref.split(':');
    const [from, to = from] = range.split('-').map(Number);
    const d = await getJSON(`s/${Number(s)}.json`);
    const idx = [];
    for (let a = from; a <= to; a++) idx.push(a);
    const multi = idx.length > 1;
    return {
      basmala: false,
      ar: idx.map((a) => d.ar[a - 1] + (multi ? ` ﴿${toArabicDigits(a)}﴾` : '')).join(' '),
      en: idx.map((a) => (multi ? `(${a}) ` : '') + d.en[a - 1]).join(' '),
    };
  }
  const s = await surah(Number(ref));
  return {
    basmala: s.n !== 1 && s.n !== 9,
    ar: s.ayahs.map((a) => `${a.ar} ﴿${toArabicDigits(a.n)}﴾`).join(' '),
    en: s.ayahs.map((a) => `(${a.n}) ${a.en}`).join(' '),
  };
}

// ---- whole-Qur'an rotation (same formula as the Android widget) ----
// A new ayah every 3 hours. Slot k maps to ayah (k * STRIDE + OFFSET) mod 6236; STRIDE is coprime
// with 6236, so all 6236 ayahs appear once before any repeats (about 2 years 2 months).
export const TOTAL_AYAHS = 6236;
export const SLOT_HOURS = 3;
const STRIDE = 2477;
const OFFSET = 254; // start the cycle at Ayat al-Kursi

/** Local-time 3-hour slot number (stable across time zones as the phone's clock sees it). */
export function slotFor(date = new Date()) {
  const localMs = date.getTime() - date.getTimezoneOffset() * 60000;
  return Math.floor(localMs / (SLOT_HOURS * 3600000));
}

/** Global ayah index (0..6235) for a slot. */
export const ayahIndexForSlot = (slot) => (((slot * STRIDE + OFFSET) % TOTAL_AYAHS) + TOTAL_AYAHS) % TOTAL_AYAHS;

/** The ayah for a time: { s, a, ref, surah, ar, en, nextAt }. */
export async function ayahAt(date = new Date()) {
  const list = await meta();
  let i = ayahIndexForSlot(slotFor(date));
  let s = 0;
  while (i >= list[s].ayahs) { i -= list[s].ayahs; s++; }
  const n = s + 1, a = i + 1;
  const d = await getJSON(`s/${n}.json`);
  const slot = slotFor(date);
  const nextLocal = (slot + 1) * SLOT_HOURS * 3600000;
  const nextAt = new Date(nextLocal + new Date(nextLocal).getTimezoneOffset() * 60000);
  return { s: n, a, ref: `${n}:${a}`, surah: list[s].en, ar: d.ar[a - 1], en: d.en[a - 1], nextAt };
}
