// Sunnah acts, when they apply, and context-aware suggestions.

export const SUNNAH = [
  // Sunnah prayers (rawatib): the 12 rak'ahs of Umm Habibah's hadith, plus Witr, Duha, Tahajjud
  { id: 'fajr_before',  group: 'Prayers', title: '2 rak\'ahs before Fajr', why: '"The two rak\'ahs of Fajr are better than the world and all it contains."', ref: 'Muslim 725' },
  { id: 'dhuhr_before', group: 'Prayers', title: '4 rak\'ahs before Dhuhr', why: 'Part of the 12 daily rak\'ahs for which a house is built in Jannah. (At least 2 are emphasised in the Shafi\'i school.)', ref: 'Muslim 728, Tirmidhi 415' },
  { id: 'dhuhr_after',  group: 'Prayers', title: '2 rak\'ahs after Dhuhr', why: 'Part of the 12 daily rak\'ahs: a house in Jannah.', ref: 'Tirmidhi 415' },
  { id: 'maghrib_after',group: 'Prayers', title: '2 rak\'ahs after Maghrib', why: 'Part of the 12 daily rak\'ahs: a house in Jannah.', ref: 'Tirmidhi 415' },
  { id: 'isha_after',   group: 'Prayers', title: '2 rak\'ahs after Isha', why: 'Part of the 12 daily rak\'ahs: a house in Jannah.', ref: 'Tirmidhi 415' },
  { id: 'witr',         group: 'Prayers', title: 'Witr', why: '"Allah is Witr (One) and loves the witr."', ref: 'Bukhari 6410, Muslim 2677' },
  { id: 'duha',         group: 'Prayers', title: 'Salat ad-Duha', why: 'Two rak\'ahs of Duha suffice as charity for every joint of the body.', ref: 'Muslim 720' },
  { id: 'tahajjud',     group: 'Prayers', title: 'Tahajjud / Qiyam al-Layl', why: '"The best prayer after the obligatory prayers is the night prayer."', ref: 'Muslim 1163' },

  // Dhikr & daily habits
  { id: 'adhkar_morning', group: 'Dhikr & habits', title: 'Morning adhkar', why: '"And glorify Him morning and evening."', ref: 'Qur\'an 33:42', link: '#/duas/morning' },
  { id: 'adhkar_evening', group: 'Dhikr & habits', title: 'Evening adhkar', why: '"And glorify Him morning and evening."', ref: 'Qur\'an 33:42', link: '#/duas/evening' },
  { id: 'adhkar_salah',   group: 'Dhikr & habits', title: 'Adhkar after salah', why: 'Tasbih 33, tahmid 33, takbir 33 after each prayer: sins forgiven even if like the foam of the sea.', ref: 'Muslim 597', link: '#/duas/after-salah' },
  { id: 'quran',          group: 'Dhikr & habits', title: 'Read Qur\'an', why: '"Read the Qur\'an, for it will come as an intercessor for its companions on the Day of Resurrection."', ref: 'Muslim 804', link: '#/quran' },
  { id: 'salawat',        group: 'Dhikr & habits', title: 'Send salawat on the Prophet ﷺ', why: '"Whoever sends one salah upon me, Allah sends ten upon him."', ref: 'Muslim 408' },
  { id: 'siwak',          group: 'Dhikr & habits', title: 'Use the siwak', why: '"The siwak purifies the mouth and pleases the Lord."', ref: 'Nasa\'i 5' },
  { id: 'sleep_kursi',    group: 'Dhikr & habits', title: 'Ayat al-Kursi before sleeping', why: 'A guardian from Allah stays with you and no devil comes near until morning.', ref: 'Bukhari 2311', link: '#/duas/everyday' },

  // Weekly / calendar sunnah: only shown when they apply
  { id: 'fast_monthu', group: 'Fasting & special days', title: 'Fast today (Monday/Thursday)', why: '"Deeds are presented on Monday and Thursday, and I love that my deeds are presented while I am fasting."', ref: 'Tirmidhi 747', when: (c) => c.weekday === 1 || c.weekday === 4 },
  { id: 'fast_white',  group: 'Fasting & special days', title: 'Fast the White Days (13, 14, 15)', why: 'Fasting three days each month is like fasting the whole year.', ref: 'Nasa\'i 2420, Tirmidhi 761', when: (c) => [13, 14, 15].includes(c.hijri.day) },
  { id: 'kahf',        group: 'Fasting & special days', title: 'Read Surah al-Kahf', why: 'Light will shine for him between the two Fridays.', ref: 'al-Hakim 2/399, Bayhaqi', link: '#/quran/18', when: (c) => c.weekday === 5 },
  { id: 'jumuah_ghusl',group: 'Fasting & special days', title: 'Ghusl & early to Jumu\'ah', why: 'Ghusl, perfume, going early and listening attentively to the khutbah.', ref: 'Bukhari 883', when: (c) => c.weekday === 5 },
  { id: 'jumuah_dua',  group: 'Fasting & special days', title: 'Make du\'a in the last hour of Friday (before Maghrib)', why: 'There is an hour on Friday in which no Muslim asks Allah for good except that He gives it.', ref: 'Abu Dawud 1048', when: (c) => c.weekday === 5 },
  { id: 'fast_arafah', group: 'Fasting & special days', title: 'Fast the Day of Arafah', why: 'It expiates the sins of the previous year and the coming year.', ref: 'Muslim 1162', when: (c) => c.hijri.month === 12 && c.hijri.day === 9 },
  { id: 'dhulhijjah',  group: 'Fasting & special days', title: 'Extra good deeds & takbir (first 10 of Dhul Hijjah)', why: 'No days in which righteous deeds are more beloved to Allah than these ten days.', ref: 'Bukhari 969', when: (c) => c.hijri.month === 12 && c.hijri.day <= 10 },
  { id: 'fast_ashura', group: 'Fasting & special days', title: 'Fast Ashura (9th & 10th Muharram)', why: 'Fasting Ashura expiates the sins of the previous year.', ref: 'Muslim 1162', when: (c) => c.hijri.month === 1 && (c.hijri.day === 9 || c.hijri.day === 10) },
  { id: 'fast_shawwal',group: 'Fasting & special days', title: 'Fast six days of Shawwal', why: 'Ramadan followed by six of Shawwal is like fasting for a lifetime.', ref: 'Muslim 1164', when: (c) => c.hijri.month === 10 && c.hijri.day > 1 },
];

