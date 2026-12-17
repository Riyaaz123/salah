// Prayer time calculation (astronomical), based on the well-known PrayTimes.org algorithm.
// Returns JS Date objects for a given date and location.

const dtr = (d) => (d * Math.PI) / 180;
const rtd = (r) => (r * 180) / Math.PI;
const sin = (d) => Math.sin(dtr(d));
const cos = (d) => Math.cos(dtr(d));
const tan = (d) => Math.tan(dtr(d));
const arcsin = (x) => rtd(Math.asin(x));
const arccos = (x) => rtd(Math.acos(x));
const arctan2 = (y, x) => rtd(Math.atan2(y, x));
const arccot = (x) => rtd(Math.atan(1 / x));
const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
const fixAngle = (a) => fix(a, 360);
const fixHour = (a) => fix(a, 24);

export const METHODS = {
  MWL:     { name: 'Muslim World League',            fajr: 18,   isha: 17 },
  Karachi: { name: 'Univ. of Islamic Sciences, Karachi', fajr: 18, isha: 18 },
  ISNA:    { name: 'ISNA (North America)',           fajr: 15,   isha: 15 },
  Egypt:   { name: 'Egyptian General Authority',     fajr: 19.5, isha: 17.5 },
  Makkah:  { name: 'Umm al-Qura, Makkah',            fajr: 18.5, ishaMinutes: 90 },
};

function julian(year, month, day) {
  if (month <= 2) { year -= 1; month += 12; }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
}

function sunPosition(jd) {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = arctan2(cos(e) * sin(L), cos(L)) / 15;
  const eqt = q / 15 - fixHour(RA);
  const decl = arcsin(sin(e) * sin(L));
  return { decl, eqt };
}

/**
 * @param {Date} date  local calendar date
 * @param {{lat:number,lng:number,method:string,asr:'standard'|'hanafi',adjust?:Object}} opts
 */
export function getPrayerTimes(date, opts) {
  const { lat, lng } = opts;
  const method = METHODS[opts.method] || METHODS.MWL;
  const asrFactor = opts.asr === 'hanafi' ? 2 : 1;
  const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
  const jDate = julian(y, m, d) - lng / (15 * 24);

  const midDay = (t) => fixHour(12 - sunPosition(jDate + t).eqt);
  const sunAngleTime = (angle, t, ccw) => {
    const decl = sunPosition(jDate + t).decl;
    const noon = midDay(t);
    const T = arccos((-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat))) / 15;
    return noon + (ccw ? -T : T);
  };
  const asrTime = (factor, t) => {
    const decl = sunPosition(jDate + t).decl;
    const angle = -arccot(factor + tan(Math.abs(lat - decl)));
    return sunAngleTime(angle, t);
  };

  // initial guesses (hours), then two refinement passes
  let t = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, isha: 18 };
  for (let i = 0; i < 2; i++) {
    const p = Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v / 24]));
    t = {
      fajr: sunAngleTime(method.fajr, p.fajr, true),
      sunrise: sunAngleTime(0.833, p.sunrise, true),
      dhuhr: midDay(p.dhuhr),
      asr: asrTime(asrFactor, p.asr),
      sunset: sunAngleTime(0.833, p.sunset),
      isha: method.ishaMinutes ? 0 : sunAngleTime(method.isha, p.isha),
    };
  }

  // high-latitude safety: angle-based night portion when an angle is unreachable
  const night = fixHour(t.sunrise - t.sunset);
  const fajrMax = (method.fajr / 60) * night;
  if (isNaN(t.fajr) || fixHour(t.sunrise - t.fajr) > fajrMax) t.fajr = t.sunrise - fajrMax;
  if (method.ishaMinutes) {
    t.isha = t.sunset + method.ishaMinutes / 60;
  } else {
    const ishaMax = (method.isha / 60) * night;
    if (isNaN(t.isha) || fixHour(t.isha - t.sunset) > ishaMax) t.isha = t.sunset + ishaMax;
  }
  t.maghrib = t.sunset;

  const adj = opts.adjust || {};
  const base = Date.UTC(y, m - 1, d);
  const out = {};
  for (const key of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) {
    const utcHours = t[key] - lng / 15; // local solar -> UTC
    out[key] = new Date(base + utcHours * 3600000 + (adj[key] || 0) * 60000);
  }
  return out;
}
