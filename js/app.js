import { getPrayerTimes, METHODS } from './praytimes.js';
import { store, dateKey, save as saveNow } from './store.js';
import { sunnahForDay, recommend, byId } from './sunnah.js';
import { CATEGORIES } from './adhkar.js';
import * as Q from './quran.js';
import { esc, fmtTime, fmtCountdown, hijri, toast, vibrate } from './util.js';

const $app = document.getElementById('app');
const FARD = [
  { id: 'fajr', en: 'Fajr', ar: 'الفجر' },
  { id: 'dhuhr', en: 'Dhuhr', ar: 'الظهر' },
  { id: 'asr', en: 'Asr', ar: 'العصر' },
  { id: 'maghrib', en: 'Maghrib', ar: 'المغرب' },
  { id: 'isha', en: 'Isha', ar: 'العشاء' },
];
const STATUS = {
  jamaah: { label: 'In jama\'ah', icon: '🕌' },
  ontime: { label: 'On time', icon: '✓' },
  late: { label: 'Late', icon: '⏱' },
  missed: { label: 'Missed', icon: '✕' },
};
const CITIES = [
  ['Johannesburg', -26.2041, 28.0473], ['Pretoria', -25.7479, 28.2293], ['Cape Town', -33.9249, 18.4241],
  ['Durban', -29.8587, 31.0218], ['Gqeberha (Port Elizabeth)', -33.9608, 25.6022], ['Bloemfontein', -29.0852, 26.1596],
  ['Pietermaritzburg', -29.6006, 30.3794], ['East London', -33.0153, 27.9116], ['Polokwane', -23.9045, 29.4689],
  ['Mbombela (Nelspruit)', -25.4658, 30.9853], ['Kimberley', -28.7282, 24.7499], ['Rustenburg', -25.6676, 27.2421],
  ['Lenasia', -26.3167, 27.8333], ['Laudium', -25.7889, 28.1000], ['Makkah', 21.3891, 39.8579], ['Madinah', 24.5247, 39.5692],
  ['London', 51.5072, -0.1276], ['Dubai', 25.2048, 55.2708],
];

// ---------- helpers ----------
const hasLocation = () => store.settings.lat != null && store.settings.lng != null;
const timesFor = (d) => getPrayerTimes(d, store.settings);
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const parseKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const isToday = (k) => k === dateKey();

function route() {
  const [path, query] = (location.hash.slice(2) || 'today').split('?');
  const parts = path.split('/').filter(Boolean);
  const params = Object.fromEntries(new URLSearchParams(query || ''));
  return { parts, params };
}

function nextPrayer(now = new Date()) {
  const t = timesFor(now);
  const order = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  for (const k of order) if (t[k] > now) return { key: k, time: t[k], times: t };
  return { key: 'fajr', time: timesFor(addDays(now, 1)).fajr, times: t, tomorrow: true };
}

function currentPrayer(times, now = new Date()) {
  let cur = null;
  for (const p of FARD) if (times[p.id] <= now) cur = p.id;
  if (cur === 'fajr' && now >= times.sunrise) return null; // between sunrise and Dhuhr
  return cur;
}

function context(now = new Date()) {
  const times = timesFor(now);
  const off = store.settings.hijriOffset;
  return {
    now, times,
    nextFajr: now < times.fajr ? times.fajr : timesFor(addDays(now, 1)).fajr,
    prevMaghrib: now < times.fajr ? timesFor(addDays(now, -1)).maghrib : null,
    weekday: now.getDay(),
    hijri: hijri(now, off),
    tomorrowHijri: hijri(addDays(now, 1), off),
    done: store.day(dateKey(now)).sunnah,
  };
}

function streaks() {
  const complete = (k) => {
    const f = store.state.days[k]?.fard || {};
    return FARD.every((p) => f[p.id] && f[p.id] !== 'missed');
  };
  let cur = 0;
  let d = new Date();
  if (!complete(dateKey(d))) d = addDays(d, -1);
  while (complete(dateKey(d))) { cur++; d = addDays(d, -1); }
  const keys = Object.keys(store.state.days).sort();
  let best = 0, run = 0, prev = null;
  for (const k of keys) {
    if (complete(k)) {
      run = prev && dateKey(addDays(parseKey(prev), 1)) === k ? run + 1 : 1;
      best = Math.max(best, run);
      prev = k;
    } else { run = 0; prev = null; }
  }
  return { cur, best: Math.max(best, cur) };
}

// ---------- sheet (bottom modal) ----------
const $sheet = document.getElementById('sheet');
function openSheet(html) {
  $sheet.querySelector('.sheet-body').innerHTML = html;
  $sheet.classList.add('open');
}
function closeSheet() { $sheet.classList.remove('open'); }
$sheet.addEventListener('click', (e) => { if (e.target === $sheet) closeSheet(); });