export const byId = Object.fromEntries(SUNNAH.map((s) => [s.id, s]));

/** Sunnah items relevant on a given day. */
export function sunnahForDay(ctx) {
  return SUNNAH.filter((s) => !s.when || s.when(ctx));
}

/**
 * Up to 3 suggestions for right now, based on time of day, calendar, and what's already done.
 * ctx: { now, times, nextFajr, weekday, hijri, tomorrowHijri, done:{id:true} }
 */
export function recommend(ctx) {
  const { now, times: t, nextFajr, done } = ctx;
  const out = [];
  const add = (id, reason, extra = {}) => {
    if (done[id] || out.some((o) => o.id === id)) return;
    out.push({ id, ...byId[id], reason, ...extra });
  };
  const mins = (n) => n * 60000;

  // time-of-day suggestions
  if (now < t.sunrise) add('fajr_before', 'Fajr time: pray the 2 sunnah before the fard.');
  if (now >= t.fajr && now < t.dhuhr) add('adhkar_morning', 'It\'s morning, a good time for your morning adhkar.');
  if (now >= new Date(t.sunrise.getTime() + mins(20)) && now < new Date(t.dhuhr.getTime() - mins(10))) add('duha', 'Duha time is now, until shortly before Dhuhr.');
  if (now >= new Date(t.dhuhr.getTime() - mins(30)) && now < t.asr) { add('dhuhr_before', 'Pray 4 sunnah before Dhuhr.'); add('dhuhr_after', 'Pray 2 sunnah after Dhuhr.'); }
  if (now >= t.asr && now < t.isha) add('adhkar_evening', 'After Asr: time for the evening adhkar.');
  if (now >= t.maghrib && now < t.isha) add('maghrib_after', 'Pray 2 sunnah after Maghrib.');
  if (now >= t.isha || now < t.fajr) {
    add('isha_after', 'Pray 2 sunnah after Isha.');
    add('witr', 'Don\'t sleep without Witr, or delay it to Tahajjud.');
    add('sleep_kursi', 'Before you sleep, recite Ayat al-Kursi.');
  }
  // last third of the night
  if (nextFajr) {
    const nightStart = now < t.fajr ? ctx.prevMaghrib : t.maghrib;
    if (nightStart) {
      const lastThird = new Date(nextFajr.getTime() - (nextFajr - nightStart) / 3);
      if (now >= lastThird && now < nextFajr) add('tahajjud', 'The last third of the night: Allah descends and answers du\'a.', { ref: 'Bukhari 1145' });
    }
  }

  // calendar suggestions
  if (ctx.weekday === 1 || ctx.weekday === 4) add('fast_monthu', 'Today is a sunnah fasting day.');
  if ([13, 14, 15].includes(ctx.hijri.day)) add('fast_white', `Today is ${ctx.hijri.day} ${ctx.hijri.monthName}, one of the White Days.`);
  if (ctx.weekday === 5) { add('kahf', 'It\'s Jumu\'ah.'); add('salawat', 'Increase salawat on Friday.', { ref: 'Abu Dawud 1047' }); }
  if (ctx.hijri.month === 12 && ctx.hijri.day === 9) add('fast_arafah', 'Today is the Day of Arafah.');

  // heads-up for tomorrow (shown as "plan" items)
  const plans = [];
  if (now >= t.asr) {
    if (ctx.weekday === 0 || ctx.weekday === 3) plans.push({ title: `Tomorrow is ${ctx.weekday === 0 ? 'Monday' : 'Thursday'}`, text: 'Intend to fast and have suhoor before Fajr.', ref: 'Tirmidhi 747' });
    if (ctx.tomorrowHijri && [13, 14, 15].includes(ctx.tomorrowHijri.day)) plans.push({ title: 'White Days start/continue tomorrow', text: `Tomorrow is ${ctx.tomorrowHijri.day} ${ctx.tomorrowHijri.monthName}, a sunnah fast.`, ref: 'Tirmidhi 761' });
    if (ctx.weekday === 4 && now >= t.maghrib) plans.push({ title: 'Friday night has started', text: 'Surah al-Kahf can be read from Thursday Maghrib, and send abundant salawat.', ref: 'Abu Dawud 1047' });
  }

  // fill with any undone daily habit
  for (const id of ['quran', 'salawat', 'adhkar_salah', 'siwak']) if (out.length < 3) add(id, 'A small, consistent deed is most beloved to Allah.', { refNote: 'Bukhari 6464' });

  return { suggestions: out.slice(0, 3), plans };
}
