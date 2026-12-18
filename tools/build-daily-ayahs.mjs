// Builds data/daily-ayahs.json: a curated rotation of short, self-contained ayahs.
// Text is fetched from api.alquran.cloud (Tanzil Uthmani + Sahih International), never typed by hand.
// Run: node tools/build-daily-ayahs.mjs
import { writeFileSync, mkdirSync } from 'node:fs';

const REFS = [
  '1:5-6', '2:45', '2:152', '2:153', '2:155-156', '2:186', '2:201', '2:238', '2:269',
  '3:8', '3:31', '3:92', '3:134', '3:139', '3:160', '3:173', '3:200',
  '4:28', '6:162-163', '7:23', '7:56', '7:199', '7:204', '8:46',
  '9:51', '9:129', '10:57', '10:62', '11:6', '11:115', '12:86', '4:110',
  '13:28', '14:7', '14:40-41', '15:49', '16:18', '16:97', '16:128',
  '17:80', '17:82', '18:10', '18:46', '18:109', '19:96', '20:25-28', '20:46',
  '21:83', '21:87', '21:89', '21:107', '23:1-2', '23:97-98', '23:118',
  '25:63', '25:74', '26:78-82', '27:62', '8:2', '29:2', '29:69',
  '33:41-42', '33:56', '39:53', '40:44', '40:60', '41:34', '47:7',
  '49:10', '50:16', '51:56', '51:58', '55:13', '55:26-27', '55:60',
  '57:16', '59:22', '59:23', '64:16', '65:3', '67:2', '70:5', '71:10-12',
  '73:9', '87:14-15', '87:16-17', '89:27-30', '93:3-5', '93:6-8', '94:5-8',
  '95:4-6', '96:1-5', '97:1-5', '99:7-8', '103:1-3', '110:3', '112:1-4',
];

const API = 'https://api.alquran.cloud/v1';
const cache = new Map();
async function surah(n) {
  if (!cache.has(n)) {
    const r = await fetch(`${API}/surah/${n}/editions/quran-uthmani,en.sahih`);
    const j = await r.json();
    if (j.code !== 200) throw new Error(`surah ${n}: ${j.status}`);
    cache.set(n, j.data);
    await new Promise((res) => setTimeout(res, 150)); // be gentle with the free API
  }
  return cache.get(n);
}

const toArabicDigits = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
function stripBasmala(s, a, text) {
  if (s === 1 || s === 9 || a !== 1) return text;
  const w = text.trim().split(/\s+/);
  return w.length > 4 && w[0].startsWith('بِسْمِ') ? w.slice(4).join(' ') : text;
}

const out = [];
for (const ref of REFS) {
  const [s, range] = ref.split(':');
  const [from, to = from] = range.split('-').map(Number);
  const [ar, en] = await surah(Number(s));
  if (to > ar.numberOfAyahs) throw new Error(`${ref}: surah ${s} has only ${ar.numberOfAyahs} ayahs`);
  const pick = (ed) => ed.ayahs.filter((x) => x.numberInSurah >= from && x.numberInSurah <= to);
  const multi = to > from;
  out.push({
    ref,
    s: Number(s), a: from, to,
    surah: ar.englishName,
    ar: pick(ar).map((x) => stripBasmala(Number(s), x.numberInSurah, x.text) + (multi ? ` ﴿${toArabicDigits(x.numberInSurah)}﴾` : '')).join(' '),
    en: pick(en).map((x) => x.text).join(' '),
  });
  process.stdout.write('.');
}
mkdirSync(new URL('../data/', import.meta.url), { recursive: true });
writeFileSync(new URL('../data/daily-ayahs.json', import.meta.url), JSON.stringify({
  source: 'Arabic: Tanzil Uthmani text. English: Sahih International. Via api.alquran.cloud.',
  ayahs: out,
}, null, 1));
const lens = out.map((x) => x.en.length).sort((a, b) => a - b);
console.log(`\n${out.length} ayahs written. English length: min ${lens[0]}, median ${lens[lens.length >> 1]}, max ${lens.at(-1)}`);
for (const x of out.filter((x) => x.en.length > 330)) console.log('  long:', x.ref, x.en.length);
