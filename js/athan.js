// Athaan alarms & prayer notifications.
// Works in the Android app (Capacitor + LocalNotifications plugin), where alarms fire
// even when the app is closed. In a normal browser this module does nothing.
import { getPrayerTimes } from './praytimes.js';
import { store } from './store.js';

const PRAYERS = [
  { id: 'fajr', en: 'Fajr' }, { id: 'dhuhr', en: 'Dhuhr' }, { id: 'asr', en: 'Asr' },
  { id: 'maghrib', en: 'Maghrib' }, { id: 'isha', en: 'Isha' },
];
// Channel IDs are versioned: Android never lets an app change a channel's sound after it's created.
const CH = { athan: 'athan_v1', fajr: 'athan_fajr_v1', notify: 'prayer_v1', remind: 'reminder_v1' };
const DAYS_AHEAD = 14;

export const DEFAULT_ATHAN = { fajr: 'athan', dhuhr: 'athan', asr: 'athan', maghrib: 'athan', isha: 'athan', reminder: 0, volume: 0.6, widgetTheme: 'cream' };

const cap = () => window.Capacitor;
export const isNative = () => !!cap()?.isNativePlatform?.();
const LN = () => cap()?.Plugins?.LocalNotifications;
// Native athaan player (newer APKs): real alarms that play the athaan on the alarm
// stream with MediaPlayer, so it rings even when the phone is on silent.
const ATH = () => cap()?.Plugins?.Athan;
export const hasPlayer = () => isNative() && !!cap()?.isPluginAvailable?.('Athan');

export function athanSettings() {
  if (!store.settings.athan) store.settings.athan = { ...DEFAULT_ATHAN };
  return store.settings.athan;
}

// Created natively by newer APKs (MainActivity.java); their sound plays on the ALARM
// volume, so the athaan rings even when the phone is on silent/vibrate.
const ALARM_CH = { athan: 'athan_alarm_v1', fajr: 'athan_fajr_alarm_v1' };
let alarmVolume = false;

let channelsReady = false;
async function ensureChannels() {
  if (channelsReady) return;
  const ln = LN();
  try {
    const { channels } = await ln.listChannels();
    const ids = channels.map((c) => c.id);
    alarmVolume = ids.includes(ALARM_CH.athan) && ids.includes(ALARM_CH.fajr);
  } catch { alarmVolume = false; }
  if (alarmVolume) {
    CH.athan = ALARM_CH.athan;
    CH.fajr = ALARM_CH.fajr;
  } else {
    // older APK: fall back to plugin-made channels (notification volume)
    await ln.createChannel({ id: CH.athan, name: 'Athaan', description: 'Full athaan at prayer time', importance: 5, sound: 'athan.mp3', vibration: true, visibility: 1 });
    await ln.createChannel({ id: CH.fajr, name: 'Fajr athaan', description: 'Fajr athaan', importance: 5, sound: 'athan_fajr.mp3', vibration: true, visibility: 1 });
  }
  await ln.createChannel({ id: CH.notify, name: 'Prayer time', description: 'Notification with the normal sound', importance: 4, vibration: true, visibility: 1 });
  await ln.createChannel({ id: CH.remind, name: 'Reminder before prayer', description: 'Heads-up before a prayer', importance: 3, visibility: 1 });
  channelsReady = true;
}

/** Permission + exact-alarm status, for the settings screen. */
export async function status() {
  if (!isNative()) return { native: false };
  const ln = LN();
  const perm = await ln.checkPermissions().catch(() => ({ display: 'unknown' }));
  let exact = 'granted';
  try { exact = (await ln.checkExactNotificationSetting()).exact_alarm; } catch { /* older Android: always allowed */ }
  const pending = await ln.getPending().catch(() => ({ notifications: [] }));
  await ensureChannels().catch(() => {});
  let player = null;
  if (hasPlayer()) player = await ATH().status().catch(() => null);
  return { native: true, display: perm.display, exact, pending: pending.notifications.length, alarmVolume, player };
}

export async function requestPermission() {
  if (!isNative()) return;
  await LN().requestPermissions();
}

export async function openExactAlarmSettings() {
  if (!isNative()) return;
  try { await LN().changeExactNotificationSetting(); } catch { /* not needed on this Android version */ }
}

// stable positive 32-bit id per (day, prayer, kind)
const nid = (date, idx, kind) => (Math.floor(date.getTime() / 86400000) % 100000) * 100 + idx * 10 + kind;