// ---------- views ----------
function locationCard() {
  return `
  <section class="card highlight">
    <h2>📍 Set your location</h2>
    <p class="muted">Prayer times are calculated for where you are. Your location stays on this phone.</p>
    <button class="btn primary block" data-action="gps">Use my current location</button>
    <div class="or">or choose a city</div>
    <select class="input" data-change="city">
      <option value="">Select a city…</option>
      ${CITIES.map(([n], i) => `<option value="${i}">${esc(n)}</option>`).join('')}
    </select>
  </section>`;
}

function viewToday({ params }) {
  if (!hasLocation()) return `<header class="top"><h1>Assalamu alaykum</h1></header>${locationCard()}`;
  const key = params.d || dateKey();
  const date = parseKey(key);
  const today = isToday(key);
  const now = new Date();
  const t = timesFor(date);
  const day = store.day(key);
  const h = hijri(date, store.settings.hijriOffset);
  const friday = date.getDay() === 5;
  const cur = today ? currentPrayer(t, now) : null;
  const np = nextPrayer(now);
  const doneFard = FARD.filter((p) => day.fard[p.id] && day.fard[p.id] !== 'missed').length;
  const sunnahToday = sunnahForDay({ weekday: date.getDay(), hijri: h });
  const doneSunnah = sunnahToday.filter((s) => day.sunnah[s.id]).length;

  let suggest = '';
  if (today) {
    const { suggestions, plans } = recommend(context(now));
    suggest = `
    <section class="card">
      <h2>✨ Suggested for you now</h2>
      ${suggestions.map((s) => `
        <div class="suggest">
          <div class="grow">
            <div class="s-title">${esc(s.title)}</div>
            <div class="s-reason">${esc(s.reason)}</div>
            <div class="s-why">${esc(s.why)} <span class="ref">${esc(s.ref)}</span></div>
          </div>
          <div class="s-actions">
            ${s.link ? `<a class="btn small" href="${s.link}">Open</a>` : ''}
            <button class="btn small primary" data-action="sunnah-done" data-id="${s.id}" data-key="${key}">Done</button>
          </div>
        </div>`).join('') || '<p class="muted">Masha\'Allah, you\'re all caught up for now.</p>'}
      ${plans.map((p) => `<div class="plan"><strong>🗓 ${esc(p.title)}</strong><br>${esc(p.text)} <span class="ref">${esc(p.ref)}</span></div>`).join('')}
    </section>`;
  }

  return `
  <header class="top">
    <div class="daynav">
      <a class="navbtn" href="#/today?d=${dateKey(addDays(date, -1))}" aria-label="Previous day">‹</a>
      <div class="grow center">
        <h1>${today ? 'Today' : date.toLocaleDateString([], { weekday: 'long' })}</h1>
        <div class="muted small">${date.toLocaleDateString([], { weekday: today ? 'long' : undefined, day: 'numeric', month: 'long', year: 'numeric' })} · ${esc(h.label)}</div>
      </div>
      ${today ? '<span class="navbtn disabled"></span>' : `<a class="navbtn" href="#/today?d=${dateKey(addDays(date, 1))}" aria-label="Next day">›</a>`}
    </div>
    ${!today ? `<a class="pill" href="#/today">Back to today</a>` : ''}
  </header>

  ${today ? `
  <section class="card next">
    <div class="next-label">${np.key === 'sunrise' ? 'Sunrise' : 'Next'}${np.key !== 'sunrise' ? `: ${FARD.find((p) => p.id === np.key).en}${np.key === 'dhuhr' && friday ? ' (Jumu\'ah)' : ''}` : ''}</div>
    <div class="next-time">${fmtTime(np.time)}</div>
    <div class="next-count" id="countdown" data-target="${np.time.getTime()}">${fmtCountdown(np.time - now)}</div>
    <div class="muted small">📍 ${esc(store.settings.city || 'My location')}</div>
  </section>` : ''}

  <section class="card">
    <div class="row between"><h2>Salah</h2><span class="badge">${doneFard}/5 prayed</span></div>
    <ul class="prayers">
      ${FARD.map((p, i) => {
        const st = day.fard[p.id];
        const future = today && t[p.id] > now;
        const name = p.id === 'dhuhr' && friday ? 'Jumu\'ah' : p.en;
        const row = `
        <li class="prayer ${cur === p.id ? 'current' : ''} ${future ? 'future' : ''}" data-action="mark" data-prayer="${p.id}" data-key="${key}">
          <div class="p-name"><span>${name}</span><span class="ar">${p.ar}</span></div>
          <div class="p-time">${fmtTime(t[p.id])}</div>
          <div class="status ${st ? 's-' + st : ''}">${st ? `${STATUS[st].icon} ${STATUS[st].label}` : future ? 'Upcoming' : 'Tap to mark'}</div>
        </li>`;
        return i === 0 ? row + `<li class="prayer sunrise"><div class="p-name"><span>Sunrise</span><span class="ar">الشروق</span></div><div class="p-time">${fmtTime(t.sunrise)}</div><div class="status muted">No salah until it rises</div></li>` : row;
      }).join('')}
    </ul>
    ${store.state.qada > 0 ? `<div class="qada-note">Qada to make up: <strong>${store.state.qada}</strong> · <a href="#/more">manage</a></div>` : ''}
  </section>

  ${suggest}

  <section class="card">
    <div class="row between"><h2>Sunnah ${today ? 'today' : ''}</h2><a class="badge link" href="#/sunnah?d=${key}">${doneSunnah}/${sunnahToday.length} · view all</a></div>
    <div class="progress"><div style="width:${sunnahToday.length ? (doneSunnah / sunnahToday.length) * 100 : 0}%"></div></div>
  </section>`;
}

