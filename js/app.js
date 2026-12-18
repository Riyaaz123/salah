import { getPrayerTimes, METHODS } from './praytimes.js';
import { store, dateKey, save as saveNow, qadaSummary } from './store.js';
import { sunnahForDay, recommend, byId } from './sunnah.js';
import { CATEGORIES } from './adhkar.js';
import { SLOTS, GRADE, activeSlots, upcomingSlot } from './surahs.js';
import { LIFE } from './life.js';
import * as Q from './quran.js';
import * as Athan from './athan.js';
import { esc, fmtTime, hijri, toast, vibrate } from './util.js';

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

// Sunnah attached to each prayer (from the app's own sunnah guide in sunnah.js)
// Sunnah mu'akkadah chips under each prayer (Shafi'i madhab). Asr has no emphasised rawatib.
function prayerSunnah(id, date) {
  const fri = date.getDay() === 5;
  const ramadan = hijri(date, store.settings.hijriOffset).month === 9;
  switch (id) {
    case 'fajr': return [['Before', [['fajr_before', '2', 'Sunnah']]]];
    case 'sunrise': return [['After', [['duha', '2–8', 'Duha']]]];
    case 'dhuhr': return fri
      ? [['Before', [['jumuah_before', '2', 'Sunnah']]], ['After', [['jumuah_after', '2', 'Sunnah']]]]
      : [['Before', [['dhuhr_before', '2', 'Sunnah']]], ['After', [['dhuhr_after', '2', 'Sunnah']]]];
    case 'maghrib': return [['After', [['maghrib_after', '2', 'Sunnah']]]];
    case 'isha': return [
      ['After', [['isha_after', '2', 'Sunnah'], ...(ramadan ? [['tarawih', '20', 'Tarawih']] : []), ['witr', '1–11', 'Witr']]],
      ['Night', [['tahajjud', '', 'Tahajjud']]],
    ];
    default: return [];
  }
}
const ICON = { fajr: '🌄', sunrise: '🌅', dhuhr: '☀️', asr: '🌤️', maghrib: '🌇', isha: '🌙' };

function fmtLeft(ms) {
  if (ms < 0) ms = 0;
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000);
  if (h) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m >= 10) return `${m}m`;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

/** Which time window we're in right now, how long it lasts, and what's next. */
function timeWindow(now) {
  const t = timesFor(now);
  const yIsha = timesFor(addDays(now, -1)).isha;
  const tFajr = timesFor(addDays(now, 1)).fajr;
  const duhaStart = new Date(t.sunrise.getTime() + 20 * 60000);
  const duhaEnd = new Date(t.dhuhr.getTime() - 10 * 60000);
  const dhuhr = now.getDay() === 5 ? "Jumu'ah" : 'Dhuhr';
  const W = (label, from, until, endsWhat, next, nextAt, note) => ({ label, from, until, endsWhat, next, nextAt, note });
  if (now < t.fajr) return W('Isha', yIsha, t.fajr, 'Isha ends at Fajr', 'Fajr', t.fajr, 'Night time: Tahajjud and du\'a in the last third');
  if (now < t.sunrise) return W('Fajr', t.fajr, t.sunrise, 'Fajr ends at sunrise', dhuhr, t.dhuhr);
  if (now < duhaStart) return W('Sunrise', t.sunrise, duhaStart, 'No salah until the sun has risen', dhuhr, t.dhuhr, `Fajr ended at ${fmtTime(t.sunrise)} · Duha starts ${fmtTime(duhaStart)}`);
  if (now < duhaEnd) return W('Duha', duhaStart, duhaEnd, 'Duha ends just before Dhuhr', dhuhr, t.dhuhr, `Fajr ended at ${fmtTime(t.sunrise)}`);
  if (now < t.dhuhr) return W('Zawal', duhaEnd, t.dhuhr, 'Sun at its peak, wait for Dhuhr', dhuhr, t.dhuhr);
  if (now < t.asr) return W(dhuhr, t.dhuhr, t.asr, `${dhuhr} ends at Asr`, 'Asr', t.asr);
  if (now < t.maghrib) return W('Asr', t.asr, t.maghrib, 'Asr ends at Maghrib', 'Maghrib', t.maghrib, 'Best to pray before the sun turns yellow');
  if (now < t.isha) return W('Maghrib', t.maghrib, t.isha, 'Maghrib ends at Isha', 'Isha', t.isha);
  return W('Isha', t.isha, tFajr, 'Isha ends at Fajr', 'Fajr', tFajr, 'Pray Witr before you sleep');
}

function timeCard(now) {
  const w = timeWindow(now);
  const pct = Math.min(100, Math.max(0, ((now - w.from) / (w.until - w.from)) * 100));
  return `
  <section class="card timecard">
    <div class="tc-row">
      <div class="tc-now">
        <div class="tc-label">Now · ${esc(w.label)}</div>
        <div class="tc-big"><span data-countdown="${w.until.getTime()}">${fmtLeft(w.until - now)}</span> <small>left</small></div>
        <div class="tc-sub">${esc(w.endsWhat)} · ${fmtTime(w.until)}</div>
      </div>
      <div class="tc-next">
        <div class="tc-label">Next · ${esc(w.next)}</div>
        <div class="tc-mid">${fmtTime(w.nextAt)}</div>
        <div class="tc-sub">in <span data-countdown="${w.nextAt.getTime()}">${fmtLeft(w.nextAt - now)}</span></div>
      </div>
    </div>
    <div class="tc-bar"><div data-progress-from="${w.from.getTime()}" data-progress-to="${w.until.getTime()}" style="width:${pct}%"></div></div>
    <div class="tc-foot"><span>${w.note ? esc(w.note) : ''}</span><span>📍 ${esc(store.settings.city || 'My location')}</span></div>
  </section>`;
}