let busy = null;
/** Cancel everything pending and schedule the next DAYS_AHEAD days. Safe to call often. */
export function reschedule() {
  if (!isNative()) return Promise.resolve();
  if (busy) return busy;
  busy = (async () => {
    const s = store.settings;
    if (s.lat == null) return;
    const ln = LN();
    const perm = await ln.checkPermissions();
    if (perm.display !== 'granted') return;
    await ensureChannels();
    const a = athanSettings();

    const pending = await ln.getPending();
    if (pending.notifications.length) await ln.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });

    const now = Date.now();
    const list = [];
    const alarms = []; // for the native athaan player
    const usePlayer = hasPlayer();
    const base = new Date();
    for (let d = 0; d < DAYS_AHEAD; d++) {
      const day = new Date(base.getFullYear(), base.getMonth(), base.getDate() + d, 12);
      const t = getPrayerTimes(day, s);
      const friday = day.getDay() === 5;
      PRAYERS.forEach((p, i) => {
        const mode = a[p.id];
        const at = t[p.id];
        if (mode === 'off' || !at) return;
        const name = p.id === 'dhuhr' && friday ? "Jumu'ah" : p.en;
        if (at.getTime() > now && mode === 'athan' && usePlayer) {
          alarms.push({ id: nid(day, i, 1), at: at.getTime(), fajr: p.id === 'fajr', title: `${name} · ${fmt(at)}`, body: `It's time for ${name}. Hayya 'ala-s-salah 🕌` });
        } else if (at.getTime() > now) {
          list.push({
            id: nid(day, i, 1),
            title: `${name} · ${fmt(at)}`,
            body: mode === 'athan' ? `It's time for ${name}. Hayya 'ala-s-salah 🕌` : `It's time for ${name} 🕌`,
            channelId: mode === 'athan' ? (p.id === 'fajr' ? CH.fajr : CH.athan) : CH.notify,
            schedule: { at, allowWhileIdle: true },
            extra: { route: '#/today' },
          });
        }
        if (a.reminder > 0) {
          const pre = new Date(at.getTime() - a.reminder * 60000);
          if (pre.getTime() > now) {
            list.push({
              id: nid(day, i, 2),
              title: `${name} in ${a.reminder} minutes`,
              body: `${name} starts at ${fmt(at)}. Time to make wudu.`,
              channelId: CH.remind,
              schedule: { at: pre, allowWhileIdle: true },
            });
          }
        }
      });
    }
    if (list.length) await ln.schedule({ notifications: list });
    if (usePlayer) {
      await ATH().setVolume({ volume: a.volume ?? 0.6 });
      await ATH().schedule({ alarms });
    }
    applyWidgetTheme(a.widgetTheme || 'cream');
  })().catch((e) => console.warn('athan reschedule failed', e)).finally(() => { busy = null; });
  return busy;
}

/** Fires a test athaan 5 seconds from now. */
export async function test(kind = 'athan') {
  if (!isNative()) return;
  if (hasPlayer()) {
    await ATH().setVolume({ volume: athanSettings().volume ?? 0.6 });
    await ATH().play({ fajr: kind === 'fajr' });
    return 'now';
  }
  await requestPermission();
  await ensureChannels();
  await LN().schedule({
    notifications: [{
      id: 999001,
      title: 'Test athaan',
      body: 'This is how your prayer alarm will sound.',
      channelId: kind === 'fajr' ? CH.fajr : CH.athan,
      schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true },
    }],
  });
}

const fmt = (d) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

/** Stop an athaan that is playing. */
export async function stop() {
  if (hasPlayer()) await ATH().stop();
}

export const WIDGET_THEMES = [['cream', 'Light cream'], ['green', 'Dark green'], ['glass', 'See-through'], ['black', 'Black & gold']];
/** Older APKs have no widget: ignore quietly. */
function applyWidgetTheme(t) {
  if (hasPlayer() && ATH()?.setWidgetTheme) return ATH().setWidgetTheme({ theme: t }).catch(() => {});
}
export async function setWidgetTheme(t) {
  athanSettings().widgetTheme = t;
  await applyWidgetTheme(t);
}

/** Save a new athaan volume (0..1) and apply it straight away. */
export async function setVolume(v) {
  athanSettings().volume = v;
  if (hasPlayer()) await ATH().setVolume({ volume: v });
}