function viewSunnah({ params }) {
  const key = params.d || dateKey();
  const date = parseKey(key);
  const day = store.day(key);
  const h = hijri(date, store.settings.hijriOffset);
  const items = sunnahForDay({ weekday: date.getDay(), hijri: h });
  const groups = [...new Set(items.map((s) => s.group))];
  const done = items.filter((s) => day.sunnah[s.id]).length;
  return `
  <header class="top">
    <div class="daynav">
      <a class="navbtn" href="#/sunnah?d=${dateKey(addDays(date, -1))}">‹</a>
      <div class="grow center">
        <h1>Sunnah</h1>
        <div class="muted small">${date.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })} · ${esc(h.label)}</div>
      </div>
      ${isToday(key) ? '<span class="navbtn disabled"></span>' : `<a class="navbtn" href="#/sunnah?d=${dateKey(addDays(date, 1))}">›</a>`}
    </div>
  </header>
  <section class="card">
    <div class="row between"><strong>${done} of ${items.length} done</strong><span class="muted small">"The most beloved deeds are the consistent ones, even if small." Bukhari 6464</span></div>
    <div class="progress"><div style="width:${(done / items.length) * 100}%"></div></div>
  </section>
  ${groups.map((g) => `
    <section class="card">
      <h2>${esc(g)}</h2>
      ${items.filter((s) => s.group === g).map((s) => `
        <label class="check ${day.sunnah[s.id] ? 'on' : ''}">
          <input type="checkbox" ${day.sunnah[s.id] ? 'checked' : ''} data-change="sunnah" data-id="${s.id}" data-key="${key}">
          <span class="box"></span>
          <span class="grow">
            <span class="c-title">${esc(s.title)}</span>
            <span class="c-why">${esc(s.why)} <span class="ref">${esc(s.ref)}</span></span>
          </span>
          ${s.link ? `<a class="btn small" href="${s.link}">Open</a>` : ''}
        </label>`).join('')}
    </section>`).join('')}`;
}

function viewDuas({ parts }) {
  if (parts[1] === 'mine') return viewMyDuas();
  if (parts[1]) return viewDhikrList(parts[1]);
  const day = store.day(dateKey());
  return `
  <header class="top"><h1>Du'as & Adhkar</h1></header>
  <div class="grid">
    ${CATEGORIES.map((c) => `
      <a class="tile" href="#/duas/${c.id}">
        <span class="t-icon">${c.icon}</span>
        <span class="t-title">${esc(c.title)}</span>
        <span class="t-sub">${esc(c.subtitle)}</span>
        ${c.sunnahId && day.sunnah[c.sunnahId] ? '<span class="t-done">✓ Done today</span>' : ''}
      </a>`).join('')}
    <a class="tile" href="#/duas/mine">
      <span class="t-icon">📝</span>
      <span class="t-title">My du'as</span>
      <span class="t-sub">${store.state.myDuas.length} saved: your personal list</span>
    </a>
  </div>
  <section class="card">
    <h2>📿 Tasbeeh counter</h2>
    <button class="tasbeeh" data-action="tasbeeh"><span id="tasbeeh-n">${tasbeeh}</span><small>tap to count</small></button>
    <div class="row center gap"><button class="btn small" data-action="tasbeeh-reset">Reset</button></div>
  </section>`;
}
let tasbeeh = 0;
const counters = new Map(); // `${cat}:${id}` -> count