function weekStrip(selectedKey) {
  const days = [...Array(14)].map((_, i) => addDays(new Date(), -13 + i));
  return `
  <div class="weekstrip">
    ${days.map((d) => {
      const k = dateKey(d);
      const f = store.state.days[k]?.fard || {};
      return `<a class="wday ${k === selectedKey ? 'sel' : ''}" href="#/today?d=${k}">
        <span class="wd">${isToday(k) ? 'Today' : d.toLocaleDateString([], { weekday: 'short' })}</span>
        <span class="wn">${d.getDate()}</span>
        <span class="wdots">${FARD.map((p) => `<i class="${f[p.id] ? 'd-' + f[p.id] : ''}"></i>`).join('')}</span>
      </a>`;
    }).join('')}
  </div>`;
}

function sunnahChips(id, key, day) {
  const groups = prayerSunnah(id, parseKey(key));
  if (!groups.length) return '';
  const chip = ([sid, n, txt]) => {
    const on = !!day.sunnah[sid];
    return `<button class="schip ${on ? 'on' : ''}" data-action="chip" data-id="${sid}" data-key="${key}" title="${esc(byId[sid]?.title || txt)}"><span class="sc-box">${on ? '✓' : ''}</span>${n ? `<b>${n}</b>&nbsp;·&nbsp;` : ''}${esc(txt)}</button>`;
  };
  return `<div class="chiprow">${groups.map(([label, items]) => `<span class="chip-group"><span class="chip-label">${label}</span>${items.map(chip).join('')}</span>`).join('')}</div>`;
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
  const curLabel = today ? timeWindow(now).label : null;
  const doneFard = FARD.filter((p) => day.fard[p.id] && day.fard[p.id] !== 'missed').length;
  const sunnahToday = sunnahForDay({ weekday: date.getDay(), hijri: h });
  const doneSunnah = sunnahToday.filter((s) => day.sunnah[s.id]).length;
  const st = streaks();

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

  const ends = { fajr: `until ${fmtTime(t.sunrise)}`, dhuhr: `until ${fmtTime(t.asr)}`, asr: `until ${fmtTime(t.maghrib)}`, maghrib: `until ${fmtTime(t.isha)}`, isha: 'until Fajr', sunrise: 'Fajr ends' };
  const row = (id, en, ar) => {
    const isSunrise = id === 'sunrise';
    const s = day.fard[id];
    const isCur = curLabel && (curLabel === en || (isSunrise && ['Sunrise', 'Duha', 'Zawal'].includes(curLabel)));
    const future = today && t[id] > now;
    const markAttrs = `data-action="mark" data-prayer="${id}" data-key="${key}"`;
    return `
    <li class="prow ${isCur ? 'current' : ''} ${future ? 'future' : ''} ${isSunrise ? 'sunrise' : ''}">
      <div class="p-icon">${ICON[id]}</div>
      <div class="p-main" ${isSunrise ? '' : markAttrs}>
        <div class="p-head"><span class="p-en">${en}</span><span class="ar">${ar}</span></div>
        <div class="p-when"><strong>${fmtTime(t[id])}</strong> <span class="muted">· ${ends[id]}</span>${isCur ? ' <span class="now-pill">now</span>' : ''}</div>
        ${s ? `<div class="p-status s-${s}">${STATUS[s].label}</div>` : ''}
      </div>
      ${isSunrise ? '<span></span>' : `<button class="tick ${s ? 't-' + s : ''}" ${markAttrs} aria-label="Mark ${en}">${s ? STATUS[s].icon : ''}</button>`}
      ${sunnahChips(id, key, day)}
    </li>`;
  };

  return `
  <header class="top">
    <div class="row between">
      <div>
        <h1>${today ? 'Today' : date.toLocaleDateString([], { weekday: 'long' })}</h1>
        <div class="muted small">${date.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })} · ${esc(h.label)}</div>
      </div>
      <a class="streak" href="#/more">🔥 ${st.cur ? `${st.cur} day streak` : 'Start your streak'}</a>
    </div>
  </header>
  ${weekStrip(key)}
  ${!today ? '<a class="pill" href="#/today">‹ Back to today</a>' : ''}

  ${today ? timeCard(now) : ''}

  <section class="card">
    <div class="row between"><h2>Salah</h2><span class="badge">${doneFard}/5 prayed</span></div>
    <ul class="prows">
      ${row('fajr', 'Fajr', 'الفجر')}
      ${row('sunrise', 'Sunrise', 'الشروق')}
      ${row('dhuhr', friday ? "Jumu'ah" : 'Dhuhr', friday ? 'الجمعة' : 'الظهر')}
      ${row('asr', 'Asr', 'العصر')}
      ${row('maghrib', 'Maghrib', 'المغرب')}
      ${row('isha', 'Isha', 'العشاء')}
    </ul>
    <div class="muted small center hint">Tap the circle to mark a salah · tap a sunnah to tick it off</div>
    ${qadaSummary().total > 0 ? `<div class="qada-note">Qada to make up: <strong>${qadaSummary().total}</strong> · <a href="#/more">dashboard</a></div>` : ''}
  </section>

  <section class="card ayah-card" id="ayah-card" data-key="${key}"></section>
  <section class="card hadith-card" id="hadith-card"></section>

  ${today ? readNowCard(now) : ''}

  ${suggest}

  <section class="card">
    <div class="row between"><h2>Sunnah ${today ? 'today' : ''}</h2><a class="badge link" href="#/sunnah?d=${key}">${doneSunnah}/${sunnahToday.length} · view all</a></div>
    <div class="progress"><div style="width:${sunnahToday.length ? (doneSunnah / sunnahToday.length) * 100 : 0}%"></div></div>
  </section>`;
}

