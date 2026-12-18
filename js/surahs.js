// Recommended surahs and ayahs to read at set times of the day and week.
// Each item names its hadith and grade. Weak (da'if) narrations are kept where scholars,
// including the Shafi'is (an-Nawawi, al-Adhkar), accept them for virtuous deeds, but they are labelled.

export const GRADE = {
  sahih: { label: 'Sahih', cls: 'g-sahih' },
  hasan: { label: 'Hasan', cls: 'g-hasan' },
  weak: { label: 'Weak chain', cls: 'g-weak' },
};

const quls = [['Al-Ikhlas', '#/quran/112'], ['Al-Falaq', '#/quran/113'], ['An-Nas', '#/quran/114']];

export const SLOTS = [
  {
    id: 'morning', title: 'Morning', when: 'After Fajr, before Dhuhr', icon: '🌅',
    items: [
      { id: 'm_quls', title: 'The 3 Quls, 3 times each', links: quls,
        why: '"Recite them morning and evening three times; they will suffice you against everything."',
        ref: 'Abu Dawud 5082', grade: 'hasan' },
      { id: 'm_yasin', title: 'Surah Yasin', links: [['Yasin (36)', '#/quran/36']],
        why: 'Read at the start of the day: his needs for that day are fulfilled.',
        ref: "ad-Darimi (mursal)", grade: 'weak' },
      { id: 'm_hashr', title: 'Last 3 ayahs of al-Hashr', links: [['Al-Hashr 22–24', '#/quran/59/22']],
        why: 'Said in the morning after "A\'udhu billahis-Sami\'il-\'Alim minash-shaytanir-rajim" (3×): angels pray for him until evening.',
        ref: 'Tirmidhi 2922', grade: 'weak' },
    ],
  },
  {
    id: 'salah', title: 'After every fard salah', when: 'Five times a day', icon: '🕌',
    items: [
      { id: 's_kursi', title: 'Ayat al-Kursi', links: [['Al-Baqarah 255', '#/quran/2/255']],
        why: 'Nothing stands between him and Jannah except death.',
        ref: "Nasa'i, al-Kubra 9928", grade: 'sahih' },
      { id: 's_muawwidhat', title: 'Al-Ikhlas, al-Falaq, an-Nas, once each', links: quls,
        why: 'The Prophet ﷺ commanded them after every salah (many read them 3× after Fajr and Maghrib).',
        ref: 'Abu Dawud 1523', grade: 'sahih' },
    ],
  },
  {
    id: 'evening', title: 'Evening', when: 'After Asr, through Maghrib', icon: '🌇',
    items: [
      { id: 'e_quls', title: 'The 3 Quls, 3 times each', links: quls,
        why: '"Recite them morning and evening three times; they will suffice you against everything."',
        ref: 'Abu Dawud 5082', grade: 'hasan' },
      { id: 'e_waqiah', title: "Surah al-Waqi'ah", links: [["Al-Waqi'ah (56)", '#/quran/56']],
        why: 'Whoever reads it every night will never be struck by poverty. Commonly read after Maghrib.',
        ref: "al-Bayhaqi, Shu'ab al-Iman", grade: 'weak' },
      { id: 'e_hashr', title: 'Last 3 ayahs of al-Hashr', links: [['Al-Hashr 22–24', '#/quran/59/22']],
        why: 'The same reward if said in the evening, until morning.',
        ref: 'Tirmidhi 2922', grade: 'weak' },
    ],
  },
  {
    id: 'night', title: 'Before sleeping', when: 'After Isha', icon: '🌙',
    items: [
      { id: 'n_mulk', title: 'Surah al-Mulk', links: [['Al-Mulk (67)', '#/quran/67']],
        why: 'A surah of thirty ayahs that intercedes for a man until he is forgiven.',
        ref: 'Tirmidhi 2891', grade: 'hasan' },
      { id: 'n_sajdah', title: 'Surah as-Sajdah', links: [['As-Sajdah (32)', '#/quran/32']],
        why: 'The Prophet ﷺ would not sleep until he had read as-Sajdah and al-Mulk.',
        ref: 'Tirmidhi 2892 (graded differently)', grade: 'weak' },
      { id: 'n_baqarah', title: 'Last 2 ayahs of al-Baqarah', links: [['Al-Baqarah 285–286', '#/quran/2/285']],
        why: 'Whoever recites them at night, they will suffice him.',
        ref: 'Bukhari 5009', grade: 'sahih' },
      { id: 'n_kursi', title: 'Ayat al-Kursi', links: [['Al-Baqarah 255', '#/quran/2/255']],
        why: 'A guardian from Allah stays with you and no shaytan comes near you until morning.',
        ref: 'Bukhari 2311', grade: 'sahih' },
      { id: 'n_kafirun', title: 'Surah al-Kafirun', links: [['Al-Kafirun (109)', '#/quran/109']],
        why: 'Read it, then sleep at its end: it is a declaration of freedom from shirk.',
        ref: 'Abu Dawud 5055', grade: 'sahih' },
      { id: 'n_quls', title: 'The 3 Quls into your hands, 3 times', links: quls,
        why: 'Blow into cupped hands after reciting them and wipe over the body, starting with the head and face. Do it 3 times.',
        ref: 'Bukhari 5017', grade: 'sahih' },
      { id: 'n_musabbihat', title: 'The Musabbihat (if you can)', links: [['Al-Hadid', '#/quran/57'], ['Al-Hashr', '#/quran/59'], ['As-Saff', '#/quran/61'], ["Al-Jumu'ah", '#/quran/62'], ['At-Taghabun', '#/quran/64']],
        why: 'He ﷺ read them before sleep and said there is an ayah in them better than a thousand ayahs.',
        ref: 'Tirmidhi 2921', grade: 'hasan' },
      { id: 'n_isra_zumar', title: "Al-Isra and az-Zumar (if you can)", links: [["Al-Isra (17)", '#/quran/17'], ['Az-Zumar (39)', '#/quran/39']],
        why: 'The Prophet ﷺ would not sleep until he recited Bani Isra\'il and az-Zumar.',
        ref: 'Tirmidhi 2920', grade: 'sahih' },
    ],
  },
  {
    id: 'friday', title: "Jumu'ah", when: 'Thursday after Maghrib until Friday Maghrib', icon: '🕋',
    items: [
      { id: 'f_kahf', title: 'Surah al-Kahf', links: [['Al-Kahf (18)', '#/quran/18']],
        why: 'A light for him between the two Fridays. In the Shafi\'i school it is sunnah on Friday night and day (an-Nawawi).',
        ref: 'al-Hakim, al-Bayhaqi (sahih per al-Albani)', grade: 'sahih' },
      { id: 'f_durood', title: 'Much durood', links: [['Durood Shareef', '#/duas/durood']],
        why: '"Send much salah upon me on Friday, for your salah is shown to me."',
        ref: 'Abu Dawud 1047', grade: 'sahih' },
      { id: 'f_dukhan', title: 'Surah ad-Dukhan (Thursday night)', links: [['Ad-Dukhan (44)', '#/quran/44']],
        why: 'Whoever reads it on the night of Jumu\'ah is forgiven.',
        ref: 'Tirmidhi 2889', grade: 'weak' },
    ],
  },
  {
    id: 'anytime', title: 'Regularly', when: 'Any time', icon: '📖',
    items: [
      { id: 'a_ikhlas', title: 'Surah al-Ikhlas', links: [['Al-Ikhlas (112)', '#/quran/112']],
        why: 'It equals a third of the Qur\'an.',
        ref: 'Bukhari 5013', grade: 'sahih' },
      { id: 'a_baqarah', title: 'Surah al-Baqarah at home', links: [['Al-Baqarah (2)', '#/quran/2']],
        why: 'Shaytan flees from a house in which al-Baqarah is recited. Spread it over the week if you need to.',
        ref: 'Muslim 780', grade: 'sahih' },
    ],
  },
];

export const ITEM_BY_ID = Object.fromEntries(SLOTS.flatMap((s) => s.items.map((i) => [i.id, i])));

/**
 * Which slots are "now", given today's prayer times.
 * Night readings before Fajr belong to the previous date (the night started at Isha).
 */
export function activeSlots(now, t) {
  const ids = [];
  if (now >= t.fajr && now < t.dhuhr) ids.push('morning');
  else if (now >= t.asr && now < t.isha) ids.push('evening');
  else if (now >= t.isha || now < t.fajr) ids.push('night');
  const wd = now.getDay();
  if ((wd === 4 && now >= t.maghrib) || (wd === 5 && now < t.maghrib)) ids.push('friday');
  return ids;
}

/** Next slot that starts later today (for the gap between Dhuhr and Asr). */
export function upcomingSlot(now, t) {
  if (now >= t.dhuhr && now < t.asr) return { slot: SLOTS.find((s) => s.id === 'evening'), at: t.asr };
  return null;
}