function dhikrCard(catId, item) {
  const s = store.settings;
  const k = `${catId}:${item.id}`;
  const n = counters.get(k) || 0;
  const target = item.count || 1;
  const done = n >= target;
  return `
  <article class="dhikr ${done ? 'done' : ''}" data-action="count" data-k="${k}" data-target="${target}">
    ${item.title ? `<div class="d-title">${esc(item.title)}</div>` : ''}
    ${item.quran
      ? `<div class="quran-slot" data-quran="${item.quran}"><div class="muted small">Loading Qur'an text…</div></div>`
      : `<div class="arabic">${esc(item.arabic)}</div>
         ${s.showTransliteration && item.translit ? `<div class="translit">${esc(item.translit)}</div>` : ''}
         ${s.showTranslation && item.en ? `<div class="en">${esc(item.en)}</div>` : ''}`}
    ${item.note ? `<div class="note">💡 ${esc(item.note)}</div>` : ''}
    <div class="d-foot">
      <span class="ref">${esc(item.ref || '')}</span>
      ${target > 1 || catId !== 'everyday' ? `<span class="counter">${Math.min(n, target)} / ${target}</span>` : ''}
    </div>
  </article>`;
}

function viewDhikrList(catId) {
  const cat = CATEGORIES.find((c) => c.id === catId);
  if (!cat) return '<p>Not found</p>';
  const doneToday = cat.sunnahId && store.day(dateKey()).sunnah[cat.sunnahId];
  return `
  <header class="top"><a class="back" href="#/duas">‹ Du'as</a><h1>${cat.icon} ${esc(cat.title)}</h1><div class="muted small">${esc(cat.subtitle)}${cat.id !== 'everyday' ? ' · tap a card to count' : ''}</div></header>
  ${cat.items.map((it) => dhikrCard(catId, it)).join('')}
  ${cat.sunnahId ? `<button class="btn primary block sticky-btn" data-action="sunnah-done" data-id="${cat.sunnahId}" data-key="${dateKey()}" ${doneToday ? 'disabled' : ''}>${doneToday ? '✓ Completed today' : 'Mark as completed today'}</button>` : ''}`;
}

function viewMyDuas() {
  const list = store.state.myDuas;
  return `
  <header class="top"><a class="back" href="#/duas">‹ Du'as</a><h1>📝 My du'as</h1><div class="muted small">Du'as you want to remember: for yourself, family, anything.</div></header>
  <button class="btn primary block" data-action="dua-new">+ Add a du'a</button>
  ${list.length ? '' : '<p class="muted center pad">No du\'as yet. Add the ones you make often, or ones you\'ve been asked to make.</p>'}
  ${list.map((d) => `
    <article class="dhikr">
      <div class="row between"><div class="d-title">${esc(d.title)}</div>
        <div><button class="btn small" data-action="dua-edit" data-id="${d.id}">Edit</button></div></div>
      ${d.arabic ? `<div class="arabic">${esc(d.arabic)}</div>` : ''}
      ${d.translation ? `<div class="en">${esc(d.translation)}</div>` : ''}
      ${d.notes ? `<div class="note">${esc(d.notes)}</div>` : ''}
    </article>`).join('')}`;
}

function duaForm(d = {}) {
  return `
  <h2>${d.id ? 'Edit du\'a' : 'New du\'a'}</h2>
  <form data-submit="dua" data-id="${d.id || ''}">
    <label class="field">Title<input class="input" name="title" required value="${esc(d.title || '')}" placeholder="e.g. For my parents"></label>
    <label class="field">Arabic (optional)<textarea class="input arabic-input" name="arabic" dir="rtl" rows="3">${esc(d.arabic || '')}</textarea></label>
    <label class="field">Meaning / words<textarea class="input" name="translation" rows="3">${esc(d.translation || '')}</textarea></label>
    <label class="field">Notes (optional)<input class="input" name="notes" value="${esc(d.notes || '')}" placeholder="When to read it, source…"></label>
    <div class="row gap">
      <button class="btn primary grow" type="submit">Save</button>
      ${d.id ? `<button class="btn danger" type="button" data-action="dua-delete" data-id="${d.id}">Delete</button>` : ''}
    </div>
  </form>`;
}

function viewQuran({ parts }) {
  if (parts[1]) return `<div id="surah-view"><header class="top"><a class="back" href="#/quran">‹ Qur'an</a><h1>Loading…</h1></header></div>`;
  const q = store.state.quran;
  return `
  <header class="top"><h1>Qur'an</h1></header>
  ${q.lastSurah ? `<a class="card continue" href="#/quran/${q.lastSurah}/${q.lastAyah}"><span>📖 Continue reading</span><strong id="continue-label">Surah ${q.lastSurah}, ayah ${q.lastAyah}</strong></a>` : ''}
  ${q.bookmarks.length ? `<section class="card"><h2>🔖 Bookmarks</h2><div class="chips">${q.bookmarks.map((b) => `<a class="chip" href="#/quran/${b.s}/${b.a}">${esc(b.label || `${b.s}:${b.a}`)}</a>`).join('')}</div></section>` : ''}
  <input class="input search" placeholder="Search surah by name or number…" data-input="surah-filter">
  <div id="surah-list"><p class="muted center pad">Loading surahs…</p></div>`;
}