function viewSunnah({ params, parts }) {
  if (parts[1] === 'life') return viewLife();
  if (parts[1] === 'hadith') return viewHadithList();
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
    <div class="row between"><strong>${done} of ${items.length} done</strong><span class="muted small">Sunnah mu'akkadah · Shafi'i madhab</span></div>
    <div class="progress"><div style="width:${(done / items.length) * 100}%"></div></div>
  </section>
  <a class="card continue" href="#/sunnah/life"><span>🌿 Sunnah of daily life</span><strong>How the Prophet ﷺ woke, ate, dressed, slept and treated people ›</strong></a>
  <section class="card hadith-card" id="hadith-card"></section>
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
      ? `<div class="quran-slot" data-quran="${item.quran}"${item.en ? ` data-en="${esc(item.en)}"` : ''}><div class="muted small">Loading Qur'an text…</div></div>`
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
  ${cat.intro ? `<section class="card virtues">${cat.intro.map(([t, r]) => `<p>“${esc(t)}” <span class="ref">${esc(r)}</span></p>`).join('')}</section>` : ''}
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
  if (parts[1] === 'daily') return viewReadings();
  if (parts[1]) return `<div id="surah-view"><header class="top"><a class="back" href="#/quran">‹ Qur'an</a><h1>Loading…</h1></header></div>`;
  const q = store.state.quran;
  return `
  <header class="top"><h1>Qur'an</h1></header>
  ${q.lastSurah ? `<a class="card continue" href="#/quran/${q.lastSurah}/${q.lastAyah}"><span>📖 Continue reading</span><strong id="continue-label">Surah ${q.lastSurah}, ayah ${q.lastAyah}</strong></a>` : ''}
  ${q.bookmarks.length ? `<section class="card"><h2>🔖 Bookmarks</h2><div class="chips">${q.bookmarks.map((b) => `<a class="chip" href="#/quran/${b.s}/${b.a}">${esc(b.label || `${b.s}:${b.a}`)}</a>`).join('')}</div></section>` : ''}
  <a class="card continue" href="#/quran/daily"><span>🗓 Daily surahs</span><strong>What to read morning, evening, night and Jumu'ah ›</strong></a>
  <input class="input search" placeholder="Search surah by name or number…" data-input="surah-filter">
  <div id="surah-list"><p class="muted center pad">Loading surahs…</p></div>`;
}

async function hydrateQuran() {
  const { parts } = route();
  if (parts[0] !== 'quran' || parts[1] === 'daily') return;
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
        ${store.settings.showTranslation ? `<div class="en">${esc(el.dataset.en || p.en)}</div>` : ''}`;
    } catch {
      el.innerHTML = `<div class="muted small">Connect to the internet once to load this Qur'an passage (${esc(el.dataset.quran)}). It will be saved for offline use.</div>`;
    }
  }
}

const offlineMsg = () => `<section class="card"><p>📶 Couldn't load the Qur'an text. Connect to the internet once and it will be saved for offline reading.</p></section>`;

// ---------- daily surahs ----------
/** The date a reading counts for: before Fajr it still belongs to last night. */
function readKey(now = new Date()) {
  return now < timesFor(now).fajr ? dateKey(addDays(now, -1)) : dateKey(now);
}

function readingRow(it, key, read) {
  const g = GRADE[it.grade];
  const on = !!read[it.id];
  return `
  <div class="reading ${on ? 'on' : ''}">
    <button class="tick ${on ? 't-ontime' : ''}" data-action="read-toggle" data-id="${it.id}" data-key="${key}" aria-label="Mark ${esc(it.title)} as read">${on ? '✓' : ''}</button>
    <div class="grow">
      <div class="r-title">${esc(it.title)}</div>
      <div class="chips">${it.links.map(([l, h]) => `<a class="chip" href="${h}">${esc(l)}</a>`).join('')}</div>
      <div class="r-why">${esc(it.why)}</div>
      <div class="r-ref"><span class="grade ${g.cls}">${g.label}</span> <span class="ref">${esc(it.ref)}</span></div>
    </div>
  </div>`;
}

function readNowCard(now) {
  const t = timesFor(now);
  const ids = activeSlots(now, t);
  const key = readKey(now);
  const read = store.day(key).read || {};
  const slots = SLOTS.filter((s) => ids.includes(s.id));
  if (!slots.length) {
    const up = upcomingSlot(now, t);
    return up ? `<section class="card"><div class="row between"><h2>📖 Read today</h2><a class="badge link" href="#/quran/daily">all</a></div>
      <p class="muted small">Next: <strong>${up.slot.icon} ${esc(up.slot.title)}</strong> readings from Asr (${fmtTime(up.at)}). After this salah: Ayat al-Kursi and the Mu'awwidhat.</p></section>` : '';
  }
  return `
  <section class="card">
    <div class="row between"><h2>📖 Read now</h2><a class="badge link" href="#/quran/daily">all daily surahs</a></div>
    ${slots.map((s) => {
      const done = s.items.filter((i) => read[i.id]).length;
      return `<div class="slot-head">${s.icon} <strong>${esc(s.title)}</strong> <span class="muted small">· ${done}/${s.items.length} read</span></div>
        ${s.items.map((i) => readingRow(i, key, read)).join('')}`;
    }).join('')}
  </section>`;
}

function viewReadings() {
  const now = new Date();
  const active = hasLocation() ? activeSlots(now, timesFor(now)) : [];
  const key = readKey(now);
  const read = store.day(key).read || {};
  const order = [...SLOTS].sort((a, b) => active.includes(b.id) - active.includes(a.id));
  return `
  <header class="top"><a class="back" href="#/quran">‹ Qur'an</a><h1>🗓 Daily surahs</h1>
    <div class="muted small">What the Sunnah recommends reading, and when. Tick them off as you go; ticks reset each day.</div></header>
  ${order.map((s) => `
    <section class="card ${active.includes(s.id) ? 'slot-now' : ''}">
      <div class="row between"><h2>${s.icon} ${esc(s.title)}</h2>${active.includes(s.id) ? '<span class="now-pill">now</span>' : ''}</div>
      <div class="muted small">${esc(s.when)}</div>
      ${s.items.map((i) => readingRow(i, key, read)).join('')}
    </section>`).join('')}
  <p class="muted small pad">"Weak chain" narrations are included because the scholars, an-Nawawi among them, allow acting on them for virtuous deeds. They are marked so you know.</p>`;
}

