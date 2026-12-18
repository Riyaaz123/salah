// Sunnah prayers that are mu'akkadah (emphasised) in the Shafi'i madhab, when they apply,
// and time-aware suggestions.
//
// Shafi'i classification (Matn Abi Shuja', Fath al-Qarib; al-Minhaj):
//   • Rawatib mu'akkadah, 10 rak'ahs: 2 before Fajr, 2 before & 2 after Dhuhr, 2 after Maghrib,
//     2 after Isha (hadith of Ibn 'Umar). Jumu'ah has the same rawatib as Dhuhr.
//   • Witr, the most emphasised of them.
//   • The three mu'akkad nawafil: salat al-layl (tahajjud), Duha, and Tarawih (Ramadan).

const isFriday = (c) => c.weekday === 5;
const isRamadan = (c) => c.hijri?.month === 9;

export const SUNNAH = [
  { id: 'fajr_before', group: 'Rawatib (with the fard)', title: '2 rak\'ahs before Fajr', why: 'The most emphasised of the rawatib. "The two rak\'ahs of Fajr are better than the world and all it contains."', ref: 'Muslim 725' },
  { id: 'dhuhr_before', group: 'Rawatib (with the fard)', title: '2 rak\'ahs before Dhuhr', why: 'Mu\'akkadah in the Shafi\'i school (praying 4 is also sunnah, but only 2 are emphasised).', ref: 'Bukhari 1180, Muslim 729', when: (c) => !isFriday(c) },
  { id: 'dhuhr_after', group: 'Rawatib (with the fard)', title: '2 rak\'ahs after Dhuhr', why: 'One of the ten rak\'ahs the Prophet ﷺ kept to, as Ibn \'Umar reported.', ref: 'Bukhari 1180, Muslim 729', when: (c) => !isFriday(c) },
  { id: 'jumuah_before', group: 'Rawatib (with the fard)', title: '2 rak\'ahs before Jumu\'ah', why: 'In the Shafi\'i school Jumu\'ah has the same rawatib as Dhuhr.', ref: 'al-Minhaj (Nawawi)', when: isFriday },
  { id: 'jumuah_after', group: 'Rawatib (with the fard)', title: '2 rak\'ahs after Jumu\'ah', why: 'The Prophet ﷺ prayed two rak\'ahs after Jumu\'ah in his house.', ref: 'Bukhari 937, Muslim 882', when: isFriday },
  { id: 'maghrib_after', group: 'Rawatib (with the fard)', title: '2 rak\'ahs after Maghrib', why: 'One of the ten rak\'ahs the Prophet ﷺ kept to.', ref: 'Bukhari 1180, Muslim 729' },
  { id: 'isha_after', group: 'Rawatib (with the fard)', title: '2 rak\'ahs after Isha', why: 'One of the ten rak\'ahs the Prophet ﷺ kept to.', ref: 'Bukhari 1180, Muslim 729' },

  { id: 'witr', group: 'Witr & the night', title: 'Witr', why: 'The most emphasised sunnah prayer in the Shafi\'i school. At least 1 rak\'ah, best 3, at most 11; after Isha until Fajr.', ref: 'Abu Dawud 1422, Muslim 752' },
  { id: 'tahajjud', group: 'Witr & the night', title: 'Tahajjud (salat al-layl)', why: '"The best prayer after the obligatory prayers is the night prayer." Pray in twos, ideally in the last third of the night.', ref: 'Muslim 1163' },
  { id: 'tarawih', group: 'Witr & the night', title: 'Tarawih', why: '"Whoever stands (in prayer) in Ramadan with faith and seeking reward, his past sins are forgiven." 20 rak\'ahs in the Shafi\'i school, in twos.', ref: 'Bukhari 37, Muslim 759', when: isRamadan },

  { id: 'duha', group: 'Daytime', title: 'Salat ad-Duha', why: 'Two rak\'ahs of Duha suffice as charity for every joint of the body. At least 2, at most 8 (Shafi\'i); from about 20 min after sunrise until shortly before Dhuhr.', ref: 'Muslim 720' },
];

export const byId = Object.fromEntries(SUNNAH.map((s) => [s.id, s]));

/** Sunnah items relevant on a given day. */
export function sunnahForDay(ctx) {
  return SUNNAH.filter((s) => !s.when || s.when(ctx));
}

/**
 * Up to 3 sunnah-prayer suggestions for right now, based on the time and what's already done.
 * ctx: { now, times, nextFajr, prevMaghrib, weekday, hijri, done:{id:true} }
 */
export function recommend(ctx) {
  const { now, times: t, nextFajr, done } = ctx;
  const out = [];
  const add = (id, reason, extra = {}) => {
    if (done[id] || out.some((o) => o.id === id) || !byId[id]) return;
    if (byId[id].when && !byId[id].when(ctx)) return;
    out.push({ id, ...byId[id], reason, ...extra });
  };
  const mins = (n) => n * 60000;
  const fri = ctx.weekday === 5;

  if (now >= t.fajr && now < t.sunrise) add('fajr_before', 'Fajr time: pray the 2 sunnah before the fard (or after it, before sunrise).');
  if (now >= new Date(t.sunrise.getTime() + mins(20)) && now < new Date(t.dhuhr.getTime() - mins(10))) add('duha', 'Duha time is now, until shortly before Dhuhr.');
  if (now >= t.dhuhr && now < t.asr) {
    add(fri ? 'jumuah_before' : 'dhuhr_before', `Pray 2 sunnah before ${fri ? 'Jumu\'ah' : 'Dhuhr'}.`);
    add(fri ? 'jumuah_after' : 'dhuhr_after', `Pray 2 sunnah after ${fri ? 'Jumu\'ah' : 'Dhuhr'}.`);
  }
  if (now >= t.maghrib && now < t.isha) add('maghrib_after', 'Pray 2 sunnah after Maghrib.');
  if (now >= t.isha || now < t.fajr) {
    add('isha_after', 'Pray 2 sunnah after Isha.');
    if (ctx.hijri?.month === 9) add('tarawih', 'It is Ramadan: pray Tarawih after Isha.');
    add('witr', 'Don\'t sleep without Witr, or delay it to after Tahajjud if you will wake.');
  }
  // last third of the night
  if (nextFajr) {
    const nightStart = now < t.fajr ? ctx.prevMaghrib : t.maghrib;
    if (nightStart) {
      const lastThird = new Date(nextFajr.getTime() - (nextFajr - nightStart) / 3);
      if (now >= lastThird && now < nextFajr) add('tahajjud', 'The last third of the night: Allah descends and answers du\'a.', { ref: 'Bukhari 1145' });
    }
  }
  return { suggestions: out.slice(0, 3), plans: [] };
}