async function hydrateQuran() {
  const { parts } = route();
  if (parts[0] !== 'quran') return;
  if (!parts[1]) {
    try {
      const list = await Q.surahList();
      const el = document.getElementById('surah-list');
      if (!el) return;
      el.innerHTML = list.map((s) => `
        <a class="surah" href="#/quran/${s.n}" data-name="${esc((s.en + ' ' + s.meaning + ' ' + s.n).toLowerCase())}">
          <span class="s-num">${s.n}</span>
          <span class="grow"><strong>${esc(s.en)}</strong><span class="muted small block">${esc(s.meaning)} · ${s.ayahs} ayahs · ${s.type}</span></span>
          <span class="ar s-ar">${esc(s.ar)}</span>
        </a>`).join('');
      const q = store.state.quran;
      const cl = document.getElementById('continue-label');
      if (cl && q.lastSurah) cl.textContent = `${list[q.lastSurah - 1].en} · ayah ${q.lastAyah}`;
    } catch {
      document.getElementById('surah-list').innerHTML = offlineMsg();
    }
    return;
  }
  const n = Number(parts[1]);
  const scrollTo = Number(parts[2]) || null;
  const box = document.getElementById('surah-view');
  try {
    const s = await Q.surah(n);
    const q = store.state.quran;
    const showEn = store.settings.showTranslation;
    box.innerHTML = `
    <header class="top">
      <a class="back" href="#/quran">‹ Qur'an</a>
      <div class="row between">
        <div><h1>${esc(s.englishName)}</h1><div class="muted small">${esc(s.meaning)} · ${s.ayahs.length} ayahs</div></div>
        <div class="ar big">${esc(s.name)}</div>
      </div>
      <div class="row gap wrap">
        <button class="btn small" data-action="toggle-translation">${showEn ? 'Hide' : 'Show'} translation</button>
        ${n > 1 ? `<a class="btn small" href="#/quran/${n - 1}">‹ Prev surah</a>` : ''}
        ${n < 114 ? `<a class="btn small" href="#/quran/${n + 1}">Next surah ›</a>` : ''}
      </div>
    </header>
    ${n !== 1 && n !== 9 ? `<div class="basmala">${Q.BASMALA}</div>` : ''}
    ${s.ayahs.map((a) => {
      const bm = q.bookmarks.some((b) => b.s === n && b.a === a.n);
      const last = q.lastSurah === n && q.lastAyah === a.n;
      return `
      <article class="ayah ${last ? 'last' : ''}" id="ayah-${a.n}">
        <div class="arabic quran">${esc(a.ar)} <span class="ayah-no">﴿${Q.toArabicDigits(a.n)}﴾</span></div>
        ${showEn ? `<div class="en">${esc(a.en)}</div>` : ''}
        <div class="a-foot">
          <span class="muted small">${n}:${a.n}</span>
          <span class="row gap">
            <button class="btn tiny ${last ? 'primary' : ''}" data-action="last-read" data-s="${n}" data-a="${a.n}">${last ? '📍 Last read' : '📍 Mark read here'}</button>
            <button class="btn tiny ${bm ? 'primary' : ''}" data-action="bookmark" data-s="${n}" data-a="${a.n}" data-label="${esc(s.englishName)} ${a.n}">🔖</button>
          </span>
        </div>
      </article>`;
    }).join('')}
    <div class="row center gap pad">
      ${n < 114 ? `<a class="btn primary" href="#/quran/${n + 1}">Next surah ›</a>` : ''}
    </div>`;
    if (scrollTo) document.getElementById(`ayah-${scrollTo}`)?.scrollIntoView({ block: 'center' });
    else window.scrollTo(0, 0);
  } catch {
    box.innerHTML = `<header class="top"><a class="back" href="#/quran">‹ Qur'an</a></header>${offlineMsg()}`;
  }
}

async function hydrateDhikr() {
  const slots = document.querySelectorAll('.quran-slot[data-quran]');
  for (const el of slots) {
    try {
      const p = await Q.passage(el.dataset.quran);
      el.innerHTML = `
        ${p.basmala ? `<div class="basmala small">${Q.BASMALA}</div>` : ''}
        <div class="arabic quran">${esc(p.ar)}</div>
        ${store.settings.showTranslation ? `<div class="en">${esc(p.en)}</div>` : ''}`;
    } catch {
      el.innerHTML = `<div class="muted small">Connect to the internet once to load this Qur'an passage (${esc(el.dataset.quran)}). It will be saved for offline use.</div>`;
    }
  }
}

const offlineMsg = () => `<section class="card"><p>📶 Couldn't load the Qur'an text. Connect to the internet once and it will be saved for offline reading.</p></section>`;