// ---------- dashboard ----------
const PRAYER_NAME = Object.fromEntries(FARD.map((p) => [p.id, p.en]));
const RAKAHS = { fajr: 2, dhuhr: 4, asr: 4, maghrib: 3, isha: 4 };

/** First day to count from: the chosen start date, else the first day anything was logged. */
function inceptionKey() {
  if (store.state.startDate) return store.state.startDate;
  const keys = Object.keys(store.state.days).filter((k) => Object.keys(store.state.days[k].fard || {}).length).sort();
  return keys[0] || dateKey();
}

/** Lifetime counts from inception to now. Today only counts prayers whose time has started. */
function lifetimeStats() {
  const start = parseKey(inceptionKey());
  const now = new Date();
  const todayKey = dateKey(now);
  const tToday = hasLocation() ? timesFor(now) : null;
  const per = Object.fromEntries(FARD.map((p) => [p.id, { jamaah: 0, ontime: 0, late: 0, missed: 0, none: 0 }]));
  let days = 0;
  for (let d = new Date(start); dateKey(d) <= todayKey; d = addDays(d, 1)) {
    const k = dateKey(d);
    days++;
    const f = store.state.days[k]?.fard || {};
    for (const p of FARD) {
      const s = f[p.id];
      if (s && per[p.id][s] !== undefined) per[p.id][s]++;
      else if (k !== todayKey || (tToday && now >= tToday[p.id])) per[p.id].none++;
    }
    if (days > 40000) break; // safety
  }
  const sum = { jamaah: 0, ontime: 0, late: 0, missed: 0, none: 0 };
  for (const p of FARD) for (const s of Object.keys(sum)) sum[s] += per[p.id][s];
  const due = sum.jamaah + sum.ontime + sum.late + sum.missed + sum.none;
  const prayed = sum.jamaah + sum.ontime + sum.late;
  return { start, days, per, sum, due, prayed };
}

const SEGMENTS = [
  ['jamaah', 'In jama\'ah', 'var(--jamaah)'],
  ['ontime', 'On time', 'var(--ok)'],
  ['late', 'Late', 'var(--late)'],
  ['missed', 'Missed', 'var(--miss)'],
  ['none', 'Not logged', 'var(--line)'],
];

function stackBar(counts, total) {
  if (!total) return '<div class="stackbar empty"></div>';
  return `<div class="stackbar" role="img" aria-label="${SEGMENTS.map(([k, l]) => `${l} ${counts[k]}`).join(', ')}">${SEGMENTS
    .filter(([k]) => counts[k] > 0)
    .map(([k, l, c]) => `<span style="flex:${counts[k]};background:${c}" title="${l}: ${counts[k]} (${Math.round((counts[k] / total) * 100)}%)"></span>`)
    .join('')}</div>`;
}

const pct = (n, d) => (d ? Math.round((n / d) * 100) : 0);
const num = (n) => n.toLocaleString();

