// Builds the app's own copy of the Qur'an text, so the reader and the widget never depend on a live API.
//   Arabic: Indo-Pak script, Quran.com API v4 (text_indopak)
//   English: Sahih International, api.alquran.cloud (en.sahih)
// Output:
//   data/quran/meta.json        surah list (number, names, ayah count, type)
//   data/quran/s/<n>.json       { ar: [...], en: [...] } per surah, for the reader
//   data/quran/ar-indopak.txt   6236 lines, one ayah per line (for the Android widget)
//   data/quran/en-sahih.txt     6236 lines, same order
// Run: node tools/build-quran-data.mjs
import { writeFileSync, mkdirSync } from 'node:fs';

const getJSON = async (url) => {
  const r = await fetch(url, { headers: { 'User-Agent': 'SalahApp-build/1.0' } });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.json();
};

const ip = (await getJSON('https://api.quran.com/api/v4/quran/verses/indopak')).verses.sort((a, b) => a.id - b.id);
const en = (await getJSON('https://api.alquran.cloud/v1/quran/en.sahih')).data.surahs;
const meta = (await getJSON('https://api.alquran.cloud/v1/surah')).data;
const chapters = (await getJSON('https://api.quran.com/api/v4/chapters')).chapters;

if (ip.length !== 6236) throw new Error(`expected 6236 Indo-Pak ayahs, got ${ip.length}`);
const clean = (s) => s.replace(/\uFEFF/g, '').replace(/\s+/g, ' ').trim();

const out = new URL('../data/quran/', import.meta.url);
mkdirSync(new URL('s/', out), { recursive: true });

const arLines = [];
const enLines = [];
let k = 0;
for (let n = 1; n <= 114; n++) {
  const count = meta[n - 1].numberOfAyahs;
  const ar = [];
  for (let a = 1; a <= count; a++, k++) {
    const v = ip[k];
    if (v.verse_key !== `${n}:${a}`) throw new Error(`order mismatch at ${n}:${a} (got ${v.verse_key})`);
    ar.push(clean(v.text_indopak));
  }
  const e = en[n - 1].ayahs.map((x) => clean(x.text));
  if (e.length !== count) throw new Error(`English count mismatch in surah ${n}`);
  writeFileSync(new URL(`s/${n}.json`, out), JSON.stringify({ ar, en: e }));
  arLines.push(...ar);
  enLines.push(...e);
}

writeFileSync(new URL('meta.json', out), JSON.stringify({
  source: 'Arabic: Indo-Pak script from Quran.com API (text_indopak). English: Sahih International via api.alquran.cloud.',
  surahs: meta.map((s, i) => ({
    n: s.number, ar: chapters[i].name_arabic, en: s.englishName, meaning: s.englishNameTranslation,
    ayahs: s.numberOfAyahs, type: s.revelationType,
  })),
}));
writeFileSync(new URL('ar-indopak.txt', out), arLines.join('\n') + '\n');
writeFileSync(new URL('en-sahih.txt', out), enLines.join('\n') + '\n');
console.log(`OK: ${arLines.length} ayahs, ${enLines.length} translations`);