function viewMore() {
  const s = store.settings;
  const st = streaks();
  // last 7 days stats
  let total = 0, prayed = 0, onTime = 0;
  for (let i = 0; i < 7; i++) {
    const f = store.state.days[dateKey(addDays(new Date(), -i))]?.fard || {};
    for (const p of FARD) {
      total++;
      if (f[p.id] && f[p.id] !== 'missed') prayed++;
      if (f[p.id] === 'ontime' || f[p.id] === 'jamaah') onTime++;
    }
  }
  const days = [...Array(14)].map((_, i) => addDays(new Date(), -13 + i));
  return `
  <header class="top"><h1>Progress & settings</h1></header>

  <section class="card">
    <h2>📊 Your progress</h2>
    <div class="stats">
      <div><strong>${st.cur}</strong><span>day streak</span></div>
      <div><strong>${st.best}</strong><span>best streak</span></div>
      <div><strong>${total ? Math.round((prayed / total) * 100) : 0}%</strong><span>prayed (7d)</span></div>
      <div><strong>${total ? Math.round((onTime / total) * 100) : 0}%</strong><span>on time (7d)</span></div>
    </div>
    <div class="heat">
      <div class="heat-labels">${FARD.map((p) => `<span>${p.en[0]}</span>`).join('')}</div>
      ${days.map((d) => {
        const k = dateKey(d);
        const f = store.state.days[k]?.fard || {};
        return `<a class="heat-col" href="#/today?d=${k}" title="${d.toDateString()}">${FARD.map((p) => `<span class="dot ${f[p.id] ? 'd-' + f[p.id] : ''}"></span>`).join('')}<em>${d.getDate()}</em></a>`;
      }).join('')}
    </div>
    <div class="legend"><span class="dot d-jamaah"></span>Jama'ah <span class="dot d-ontime"></span>On time <span class="dot d-late"></span>Late <span class="dot d-missed"></span>Missed</div>
    <p class="muted small">Tap a day to fill in or correct it.</p>
  </section>

  <section class="card">
    <h2>⏳ Qada (missed prayers to make up)</h2>
    <div class="row center gap">
      <button class="btn round" data-action="qada" data-d="-1">−</button>
      <div class="qada-n">${store.state.qada}</div>
      <button class="btn round" data-action="qada" data-d="1">+</button>
    </div>
    <p class="muted small center">Marking a prayer as "Missed" adds 1. Tap − each time you make one up.</p>
  </section>

  <section class="card">
    <h2>📍 Location</h2>
    <p>${hasLocation() ? `<strong>${esc(s.city || 'My location')}</strong> <span class="muted small">(${(+s.lat).toFixed(3)}, ${(+s.lng).toFixed(3)})</span>` : '<span class="muted">Not set</span>'}</p>
    <button class="btn block" data-action="gps">Use my current location</button>
    <select class="input" data-change="city">
      <option value="">Or choose a city…</option>
      ${CITIES.map(([n], i) => `<option value="${i}" ${s.city === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}
    </select>
  </section>

  <section class="card">
    <h2>🕰 Prayer time calculation</h2>
    <label class="field">Method
      <select class="input" data-change="setting" data-key="method">
        ${Object.entries(METHODS).map(([k, m]) => `<option value="${k}" ${s.method === k ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}
      </select>
    </label>
    <label class="field">Asr
      <select class="input" data-change="setting" data-key="asr">
        <option value="standard" ${s.asr === 'standard' ? 'selected' : ''}>Shafi'i, Maliki, Hanbali (standard)</option>
        <option value="hanafi" ${s.asr === 'hanafi' ? 'selected' : ''}>Hanafi</option>
      </select>
    </label>
    <details>
      <summary>Fine-tune minutes (match your masjid's timetable)</summary>
      <div class="adjust">
        ${['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].map((k) => `
          <label>${k[0].toUpperCase() + k.slice(1)}<input class="input" type="number" inputmode="numeric" value="${s.adjust[k]}" data-change="adjust" data-key="${k}"></label>`).join('')}
      </div>
    </details>
    <label class="field">Hijri date adjustment (local moon sighting)
      <select class="input" data-change="setting" data-key="hijriOffset" data-num="1">
        ${[-2, -1, 0, 1, 2].map((v) => `<option value="${v}" ${s.hijriOffset === v ? 'selected' : ''}>${v > 0 ? '+' : ''}${v} day${Math.abs(v) === 1 ? '' : 's'}</option>`).join('')}
      </select>
    </label>
    <p class="muted small">Today: ${esc(hijri(new Date(), s.hijriOffset).label)}</p>
  </section>

  <section class="card">
    <h2>🔤 Display</h2>
    <label class="switch"><input type="checkbox" ${s.showTranslation ? 'checked' : ''} data-change="setting" data-key="showTranslation" data-bool="1"><span>Show English translation</span></label>
    <label class="switch"><input type="checkbox" ${s.showTransliteration ? 'checked' : ''} data-change="setting" data-key="showTransliteration" data-bool="1"><span>Show transliteration</span></label>
  </section>

  <section class="card">
    <h2>💾 Backup</h2>
    <p class="muted small">Your data lives only on this phone. Export a backup now and then, especially before changing phones.</p>
    <div class="row gap">
      <button class="btn grow" data-action="export">Export backup</button>
      <label class="btn grow">Import backup<input type="file" accept="application/json,.json" hidden data-change="import"></label>
    </div>
  </section>

  <section class="card">
    <h2>📲 Install on your phone</h2>
    <p class="small"><strong>iPhone (Safari):</strong> tap Share, then <em>Add to Home Screen</em>.<br><strong>Android (Chrome):</strong> tap ⋮, then <em>Install app</em> / <em>Add to Home screen</em>.</p>
  </section>

  <p class="muted small center pad">Prayer times are calculated astronomically. Always check them against your local masjid's timetable.<br>Qur'an text: Tanzil Uthmani · Translation: Sahih International.</p>
  <div class="center"><button class="btn small danger" data-action="reset">Erase all data</button></div>`;
}

// ---------- render ----------
const VIEWS = { today: viewToday, sunnah: viewSunnah, duas: viewDuas, quran: viewQuran, more: viewMore };

function render() {
  const r = route();
  const name = VIEWS[r.parts[0]] ? r.parts[0] : 'today';
  $app.innerHTML = VIEWS[name](r);
  document.querySelectorAll('.tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.tab === name));
  if (name === 'quran') hydrateQuran();
  if (name === 'duas') hydrateDhikr();
}

function rerenderKeepScroll() {
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
}

window.addEventListener('hashchange', () => { closeSheet(); render(); if (route().parts[0] !== 'quran') window.scrollTo(0, 0); });

// countdown ticker
setInterval(() => {
  const el = document.getElementById('countdown');
  if (!el) return;
  const ms = Number(el.dataset.target) - Date.now();
  if (ms <= 0) { rerenderKeepScroll(); vibrate(200); return; }
  el.textContent = fmtCountdown(ms);
}, 1000);

// re-render when returning to the app (e.g. next day)
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$sheet.classList.contains('open')) rerenderKeepScroll(); });