function viewDashboard() {
  const L = lifetimeStats();
  const Q = qadaSummary();
  const st = streaks();
  const plan = store.state.qadaPlan || 5;
  const daysLeft = Math.ceil(Q.total / plan);
  const finish = addDays(new Date(), daysLeft);
  const weekMade = [...Array(7)].reduce((a, _, i) => a + (store.state.qadaLog[dateKey(addDays(new Date(), -i))] || 0), 0);
  const heatDays = [...Array(14)].map((_, i) => addDays(new Date(), -13 + i));
  const sinceLabel = L.start.toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' });

  return `
  <header class="top row between">
    <h1>Dashboard</h1>
    <a class="btn small" href="#/settings">⚙️ Settings</a>
  </header>

  <section class="card">
    <div class="row between"><h2>🕌 Since you started</h2><span class="badge">${esc(sinceLabel)} · ${num(L.days)} day${L.days === 1 ? '' : 's'}</span></div>
    <div class="dash-tiles">
      <div class="tile"><strong>${num(L.prayed)}</strong><span>salah prayed</span><em>${pct(L.prayed, L.due)}% of ${num(L.due)}</em></div>
      <div class="tile"><strong>${num(L.sum.jamaah + L.sum.ontime)}</strong><span>on time</span><em>${num(L.sum.jamaah)} in jama'ah</em></div>
      <div class="tile bad"><strong>${num(L.sum.missed)}</strong><span>missed</span><em>${num(L.sum.late)} prayed late</em></div>
      <div class="tile owe"><strong>${num(Q.total)}</strong><span>qada owed</span><em>${num(Q.made)} made up</em></div>
    </div>
    ${stackBar(L.sum, L.due)}
    <div class="legend">${SEGMENTS.map(([k, l, c]) => `<span><i class="sw" style="background:${c}"></i>${l} ${num(L.sum[k])}</span>`).join('')}</div>
    ${L.sum.none ? `<p class="muted small">${num(L.sum.none)} prayers since ${esc(sinceLabel)} aren't logged. Tap a day below or on Today to fill them in. Unlogged prayers are not counted as qada.</p>` : ''}
    <details class="startdate">
      <summary>Change the start date</summary>
      <label class="field">Count from
        <input class="input" type="date" data-change="start-date" value="${esc(inceptionKey())}" max="${dateKey()}">
      </label>
      <p class="muted small">Leave it as your first tracked day, or choose the day you started using the app.</p>
    </details>
  </section>

  <section class="card">
    <h2>📋 By prayer</h2>
    <table class="ptable">
      <thead><tr><th>Prayer</th><th>Prayed</th><th>On time</th><th>Missed</th><th>Owed</th></tr></thead>
      <tbody>
        ${FARD.map((p) => {
          const c = L.per[p.id];
          const due = c.jamaah + c.ontime + c.late + c.missed + c.none;
          return `<tr>
            <td><strong>${p.en}</strong>${stackBar(c, due)}</td>
            <td>${num(c.jamaah + c.ontime + c.late)}</td>
            <td>${pct(c.jamaah + c.ontime, due)}%</td>
            <td>${num(c.missed)}</td>
            <td><strong>${num(Q.perPrayer[p.id].owed)}</strong></td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
  </section>

  <section class="card">
    <h2>🔥 Consistency</h2>
    <div class="stats">
      <div><strong>${st.cur}</strong><span>day streak</span></div>
      <div><strong>${st.best}</strong><span>best streak</span></div>
    </div>
    <div class="heat">
      <div class="heat-labels">${FARD.map((p) => `<span>${p.en[0]}</span>`).join('')}</div>
      ${heatDays.map((d) => {
        const k = dateKey(d);
        const f = store.state.days[k]?.fard || {};
        return `<a class="heat-col" href="#/today?d=${k}" title="${d.toDateString()}">${FARD.map((p) => `<span class="dot ${f[p.id] ? 'd-' + f[p.id] : ''}"></span>`).join('')}<em>${d.getDate()}</em></a>`;
      }).join('')}
    </div>
    <div class="legend"><span class="dot d-jamaah"></span>Jama'ah <span class="dot d-ontime"></span>On time <span class="dot d-late"></span>Late <span class="dot d-missed"></span>Missed</div>
    <p class="muted small">A streak counts days with all five prayed. Tap a day to fill it in or correct it.</p>
  </section>

  <section class="card qada-card" id="qada">
    <div class="row between"><h2>⏳ Qada owed</h2><span class="qada-big">${num(Q.total)}</span></div>
    ${Q.total ? '' : '<p class="muted">Alhamdulillah, you don\'t owe any qada right now.</p>'}
    <div class="qrows">
      ${FARD.map((p) => {
        const q = Q.perPrayer[p.id];
        return `<div class="qrow">
          <div class="grow"><strong>${p.en}</strong> <span class="muted small">${RAKAHS[p.id]} rak'ahs</span>
            <div class="muted small">${num(q.missed)} missed on tracker${q.extra ? ` + ${num(q.extra)} estimated` : ''}${q.done ? ` − ${num(q.done)} made up` : ''}</div></div>
          <div class="q-owed">${num(q.owed)}</div>
          <button class="btn small primary" data-action="qada-made" data-p="${p.id}" ${q.owed || Q.any ? '' : 'disabled'}>✓ Made up 1</button>
          <button class="btn small ghost" data-action="qada-undo" data-p="${p.id}" aria-label="Undo one ${p.en}" ${q.done || store.state.qadaDone.any ? '' : 'disabled'}>↶</button>
        </div>`;
      }).join('')}
      ${Q.any ? `<div class="qrow"><div class="grow"><strong>Unspecified</strong><div class="muted small">From your old qada counter, prayer not recorded. Making up any prayer reduces this once that prayer is cleared.</div></div><div class="q-owed">${num(Q.any)}</div></div>` : ''}
    </div>

    ${Q.total ? `
    <div class="qplan">
      <label class="field">My plan
        <select class="input" data-change="qada-plan">
          ${[1, 2, 3, 5, 10, 15, 20].map((n) => `<option value="${n}" ${plan === n ? 'selected' : ''}>${n} qada a day${n === 5 ? ' (one with each fard)' : ''}</option>`).join('')}
        </select>
      </label>
      <p>At <strong>${plan} a day</strong> you'll be clear in <strong>${num(daysLeft)} day${daysLeft === 1 ? '' : 's'}</strong>, in sha Allah, around <strong>${finish.toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' })}</strong>.</p>
      <p class="muted small">Made up this week: ${num(weekMade)} · all time: ${num(Q.made)}</p>
    </div>` : ''}

    <details class="qest">
      <summary>➕ Add prayers missed before you started tracking</summary>
      <p class="muted small">In the Shafi'i school every fard missed since reaching puberty (bulugh) must be made up. If you're not sure of the number, estimate on the high side, so that you are certain nothing is left.</p>
      <div class="est-grid">
        <label>Years <input class="input" type="number" min="0" max="80" id="est-y" value="0"></label>
        <label>Months <input class="input" type="number" min="0" max="11" id="est-m" value="0"></label>
        <label>Days <input class="input" type="number" min="0" max="31" id="est-d" value="0"></label>
      </div>
      <button class="btn block" data-action="qada-est">Add all 5 prayers for this period</button>
      <p class="muted small">Or adjust one prayer at a time:</p>
      ${FARD.map((p) => `<div class="row between adj-row"><span>${p.en}${Q.perPrayer[p.id].extra ? ` <span class="muted small">(${num(Q.perPrayer[p.id].extra)} estimated)</span>` : ''}</span>
        <span class="row gap">
          <button class="btn small round" data-action="qada-adj" data-p="${p.id}" data-d="-1" aria-label="Remove one ${p.en}">−</button>
          <button class="btn small round" data-action="qada-adj" data-p="${p.id}" data-d="1" aria-label="Add one ${p.en}">+</button>
        </span></div>`).join('')}
    </details>
  </section>

  <section class="card guide">
    <h2>📖 How and when to make up qada (Shafi'i)</h2>
    <details open><summary>When</summary>
      <ul>
        <li><strong>As soon as you can.</strong> A prayer missed <em>without</em> a valid excuse must be made up straight away; spend your free time on it. One missed through sleep or forgetting should also be made up promptly (recommended, not sinful to delay).</li>
        <li><strong>Any time, day or night.</strong> In the Shafi'i school qada may be prayed even in the times when voluntary prayer is disliked (after Fajr, after Asr, at sunrise and at zawal), because it has a reason.</li>
        <li><strong>Before voluntary prayers.</strong> Scholars of the school (e.g. Ibn Hajar al-Haytami) say that someone who owes prayers missed without excuse should use their time for qada instead of nafl. A simple routine: pray one qada with each fard.</li>
      </ul>
    </details>
    <details><summary>How</summary>
      <ul>
        <li><strong>Exactly like the original prayer:</strong> Fajr 2, Dhuhr 4, Asr 4, Maghrib 3, Isha 4 rak'ahs.</li>
        <li><strong>Intention:</strong> intend the specific prayer, e.g. "the fard of Dhuhr". Adding "qada" is good but not required.</li>
        <li><strong>Order:</strong> it is sunnah to pray them in order (Fajr, Dhuhr, Asr…) and to pray a recent qada before the current prayer, unless the current prayer's time is running out.</li>
        <li><strong>Recitation:</strong> follows the time you pray it, not the original prayer: aloud from Maghrib until sunrise, quietly during the day.</li>
        <li><strong>Iqamah:</strong> say the iqamah before each qada prayer.</li>
        <li><strong>Travel:</strong> a prayer missed while travelling may be shortened if made up while still travelling; if you make it up at home, pray it in full.</li>
        <li><strong>Not owed:</strong> prayers missed during menstruation or post-natal bleeding are not made up.</li>
      </ul>
    </details>
    <p class="muted small">Based on the Shafi'i school (al-Minhaj of Imam an-Nawawi and its commentaries). For your own situation, ask a local scholar.</p>
  </section>`;
}

