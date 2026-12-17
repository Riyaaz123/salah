// Qur'an text from api.alquran.cloud (Uthmani script + Sahih International translation).
// Responses are cached by the service worker, so anything read once works offline.
const API = 'https://api.alquran.cloud/v1';
const EDITIONS = 'quran-uthmani,en.sahih';
const mem = new Map();

async function getJSON(url) {
  if (mem.has(url)) return mem.get(url);
  const p = fetch(url).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  }).then((j) => {
    if (j.code !== 200) throw new Error(j.status || 'API error');
    return j.data;
  });
  mem.set(url, p);
  p.catch(() => mem.delete(url));
  return p;
}

export const toArabicDigits = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);

export const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

/** alquran.cloud prefixes the basmala onto ayah 1 of most surahs; split it off. */
function stripBasmala(surah, ayahNo, text) {
  if (surah === 1 || surah === 9 || ayahNo !== 1) return text;
  const words = text.trim().split(/\s+/);
  if (words.length > 4 && words[0].startsWith('بِسْمِ')) return words.slice(4).join(' ');
  return text;
}

export async function surahList() {
  const cached = localStorage.getItem('quran-surahs');
  if (cached) return JSON.parse(cached);
  const data = await getJSON(`${API}/surah`);
  const list = data.map((s) => ({ n: s.number, ar: s.name, en: s.englishName, meaning: s.englishNameTranslation, ayahs: s.numberOfAyahs, type: s.revelationType }));
  localStorage.setItem('quran-surahs', JSON.stringify(list));
  return list;
}

export async function surah(n) {
  const [ar, en] = await getJSON(`${API}/surah/${n}/editions/${EDITIONS}`);
  return {
    n,
    name: ar.name,
    englishName: ar.englishName,
    meaning: ar.englishNameTranslation,
    ayahs: ar.ayahs.map((a, i) => ({ n: a.numberInSurah, ar: stripBasmala(n, a.numberInSurah, a.text), en: en.ayahs[i]?.text || '' })),
  };
}

/** ref like "2:255" (single ayah) or "112" (whole surah). */
export async function passage(ref) {
  if (ref.includes(':')) {
    const [s] = ref.split(':').map(Number);
    const [ar, en] = await getJSON(`${API}/ayah/${ref}/editions/${EDITIONS}`);
    return { basmala: false, ar: stripBasmala(s, ar.numberInSurah, ar.text), en: en.text };
  }
  const s = await surah(Number(ref));
  return {
    basmala: s.n !== 1 && s.n !== 9,
    ar: s.ayahs.map((a) => `${a.ar} ﴿${toArabicDigits(a.n)}﴾`).join(' '),
    en: s.ayahs.map((a) => `(${a.n}) ${a.en}`).join(' '),
  };
}