// ---------- actions ----------
function setCity(i) {
  const [city, lat, lng] = CITIES[i];
  store.updateSettings({ city, lat, lng });
  toast(`Location set to ${city}`);
  rerenderKeepScroll();
}

const ACTIONS = {
  gps() {
    if (!navigator.geolocation) return toast('Location not available on this device');
    toast('Getting your location…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        // label with the nearest known city if close by
        let best = null, bestD = Infinity;
        for (const [n, la, ln] of CITIES) { const d = Math.hypot(la - lat, (ln - lng) * Math.cos((lat * Math.PI) / 180)); if (d < bestD) { bestD = d; best = n; } }
        store.updateSettings({ lat, lng, city: bestD < 0.5 ? `Near ${best}` : 'My location' });
        toast('Location saved');
        rerenderKeepScroll();
      },
      () => toast('Couldn\'t get location. Choose a city instead.'),
      { enableHighAccuracy: false, timeout: 15000 },
    );
  },
  mark(el) {
    const { prayer, key } = el.dataset;
    const p = FARD.find((x) => x.id === prayer);
    const cur = store.day(key).fard[prayer];
    openSheet(`
      <h2>${p.en} <span class="ar">${p.ar}</span></h2>
      <div class="options">
        ${Object.entries(STATUS).map(([k, v]) => `<button class="opt s-${k} ${cur === k ? 'sel' : ''}" data-action="set-status" data-prayer="${prayer}" data-key="${key}" data-status="${k}"><span>${v.icon}</span>${v.label}${k === 'missed' ? '<small>adds 1 to qada</small>' : ''}</button>`).join('')}
      </div>
      ${cur ? `<button class="btn block" data-action="set-status" data-prayer="${prayer}" data-key="${key}" data-status="">Clear</button>` : ''}`);
  },
  'set-status'(el) {
    const { prayer, key, status } = el.dataset;
    store.setFard(key, prayer, status || null);
    vibrate();
    closeSheet();
    rerenderKeepScroll();
    if (status && status !== 'missed') {
      const day = store.day(key);
      if (FARD.every((p) => day.fard[p.id] && day.fard[p.id] !== 'missed')) toast('All 5 prayers done. Alhamdulillah! 🤍');
    }
  },
  'sunnah-done'(el) {
    store.toggleSunnah(el.dataset.key, el.dataset.id, true);
    vibrate();
    toast(`✓ ${byId[el.dataset.id]?.title || 'Done'}`);
    rerenderKeepScroll();
  },
  count(el) {
    const { k, target } = el.dataset;
    const n = (counters.get(k) || 0) + 1;
    if (n > Number(target)) return;
    counters.set(k, n);
    el.querySelector('.counter') && (el.querySelector('.counter').textContent = `${n} / ${target}`);
    if (n >= Number(target)) { el.classList.add('done'); vibrate(60); } else vibrate(10);
  },
  tasbeeh() { tasbeeh++; document.getElementById('tasbeeh-n').textContent = tasbeeh; vibrate(tasbeeh % 33 === 0 ? 80 : 10); },
  'tasbeeh-reset'() { tasbeeh = 0; document.getElementById('tasbeeh-n').textContent = 0; },
  'dua-new'() { openSheet(duaForm()); },
  'dua-edit'(el) { openSheet(duaForm(store.state.myDuas.find((d) => d.id === el.dataset.id))); },
  'dua-delete'(el) {
    if (!confirm('Delete this du\'a?')) return;
    store.state.myDuas = store.state.myDuas.filter((d) => d.id !== el.dataset.id);
    saveNow();
    closeSheet(); rerenderKeepScroll();
  },
  'last-read'(el) {
    const s = Number(el.dataset.s), a = Number(el.dataset.a);
    Object.assign(store.state.quran, { lastSurah: s, lastAyah: a });
    store.toggleSunnah(dateKey(), 'quran', true);
    document.querySelectorAll('.ayah.last').forEach((x) => { x.classList.remove('last'); const b = x.querySelector('[data-action="last-read"]'); b.classList.remove('primary'); b.textContent = '📍 Mark read here'; });
    el.closest('.ayah').classList.add('last');
    el.classList.add('primary'); el.textContent = '📍 Last read';
    toast('Saved. Qur\'an reading marked for today ✓');
  },
  bookmark(el) {
    const s = Number(el.dataset.s), a = Number(el.dataset.a);
    const q = store.state.quran;
    const i = q.bookmarks.findIndex((b) => b.s === s && b.a === a);
    if (i >= 0) { q.bookmarks.splice(i, 1); el.classList.remove('primary'); toast('Bookmark removed'); }
    else { q.bookmarks.push({ s, a, label: el.dataset.label }); el.classList.add('primary'); toast('Bookmarked 🔖'); }
    saveNow();
  },
  'toggle-translation'() { store.updateSettings({ showTranslation: !store.settings.showTranslation }); hydrateQuran(); },
  qada(el) { store.state.qada = Math.max(0, store.state.qada + Number(el.dataset.d)); saveNow(); rerenderKeepScroll(); },
  export() {
    const blob = new Blob([store.exportJSON()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `salah-backup-${dateKey()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  reset() {
    if (!confirm('Erase ALL your tracking, du\'as and settings from this phone? This cannot be undone. Export a backup first if unsure.')) return;
    store.reset(); render(); toast('All data erased');
  },
};


document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  if (el.tagName === 'A') return;
  const fn = ACTIONS[el.dataset.action];
  if (fn) { e.preventDefault(); fn(el, e); }
});

document.addEventListener('change', async (e) => {
  const el = e.target;
  const kind = el.dataset.change;
  if (!kind) return;
  if (kind === 'city' && el.value !== '') setCity(Number(el.value));
  if (kind === 'sunnah') { store.toggleSunnah(el.dataset.key, el.dataset.id, el.checked); vibrate(); rerenderKeepScroll(); }
  if (kind === 'setting') {
    const v = el.dataset.bool ? el.checked : el.dataset.num ? Number(el.value) : el.value;
    store.updateSettings({ [el.dataset.key]: v });
    toast('Saved'); rerenderKeepScroll();
  }
  if (kind === 'adjust') {
    store.settings.adjust[el.dataset.key] = Number(el.value) || 0;
    saveNow(); toast('Saved');
  }
  if (kind === 'import') {
    const file = el.files[0];
    if (!file) return;
    try { store.importJSON(await file.text()); toast('Backup restored'); render(); }
    catch (err) { toast(`Import failed: ${err.message}`); }
  }
});

document.addEventListener('input', (e) => {
  if (e.target.dataset.input === 'surah-filter') {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll('.surah').forEach((a) => { a.style.display = !q || a.dataset.name.includes(q) ? '' : 'none'; });
  }
});

document.addEventListener('submit', (e) => {
  const f = e.target;
  if (f.dataset.submit !== 'dua') return;
  e.preventDefault();
  const data = Object.fromEntries(new FormData(f));
  const list = store.state.myDuas;
  if (f.dataset.id) Object.assign(list.find((d) => d.id === f.dataset.id), data);
  else list.unshift({ id: Date.now().toString(36), ...data });
  saveNow(); closeSheet(); toast('Du\'a saved'); rerenderKeepScroll();
});

// ---------- boot ----------
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
