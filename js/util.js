export const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const fmtTime = (d) =>
  d instanceof Date && !isNaN(d) ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : '--:--';

export function fmtCountdown(ms) {
  if (ms < 0) ms = 0;
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m ${String(s).padStart(2, '0')}s`;
}

export const HIJRI_MONTHS = [
  'Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' al-Thani", 'Jumada al-Ula', 'Jumada al-Akhirah',
  'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhu al-Qa'dah", 'Dhu al-Hijjah',
];

/** Hijri date via the browser's Umm al-Qura calendar, with a +/- day offset for local moon sighting. */
export function hijri(date = new Date(), offset = 0) {
  const d = new Date(date.getTime() + offset * 86400000);
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(d);
    const get = (t) => parseInt(parts.find((p) => p.type === t)?.value, 10);
    const day = get('day'), month = get('month'), year = get('year');
    return { day, month, year, monthName: HIJRI_MONTHS[month - 1], label: `${day} ${HIJRI_MONTHS[month - 1]} ${year} AH` };
  } catch {
    return { day: 0, month: 0, year: 0, monthName: '', label: '' };
  }
}

export function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2200);
}

export function vibrate(ms = 15) {
  if (navigator.vibrate) navigator.vibrate(ms);
}
