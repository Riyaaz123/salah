// Builds data/quran/short.json from tools/short-ayahs.txt and the app's own Qur'an data.
// The rotation visits every listed ayah once, in a shuffled order, before any repeats:
// slot k -> item (k * stride + offset) mod N, with stride coprime to N.
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const refs = readFileSync(new URL('tools/short-ayahs.txt', root), 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
const meta = JSON.parse(readFileSync(new URL('data/quran/meta.json', root), 'utf8')).surahs;
const seen = new Set();
const items = refs.map((ref) => {
  if (seen.has(ref)) throw new Error('duplicate ' + ref);
  seen.add(ref);
  const [s, r] = ref.split(':');
  const [a, to = a] = r.split('-').map(Number);
  const n = Number(s);
  if (!meta[n - 1] || to > meta[n - 1].ayahs || a > to) throw new Error('bad ref ' + ref);
  const d = JSON.parse(readFileSync(new URL(`data/quran/s/${n}.json`, root), 'utf8'));
  const multi = to > a;
  const dig = (x) => String(x).replace(/\d/g, (c) => '٠١٢٣٤٥٦٧٨٩'[c]);
  const ar = [], en = [];
  for (let i = a; i <= to; i++) { ar.push(d.ar[i - 1] + (multi ? ` ﴿${dig(i)}﴾` : '')); en.push(d.en[i - 1]); }
  return { s: n, a, to, ref, surah: meta[n - 1].en, ar: ar.join(' '), en: en.join(' ') };
});
const N = items.length;
const gcd = (x, y) => (y ? gcd(y, x % y) : x);
let stride = Math.round(N * 0.381966); // golden-ratio step spreads neighbours apart
while (gcd(stride, N) !== 1) stride++;
const start = items.findIndex((x) => x.ref === '2:152');
writeFileSync(new URL('data/quran/short.json', root), JSON.stringify({ slotHours: 24, stride, offset: start, items }));
const long = items.filter((x) => x.en.length > 160 || x.ar.length > 170);
console.log(`${N} ayahs, stride ${stride}, start ${items[start].ref}. Longest en ${Math.max(...items.map((x) => x.en.length))}, ar ${Math.max(...items.map((x) => x.ar.length))}`);
for (const x of long) console.log('  long:', x.ref, x.en.length, x.ar.length, x.en);