function viewSettings() {
  const s = store.settings;
  return `
  <header class="top row between"><h1>Settings</h1><a class="btn small" href="#/more">‹ Dashboard</a></header>

  ${athanCard()}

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
    <p class="muted small">Madhab: <strong>Shafi'i</strong>. Asr begins when an object's shadow equals its length (plus the noon shadow).</p>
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

// ---------- ayah of the day ----------
// Same rotation as the Android home-screen widget: the whole Qur'an, a new ayah every 3 hours, no repeats.
async function hydrateAyah() {
  const el = document.getElementById('ayah-card');
  if (!el) return;
  try {
    const x = await Q.ayahAt(new Date());
    el.innerHTML = `
      <div class="row between"><h2>📖 ${x.daily ? 'Ayah of the day' : 'Ayah for now'}</h2><a class="badge link" href="#/quran/${x.s}/${x.a}">${esc(x.surah)} ${esc(x.ref)}</a></div>
      <div class="arabic quran">${esc(x.ar)}</div>
      ${store.settings.showTranslation ? `<div class="en">${esc(x.en)}</div>` : ''}
      <div class="row between ayah-foot"><span class="muted small">${x.daily ? 'A new ayah every day' : `Next ayah at ${fmtTime(x.nextAt)}`}${Athan.isNative() ? ' · also on your home-screen widget' : ''}</span><a class="btn small" href="#/quran/${x.s}/${x.a}">Read in context ›</a></div>`;
  } catch {
    el.remove();
  }
}

// ---------- hadith of the day & daily-life sunnah ----------
// Same daily rotation as the widget (which alternates ayah and hadith every 3 hours).
function hadithBlock(x) {
  return `
      <div class="arabic">${esc(x.ar)}</div>
      <div class="en">“${esc(x.en)}”</div>
      <div class="muted small">The Prophet ﷺ · <span class="ref">${esc(x.ref)}</span></div>`;
}

async function hydrateHadith() {
  const el = document.getElementById('hadith-card');
  if (!el) return;
  try {
    const x = await Q.hadithAt(new Date());
    el.innerHTML = `
      <div class="row between"><h2>📜 Hadith of the day</h2><a class="badge link" href="#/sunnah/hadith">All hadith ›</a></div>
      ${hadithBlock(x)}
      <div class="muted small ayah-foot">A new hadith every day${Athan.isNative() ? ' · also on your home-screen widget' : ''}</div>`;
  } catch {
    el.remove();
  }
}

function viewHadithList() {
  setTimeout(async () => {
    const el = document.getElementById('hadith-list');
    if (!el) return;
    try {
      const [d, today] = await Promise.all([Q.hadithAll(), Q.hadithAt(new Date())]);
      el.innerHTML = d.items.map((x, i) => `
        <section class="card hadith-card${i === today.i ? ' today' : ''}" id="h${i}">
          ${i === today.i ? '<span class="badge">Today</span>' : ''}${hadithBlock(x)}
        </section>`).join('');
      document.getElementById(`h${today.i}`)?.scrollIntoView({ block: 'start' });
    } catch {
      el.innerHTML = '<p class="muted center pad">Couldn\'t load the hadith. Check your connection.</p>';
    }
  });
  return `
  <header class="top"><a class="back" href="#/sunnah">‹ Sunnah</a><h1>📜 Hadith</h1>
    <div class="muted small">Short sayings of the Prophet ﷺ from Sahih al-Bukhari and Sahih Muslim. One a day, every one before any repeats.</div></header>
  <div id="hadith-list"><p class="muted center pad">Loading…</p></div>`;
}

function viewLife() {
  const lifeItem = (x) => `
    <div class="life">
      <div class="r-title">${esc(x.t)}</div>
      <div class="r-why">${esc(x.d)}</div>
      ${x.ar ? `<div class="arabic">${esc(x.ar)}</div>` : ''}
      ${x.en ? `<div class="en small">${esc(x.en)}</div>` : ''}
      <span class="ref">${esc(x.ref)}</span>
    </div>`;
  return `
  <header class="top"><a class="back" href="#/sunnah">‹ Sunnah</a><h1>🌿 Sunnah of daily life</h1>
    <div class="muted small">What the Prophet ﷺ did through his day, from authentic hadith. Follow what you can; every one is a reward.</div></header>
  <div class="chips life-nav">${LIFE.map((s) => `<button class="chip" data-action="jump" data-id="life-${s.id}">${s.icon} ${esc(s.title)}</button>`).join('')}</div>
  ${LIFE.map((s) => `
    <section class="card" id="life-${s.id}">
      <h2>${s.icon} ${esc(s.title)}</h2>
      ${s.items.map(lifeItem).join('')}
    </section>`).join('')}`;
}

// ---------- athaan settings ----------
function athanCard() {
  const a = Athan.athanSettings();
  if (!Athan.isNative()) {
    return `
  <section class="card">
    <h2>🔔 Athaan & notifications</h2>
    <p class="small">Phones only let <strong>installed apps</strong> play the athaan when the screen is off or the app is closed.
    Install the <strong>Salah Android app</strong> to get athaan alarms at every prayer time. Everything else works the same.</p>
  </section>`;
  }
  const opt = (v, cur, label) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${label}</option>`;
  return `
  <section class="card">
    <h2>🔔 Athaan & notifications</h2>
    <div id="athan-status" class="small muted">Checking permissions…</div>
    <div class="athan-grid">
      ${FARD.map((p) => `
        <label>${p.en}
          <select class="input" data-change="athan" data-key="${p.id}">
            ${opt('athan', a[p.id], '🔊 Athaan')}${opt('notify', a[p.id], '🔔 Notification')}${opt('off', a[p.id], '🔕 Off')}
          </select>
        </label>`).join('')}
      <label>Reminder before
        <select class="input" data-change="athan" data-key="reminder" data-num="1">
          ${[0, 5, 10, 15, 20, 30].map((m) => opt(m, a.reminder, m ? m + ' min before' : 'No reminder')).join('')}
        </select>
      </label>
      <label>Athaan volume
        <select class="input" data-change="athan-volume">
          ${[[0.2, 'Very soft'], [0.35, 'Soft'], [0.5, 'Medium'], [0.6, 'Medium-loud'], [0.8, 'Loud'], [1, 'Full']].map(([v, l]) => opt(v, a.volume ?? 0.6, `${l} (${Math.round(v * 100)}%)`)).join('')}
        </select>
      </label>
    </div>
    ${Athan.hasPlayer() ? `<label style="margin-top:10px;display:block">Home-screen ayah widget style
      <select class="input" data-change="widget-theme">
        ${Athan.WIDGET_THEMES.map(([v, l]) => opt(v, a.widgetTheme || 'cream', l)).join('')}
      </select>
    </label>` : ''}
    <div class="row gap wrap" style="margin-top:10px">
      <button class="btn small" data-action="athan-test">▶ Test athaan</button>
      <button class="btn small" data-action="athan-test-fajr">▶ Test Fajr athaan</button>
      ${Athan.hasPlayer() ? '<button class="btn small danger" data-action="athan-stop">■ Stop</button>' : ''}
    </div>
    <p class="muted small">Tip: on Samsung, go to Settings → Apps → Salah → Battery and choose <strong>Unrestricted</strong> so alarms are never delayed. ${Athan.hasPlayer() ? 'To stop the athaan, tap <strong>Stop athaan</strong> on its notification. The volume setting is a share of your phone\'s <strong>alarm</strong> volume.' : 'Swipe the notification away to stop the athaan.'}</p>
    <p class="muted small">Athaan recording: Masjid al-Haram, Makkah, recorded by Seyfula Islam (<a href="https://commons.wikimedia.org/wiki/File:Adhan,_Great_Mosque_of_Mecca_-_Jan_21,_2013.webm" target="_blank" rel="noopener">Wikimedia Commons</a>, CC BY 3.0).</p>
  </section>`;
}

