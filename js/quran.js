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

/**
 * ref like "2:255" (single ayah), "2:285-286" (range), "112" (whole surah), or
 * "2:286/13-20": words 13..20 (0-based, split on spaces) of one ayah, for a du'a inside a longer ayah.
 */
export async function passage(ref) {
  const [base, words] = ref.split('/');
  if (words) {
    const [s, a] = base.split(':').map(Number);
    const [w1, w2] = words.split('-').map(Number);
    const d = await getJSON(`s/${s}.json`);
    const all = d.ar[a - 1].split(/\s+/);
    return { basmala: false, ar: all.slice(w1, w2 + 1).join(' '), en: d.en[a - 1], part: true };
  }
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

// ---- short-ayah rotation (same formula as the Android widget) ----
// data/quran/short.json: hand-picked short ayahs (tools/short-ayahs.txt). A new one every slotHours (24 = daily).
// Slot k shows item (k * stride + offset) mod N; stride is coprime with N, so every ayah
// appears once before any repeats.
/** Local-time slot number (slotHours long; 24 = one per calendar day). */
export function slotFor(date = new Date(), hours = 24) {
  const localMs = date.getTime() - date.getTimezoneOffset() * 60000;
  return Math.floor(localMs / (hours * 3600000));
}

/** The ayah for a time: { s, a, ref, surah, ar, en, nextAt }. */
export async function ayahAt(date = new Date()) {
  const d = await getJSON('short.json');
  const N = d.items.length;
  const hours = d.slotHours || 24;
  const slot = slotFor(date, hours);
  const x = d.items[(((slot * d.stride + d.offset) % N) + N) % N];
  const nextLocal = (slot + 1) * hours * 3600000;
  const nextAt = new Date(nextLocal + new Date(nextLocal).getTimezoneOffset() * 60000);
  return { s: x.s, a: x.a, ref: x.ref, surah: x.surah, ar: x.ar, en: x.en, nextAt, daily: hours === 24 };
}

// ---- hadith of the day (data/hadith/short.json, hand-picked short sahih hadith) ----
// Same rotation formula as the ayahs; the Android widget alternates between the two every 3 hours.
export async function hadithAll() {
  return getJSON('../hadith/short.json');
}

/** The hadith for a time: { ref, en, ar, i }. */
export async function hadithAt(date = new Date()) {
  const d = await hadithAll();
  const N = d.items.length;
  const slot = slotFor(date, d.slotHours || 24);
  const i = (((slot * d.stride + d.offset) % N) + N) % N;
  return { ...d.items[i], i };
}