async function hydrateAthan() {
  const el = document.getElementById('athan-status');
  if (!el) return;
  const st = await Athan.status();
  const bits = [];
  if (st.display !== 'granted') bits.push('⚠️ Notifications are blocked. <button class="btn tiny primary" data-action="athan-perm">Allow notifications</button>');
  if (st.exact === 'denied') bits.push('⚠️ Exact alarms are off, so athaan may come late. <button class="btn tiny primary" data-action="athan-exact">Turn on</button>');
  if (!bits.length) bits.push(`✅ Alarms active: ${st.pending + (st.player?.scheduled || 0)} scheduled for the next 2 weeks.`);
  bits.push(st.player
    ? '🔊 Athaan rings like an <strong>alarm clock</strong>, even when the phone is on silent.'
    : '⚠️ This version can\'t ring on silent. Install the latest Salah APK to fix this.');
  el.innerHTML = bits.join('<br>');
}

let athanTimer;
function scheduleAthan() {
  clearTimeout(athanTimer);
  athanTimer = setTimeout(() => Athan.reschedule().then(hydrateAthan), 800);
}

// ---------- render ----------
const VIEWS = { today: viewToday, sunnah: viewSunnah, duas: viewDuas, quran: viewQuran, more: viewDashboard, settings: viewSettings };

function render() {
  const r = route();
  const name = VIEWS[r.parts[0]] ? r.parts[0] : 'today';
  $app.innerHTML = VIEWS[name](r);
  document.querySelectorAll('.tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.tab === (name === 'settings' ? 'more' : name)));
  document.querySelector('.wday.sel')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  if (name === 'quran') hydrateQuran();
  if (name === 'settings') hydrateAthan();
  if (name === 'today') hydrateAyah();
  if (name === 'today' || name === 'sunnah') hydrateHadith();
  if (name === 'duas') hydrateDhikr();
}

function rerenderKeepScroll() {
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
}

window.addEventListener('hashchange', () => { closeSheet(); render(); if (route().parts[0] !== 'quran') window.scrollTo(0, 0); });

// countdown ticker: updates every [data-countdown] and progress bar each second
setInterval(() => {
  const els = document.querySelectorAll('[data-countdown]');
  if (!els.length) return;
  const now = Date.now();
  for (const el of els) {
    const ms = Number(el.dataset.countdown) - now;
    if (ms <= 0) { rerenderKeepScroll(); vibrate(200); return; }
    el.textContent = fmtLeft(ms);
  }
  document.querySelectorAll('[data-progress-from]').forEach((b) => {
    const a = Number(b.dataset.progressFrom), z = Number(b.dataset.progressTo);
    b.style.width = Math.min(100, ((now - a) / (z - a)) * 100) + '%';
  });
}, 1000);

// re-render when returning to the app (e.g. next day)
document.addEventListener('visibilitychange', () => { if (!document.hidden) { scheduleAthan(); if (!$sheet.classList.contains('open')) rerenderKeepScroll(); } });

// ---------- actions ----------
function setCity(i) {
  const [city, lat, lng] = CITIES[i];
  store.updateSettings({ city, lat, lng });
  scheduleAthan();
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
        scheduleAthan();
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
  async 'athan-perm'() { await Athan.requestPermission(); scheduleAthan(); hydrateAthan(); },
  async 'athan-exact'() { await Athan.openExactAlarmSettings(); },
  async 'athan-test'() { const now = await Athan.test('athan'); toast(now ? 'Playing athaan… tap ■ Stop to end it' : 'Athaan will play in 5 seconds…'); },
  async 'athan-test-fajr'() { const now = await Athan.test('fajr'); toast(now ? 'Playing Fajr athaan… tap ■ Stop to end it' : 'Fajr athaan will play in 5 seconds…'); },
  async 'athan-stop'() { await Athan.stop(); },
  chip(el) {
    const on = !store.day(el.dataset.key).sunnah[el.dataset.id];
    store.toggleSunnah(el.dataset.key, el.dataset.id, on);
    vibrate();
    el.classList.toggle('on', on);
    el.querySelector('.sc-box').textContent = on ? '✓' : '';
    if (on) toast('✓ ' + (byId[el.dataset.id]?.title || 'Done'));
  },
  jump(el) { document.getElementById(el.dataset.id)?.scrollIntoView({ block: 'start' }); },
  'read-toggle'(el) {
    const on = store.toggleRead(el.dataset.key, el.dataset.id);
    vibrate();
    if (on) toast('✓ Read, may Allah accept it');
    rerenderKeepScroll();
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
    document.querySelectorAll('.ayah.last').forEach((x) => { x.classList.remove('last'); const b = x.querySelector('[data-action="last-read"]'); b.classList.remove('primary'); b.textContent = '📍 Mark read here'; });
    el.closest('.ayah').classList.add('last');
    el.classList.add('primary'); el.textContent = '📍 Last read';
    toast('Saved your place ✓');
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
  'qada-made'(el) {
    if (store.makeUpQada(el.dataset.p, 1, dateKey())) { vibrate(); toast(`Qada ${PRAYER_NAME[el.dataset.p]} recorded. May Allah accept it`); }
    else toast('Nothing owed for that prayer');
    rerenderKeepScroll();
  },
  'qada-undo'(el) { if (store.makeUpQada(el.dataset.p, -1, dateKey())) toast('Undone'); rerenderKeepScroll(); },
  'qada-adj'(el) { store.addQadaEstimate(el.dataset.p, Number(el.dataset.d)); rerenderKeepScroll(); },
  'qada-est'() {
    const v = (id) => Math.max(0, Math.floor(Number(document.getElementById(id)?.value) || 0));
    const days = Math.round(v('est-y') * 365.25 + v('est-m') * 30.44 + v('est-d'));
    if (!days) { toast('Enter how long first'); return; }
    if (!confirm(`Add ${days.toLocaleString()} of each prayer (${(days * 5).toLocaleString()} in total) to your qada?`)) return;
    for (const p of FARD) store.addQadaEstimate(p.id, days);
    toast(`Added ${(days * 5).toLocaleString()} prayers to qada`);
    rerenderKeepScroll();
  },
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
  if (kind === 'qada-plan') { store.state.qadaPlan = Number(el.value); saveNow(); rerenderKeepScroll(); }
  if (kind === 'start-date' && el.value) { store.state.startDate = el.value <= dateKey() ? el.value : dateKey(); saveNow(); rerenderKeepScroll(); }
  if (kind === 'widget-theme') {
    await Athan.setWidgetTheme(el.value);
    saveNow(); toast('Widget style saved');
  }
  if (kind === 'athan-volume') {
    await Athan.setVolume(Number(el.value));
    saveNow(); toast('Volume saved. Tap ▶ Test athaan to hear it');
  }
  if (kind === 'athan') {
    Athan.athanSettings()[el.dataset.key] = el.dataset.num ? Number(el.value) : el.value;
    saveNow(); toast('Saved'); scheduleAthan();
  }
  if (kind === 'setting') {
    scheduleAthan();
    const v = el.dataset.bool ? el.checked : el.dataset.num ? Number(el.value) : el.value;
    store.updateSettings({ [el.dataset.key]: v });
    toast('Saved'); rerenderKeepScroll();
  }
  if (kind === 'adjust') {
    scheduleAthan();
    store.settings.adjust[el.dataset.key] = Number(el.value) || 0;
    saveNow(); toast('Saved');
  }
  if (kind === 'import') {
    const file = el.files[0];
    if (!file) return;
    try { store.importJSON(await file.text()); toast('Backup restored'); render(); scheduleAthan(); }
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
if (Athan.isNative()) Athan.requestPermission().then(scheduleAthan);
if ('serviceWorker' in navigator && !Athan.isNative()) navigator.serviceWorker.register('./sw.js').catch(() => {});
