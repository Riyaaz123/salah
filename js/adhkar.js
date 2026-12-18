// Adhkar & du'as. Items with `quran` load their Arabic text from the Qur'an API
// (verified Uthmani text) instead of being typed by hand here.

const kursi = { id: 'kursi', title: 'Ayat al-Kursi', quran: '2:255', count: 1, ref: 'Nasa\'i (al-Kubra) 9928; Bukhari 2311' };
const quls = [
  { id: 'ikhlas', title: 'Surah al-Ikhlas', quran: '112', count: 3, ref: 'Abu Dawud 5082, Tirmidhi 3575' },
  { id: 'falaq',  title: 'Surah al-Falaq',  quran: '113', count: 3, ref: 'Abu Dawud 5082, Tirmidhi 3575' },
  { id: 'nas',    title: 'Surah an-Nas',    quran: '114', count: 3, ref: 'Abu Dawud 5082, Tirmidhi 3575' },
];

const morningEvening = (m) => [
  kursi,
  ...quls,
  {
    id: 'asbahna',
    arabic: m
      ? 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ'
      : 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
    translit: m
      ? 'Asbahna wa asbahal-mulku lillah, walhamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, wa huwa \'ala kulli shay\'in qadir. Rabbi as\'aluka khayra ma fi hadhal-yawmi wa khayra ma ba\'dah, wa a\'udhu bika min sharri ma fi hadhal-yawmi wa sharri ma ba\'dah. Rabbi a\'udhu bika minal-kasali wa su\'il-kibar. Rabbi a\'udhu bika min \'adhabin fin-nari wa \'adhabin fil-qabr.'
      : 'Amsayna wa amsal-mulku lillah, walhamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, wa huwa \'ala kulli shay\'in qadir. Rabbi as\'aluka khayra ma fi hadhihil-laylati wa khayra ma ba\'daha, wa a\'udhu bika min sharri ma fi hadhihil-laylati wa sharri ma ba\'daha. Rabbi a\'udhu bika minal-kasali wa su\'il-kibar. Rabbi a\'udhu bika min \'adhabin fin-nari wa \'adhabin fil-qabr.',
    en: m
      ? 'We have entered the morning and the dominion belongs to Allah. All praise is for Allah. None has the right to be worshipped but Allah alone, without partner. His is the dominion and the praise, and He is capable of all things. My Lord, I ask You for the good of this day and the good after it, and seek refuge in You from the evil of this day and the evil after it. My Lord, I seek refuge in You from laziness and the misery of old age. My Lord, I seek refuge in You from punishment in the Fire and punishment in the grave.'
      : 'We have entered the evening and the dominion belongs to Allah. All praise is for Allah. None has the right to be worshipped but Allah alone, without partner. His is the dominion and the praise, and He is capable of all things. My Lord, I ask You for the good of this night and the good after it, and seek refuge in You from the evil of this night and the evil after it. My Lord, I seek refuge in You from laziness and the misery of old age. My Lord, I seek refuge in You from punishment in the Fire and punishment in the grave.',
    count: 1, ref: 'Muslim 2723',
  },
  {
    id: 'bika',
    arabic: m
      ? 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ'
      : 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ',
    translit: m
      ? 'Allahumma bika asbahna, wa bika amsayna, wa bika nahya, wa bika namutu, wa ilaykan-nushur.'
      : 'Allahumma bika amsayna, wa bika asbahna, wa bika nahya, wa bika namutu, wa ilaykal-masir.',
    en: m
      ? 'O Allah, by You we enter the morning and by You we enter the evening, by You we live and by You we die, and to You is the resurrection.'
      : 'O Allah, by You we enter the evening and by You we enter the morning, by You we live and by You we die, and to You is the final return.',
    count: 1, ref: 'Tirmidhi 3391, Abu Dawud 5068',
  },
  {
    id: 'sayyid',
    title: 'Sayyid al-Istighfar',
    arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    translit: 'Allahumma anta rabbi la ilaha illa ant, khalaqtani wa ana \'abduk, wa ana \'ala \'ahdika wa wa\'dika mastata\'t, a\'udhu bika min sharri ma sana\'t, abu\'u laka bini\'matika \'alayya, wa abu\'u bidhanbi faghfir li, fa innahu la yaghfirudh-dhunuba illa ant.',
    en: 'O Allah, You are my Lord; none has the right to be worshipped but You. You created me and I am Your servant, and I keep Your covenant and promise as best I can. I seek refuge in You from the evil I have done. I acknowledge Your favour upon me and I acknowledge my sin, so forgive me, for none forgives sins but You.',
    note: m ? 'Whoever says it in the morning with conviction and dies that day enters Jannah.' : 'Whoever says it in the evening with conviction and dies that night enters Jannah.',
    count: 1, ref: 'Bukhari 6306',
  },
  {
    id: 'bismillah_yadurr',
    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    translit: 'Bismillahil-ladhi la yadurru ma\'asmihi shay\'un fil-ardi wa la fis-sama\', wa huwas-sami\'ul-\'alim.',
    en: 'In the name of Allah, with whose name nothing on earth or in the heavens can cause harm, and He is the All-Hearing, the All-Knowing.',
    count: 3, ref: 'Abu Dawud 5088, Tirmidhi 3388',
  },
  {
    id: 'raditu',
    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
    translit: 'Raditu billahi rabba, wa bil-islami dina, wa bi-Muhammadin sallallahu \'alayhi wa sallama nabiyya.',
    en: 'I am pleased with Allah as my Lord, Islam as my religion, and Muhammad ﷺ as my Prophet.',
    count: 3, ref: 'Abu Dawud 5072, Tirmidhi 3389',
  },
  {
    id: 'hasbi',
    arabic: 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ، وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    translit: 'Hasbiyallahu la ilaha illa huw, \'alayhi tawakkaltu wa huwa rabbul-\'arshil-\'azim.',
    en: 'Allah is sufficient for me; none has the right to be worshipped but Him. In Him I place my trust, and He is the Lord of the Mighty Throne.',
    count: 7, ref: 'Abu Dawud 5081',
  },
  ...(m ? [] : [{
    id: 'kalimat',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    translit: 'A\'udhu bikalimatillahit-tammati min sharri ma khalaq.',
    en: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
    count: 3, ref: 'Muslim 2709',
  }]),
  {
    id: 'tahlil',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    translit: 'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, wa huwa \'ala kulli shay\'in qadir.',
    en: 'None has the right to be worshipped but Allah alone, without partner. His is the dominion and the praise, and He is capable of all things.',
    note: 'Saying it 100 times a day equals freeing ten slaves, earns 100 good deeds and erases 100 sins.',
    count: 10, ref: 'Bukhari 3293 (100 times); Abu Dawud 5077',
  },
  {
    id: 'subhan_bihamdihi',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    translit: 'SubhanAllahi wa bihamdihi.',
    en: 'Glory be to Allah and praise be to Him.',
    note: 'Sins are forgiven even if they are like the foam of the sea.',
    count: 100, ref: 'Muslim 2692, Bukhari 6405',
  },
  {
    id: 'salawat',
    arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ',
    translit: 'Allahumma salli wa sallim \'ala nabiyyina Muhammad.',
    en: 'O Allah, send prayers and peace upon our Prophet Muhammad.',
    count: 10, ref: 'Tabarani; see Muslim 408',
  },
];

// Durood (salah upon the Prophet ﷺ): wordings copied from the hadith texts cited
// (checked against the Arabic of Bukhari, Nasa'i and Abu Dawud).
const durood = [
  {
    id: 'd_ibrahim', title: 'Durood Ibrahim (the durood of salah)',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ، وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ، وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ، وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
    translit: 'Allahumma salli \'ala Muhammadin wa \'ala ali Muhammad, kama sallayta \'ala Ibrahima wa \'ala ali Ibrahim, innaka Hamidun Majid. Allahumma barik \'ala Muhammadin wa \'ala ali Muhammad, kama barakta \'ala Ibrahima wa \'ala ali Ibrahim, innaka Hamidun Majid.',
    en: 'O Allah, send salah upon Muhammad and the family of Muhammad, as You sent salah upon Ibrahim and the family of Ibrahim; You are Praiseworthy, Glorious. O Allah, bless Muhammad and the family of Muhammad, as You blessed Ibrahim and the family of Ibrahim; You are Praiseworthy, Glorious.',
    note: 'Taught by the Prophet ﷺ when asked "how do we send salah upon you?" The most complete durood (an-Nawawi), and the one read in the last tashahhud.',
    count: 10, ref: 'Bukhari 3370 (Ka\'b ibn \'Ujrah) · Sahih',
  },
  {
    id: 'd_masud', title: 'With "fil-\'alamin"',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى آلِ إِبْرَاهِيمَ، وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى آلِ إِبْرَاهِيمَ فِي الْعَالَمِينَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
    translit: 'Allahumma salli \'ala Muhammadin wa \'ala ali Muhammad, kama sallayta \'ala ali Ibrahim, wa barik \'ala Muhammadin wa \'ala ali Muhammad, kama barakta \'ala ali Ibrahima fil-\'alamin, innaka Hamidun Majid.',
    en: 'O Allah, send salah upon Muhammad and the family of Muhammad as You sent salah upon the family of Ibrahim, and bless Muhammad and the family of Muhammad as You blessed the family of Ibrahim among all the worlds; You are Praiseworthy, Glorious.',
    count: 1, ref: 'Muslim 405; Nasa\'i 1285 (Abu Mas\'ud al-Ansari) · Sahih',
  },
  {
    id: 'd_humayd', title: 'Upon his wives and offspring',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَأَزْوَاجِهِ وَذُرِّيَّتِهِ، كَمَا صَلَّيْتَ عَلَى آلِ إِبْرَاهِيمَ، وَبَارِكْ عَلَى مُحَمَّدٍ وَأَزْوَاجِهِ وَذُرِّيَّتِهِ، كَمَا بَارَكْتَ عَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
    translit: 'Allahumma salli \'ala Muhammadin wa azwajihi wa dhurriyyatih, kama sallayta \'ala ali Ibrahim, wa barik \'ala Muhammadin wa azwajihi wa dhurriyyatih, kama barakta \'ala ali Ibrahim, innaka Hamidun Majid.',
    en: 'O Allah, send salah upon Muhammad, his wives and his offspring, as You sent salah upon the family of Ibrahim, and bless Muhammad, his wives and his offspring, as You blessed the family of Ibrahim; You are Praiseworthy, Glorious.',
    count: 1, ref: 'Bukhari 3369; Muslim 407 (Abu Humayd as-Sa\'idi) · Sahih',
  },
  {
    id: 'd_abdika', title: 'Your servant and Messenger',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ عَبْدِكَ وَرَسُولِكَ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ، وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَآلِ إِبْرَاهِيمَ',
    translit: 'Allahumma salli \'ala Muhammadin \'abdika wa rasulik, kama sallayta \'ala Ibrahim, wa barik \'ala Muhammadin wa \'ala ali Muhammad, kama barakta \'ala Ibrahima wa ali Ibrahim.',
    en: 'O Allah, send salah upon Muhammad, Your servant and Messenger, as You sent salah upon Ibrahim, and bless Muhammad and the family of Muhammad as You blessed Ibrahim and the family of Ibrahim.',
    count: 1, ref: 'Bukhari 6358 (Abu Sa\'id al-Khudri) · Sahih',
  },
  {
    id: 'd_talha', title: 'Ibrahim and his family, in both halves',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَآلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَآلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
    translit: 'Allahumma salli \'ala Muhammadin wa \'ala ali Muhammad, kama sallayta \'ala Ibrahima wa ali Ibrahim, innaka Hamidun Majid, wa barik \'ala Muhammadin wa \'ala ali Muhammad, kama barakta \'ala Ibrahima wa ali Ibrahim, innaka Hamidun Majid.',
    en: 'O Allah, send salah upon Muhammad and the family of Muhammad as You sent salah upon Ibrahim and the family of Ibrahim; You are Praiseworthy, Glorious. And bless Muhammad and the family of Muhammad as You blessed Ibrahim and the family of Ibrahim; You are Praiseworthy, Glorious.',
    count: 1, ref: 'Nasa\'i 1290 (Talhah ibn \'Ubaydullah) · Sahih',
  },
  {
    id: 'd_ummi', title: 'The unlettered Prophet',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ النَّبِيِّ الأُمِّيِّ وَعَلَى آلِ مُحَمَّدٍ',
    translit: 'Allahumma salli \'ala Muhammadinin-nabiyyil-ummiyyi wa \'ala ali Muhammad.',
    en: 'O Allah, send salah upon Muhammad, the unlettered Prophet, and upon the family of Muhammad.',
    count: 1, ref: 'Abu Dawud 981 (\'Uqbah ibn \'Amr) · Hasan',
  },
  {
    id: 'd_short', title: 'The short durood',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ',
    translit: 'Allahumma salli \'ala Muhammadin wa \'ala ali Muhammad.',
    en: 'O Allah, send salah upon Muhammad and upon the family of Muhammad.',
    note: '"Send salah upon me and strive in du\'a." Easy to repeat many times through the day.',
    count: 100, ref: 'Nasa\'i 1292 (Zayd ibn Kharijah) · Sahih',
  },
  {
    id: 'd_salawat', title: 'Salah and salam',
    arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ',
    translit: 'Allahumma salli wa sallim \'ala nabiyyina Muhammad.',
    en: 'O Allah, send salah and peace upon our Prophet Muhammad.',
    note: 'Allah commands both salah and salam upon him (Qur\'an 33:56), so many join them; on its own, salah upon him is also complete.',
    count: 10, ref: 'Qur\'an 33:56',
  },
  {
    id: 'd_mikyal', title: 'The fullest measure',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ النَّبِيِّ وَأَزْوَاجِهِ أُمَّهَاتِ الْمُؤْمِنِينَ وَذُرِّيَّتِهِ وَأَهْلِ بَيْتِهِ، كَمَا صَلَّيْتَ عَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
    translit: 'Allahumma salli \'ala Muhammadinin-nabiyyi wa azwajihi ummahatil-mu\'minina wa dhurriyyatihi wa ahli baytih, kama sallayta \'ala ali Ibrahim, innaka Hamidun Majid.',
    en: 'O Allah, send salah upon Muhammad the Prophet, his wives the mothers of the believers, his offspring and the people of his house, as You sent salah upon the family of Ibrahim; You are Praiseworthy, Glorious.',
    note: '"Whoever would like to be given the fullest measure when he sends salah upon us, the people of the house, let him say…"',
    count: 1, ref: 'Abu Dawud 982 (Abu Hurayrah) · Weak chain, acted on for virtues',
  },
  {
    id: 'd_shafii', title: 'The durood of Imam ash-Shafi\'i',
    arabic: 'صَلَّى اللَّهُ عَلَى نَبِيِّنَا مُحَمَّدٍ كُلَّمَا ذَكَرَهُ الذَّاكِرُونَ، وَغَفَلَ عَنْ ذِكْرِهِ الْغَافِلُونَ',
    translit: 'Sallallahu \'ala nabiyyina Muhammadin kullama dhakarahudh-dhakirun, wa ghafala \'an dhikrihil-ghafilun.',
    en: 'May Allah send salah upon our Prophet Muhammad every time those who remember mention him, and every time the heedless neglect to mention him.',
    note: 'Not a hadith: words of the Imam of our madhab, from the opening of his ar-Risalah, loved and repeated by the Shafi\'i scholars.',
    count: 1, ref: 'Imam ash-Shafi\'i, ar-Risalah',
  },
];

// The 40 "Rabbana" du'as of the Qur'an. `quran` is "surah:ayah" or "surah:ayah/fromWord-toWord"
// (word indexes in the Indo-Pak text) so only the du'a part of a longer ayah is shown.
const rb = (n, ref, title, en, note) => ({ id: `rb${n}`, title: `${n}. ${title}`, quran: ref, en, note, count: 1, ref: `Qur'an ${ref.split('/')[0]}` });
const rabbana = [
  { id: 'rb_atina', title: '⭐ The comprehensive du\'a', quran: '2:201/3-14', count: 3,
    en: 'Our Lord, give us in this world [that which is] good and in the Hereafter [that which is] good and protect us from the punishment of the Fire.',
    note: 'The du\'a the Prophet ﷺ made most often (Bukhari 6389). Anas would include it whenever he made du\'a (Muslim 2690). It is sunnah between the Yemeni corner and the Black Stone in tawaf.',
    ref: 'Qur\'an 2:201' },
  rb(1, '2:127/7-14', 'Rabbana taqabbal minna', 'Our Lord, accept [this] from us. Indeed You are the Hearing, the Knowing.'),
  rb(2, '2:128', 'Rabbana waj\'alna muslimayni lak', 'Our Lord, and make us Muslims [in submission] to You and from our descendants a Muslim nation [in submission] to You. And show us our rites and accept our repentance. Indeed, You are the Accepting of repentance, the Merciful.'),
  rb(3, '2:201/3-14', 'Rabbana atina fid-dunya hasanah', 'Our Lord, give us in this world [that which is] good and in the Hereafter [that which is] good and protect us from the punishment of the Fire.'),
  rb(4, '2:250/5-14', 'Rabbana afrigh \'alayna sabran', 'Our Lord, pour upon us patience and plant firmly our feet and give us victory over the disbelieving people.'),
  rb(5, '2:286/13-20', 'Rabbana la tu\'akhidhna', 'Our Lord, do not impose blame upon us if we have forgotten or erred.'),
  rb(6, '2:286/21-31', 'Rabbana wa la tahmil \'alayna isra', 'Our Lord, and lay not upon us a burden like that which You laid upon those before us.'),
  rb(7, '2:286/32-51', 'Rabbana wa la tuhammilna', 'Our Lord, and burden us not with that which we have no ability to bear. And pardon us; and forgive us; and have mercy upon us. You are our protector, so give us victory over the disbelieving people.'),
  rb(8, '3:8', 'Rabbana la tuzigh qulubana', 'Our Lord, let not our hearts deviate after You have guided us and grant us from Yourself mercy. Indeed, You are the Bestower.'),
  rb(9, '3:9', 'Rabbana innaka jami\'un-nas', 'Our Lord, surely You will gather the people for a Day about which there is no doubt. Indeed, Allah does not fail in His promise.'),
  rb(10, '3:16/2-10', 'Rabbana innana amanna', 'Our Lord, indeed we have believed, so forgive us our sins and protect us from the punishment of the Fire.'),
  rb(11, '3:53', 'Rabbana amanna bima anzalt', 'Our Lord, we have believed in what You revealed and have followed the messenger, so register us among the witnesses [to truth].'),
  rb(12, '3:147/6-19', 'Rabbanaghfir lana dhunubana', 'Our Lord, forgive us our sins and the excess [committed] in our affairs and plant firmly our feet and give us victory over the disbelieving people.'),
  rb(13, '3:191/12-21', 'Rabbana ma khalaqta hadha batila', 'Our Lord, You did not create this aimlessly; exalted are You [above such a thing]; then protect us from the punishment of the Fire.'),
  rb(14, '3:192', 'Rabbana innaka man tudkhilin-nar', 'Our Lord, indeed whoever You admit to the Fire - You have disgraced him, and for the wrongdoers there are no helpers.'),
  rb(15, '3:193', 'Rabbana innana sami\'na munadiya', 'Our Lord, indeed we have heard a caller calling to faith, [saying], \'Believe in your Lord,\' and we have believed. Our Lord, so forgive us our sins and remove from us our misdeeds and cause us to die with the righteous.'),
  rb(16, '3:194', 'Rabbana wa atina ma wa\'adtana', 'Our Lord, and grant us what You promised us through Your messengers and do not disgrace us on the Day of Resurrection. Indeed, You do not fail in [Your] promise.'),
  rb(17, '5:83/16-20', 'Rabbana amanna faktubna', 'Our Lord, we have believed, so register us among the witnesses.'),
  rb(18, '5:114/4-21', 'Allahumma rabbana anzil \'alayna', 'O Allah, our Lord, send down to us a table [spread with food] from the heaven to be for us a festival for the first of us and the last of us and a sign from You. And provide for us, and You are the best of providers.'),
  rb(19, '7:23/1-11', 'Rabbana zalamna anfusana', 'Our Lord, we have wronged ourselves, and if You do not forgive us and have mercy upon us, we will surely be among the losers.', 'The du\'a of Adam and Hawwa ﵉.'),
  rb(20, '7:47/7-12', 'Rabbana la taj\'alna ma\'al-qawmiz-zalimin', 'Our Lord, do not place us with the wrongdoing people.'),
  rb(21, '7:89/36-44', 'Rabbanaftah baynana', 'Our Lord, decide between us and our people in truth, and You are the best of those who give decision.'),
  rb(22, '7:126/11-16', 'Rabbana afrigh \'alayna sabran wa tawaffana', 'Our Lord, pour upon us patience and let us die as Muslims [in submission to You].'),
  rb(23, '10:85/5-10', 'Rabbana la taj\'alna fitnah', 'Our Lord, make us not [objects of] trial for the wrongdoing people.'),
  rb(24, '10:86', 'Wa najjina birahmatik', 'And save us by Your mercy from the disbelieving people.', 'Completes the previous du\'a.'),
  rb(25, '14:38', 'Rabbana innaka ta\'lamu', 'Our Lord, indeed You know what we conceal and what we declare, and nothing is hidden from Allah on the earth or in the heaven.'),
  rb(26, '14:40', 'Rabbij\'alni muqimas-salah', 'My Lord, make me an establisher of prayer, and [many] from my descendants. Our Lord, and accept my supplication.', 'The du\'a of Ibrahim ﵇.'),
  rb(27, '14:41', 'Rabbanaghfir li wa liwalidayya', 'Our Lord, forgive me and my parents and the believers the Day the account is established.'),
  rb(28, '18:10/6-15', 'Rabbana atina min ladunka rahmah', 'Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance.', 'The du\'a of the youths of the cave.'),
  rb(29, '20:45/1-9', 'Rabbana innana nakhafu', 'Our Lord, indeed we are afraid that he will hasten [punishment] against us or that he will transgress.'),
  rb(30, '23:109/6-13', 'Rabbana amanna faghfir lana warhamna', 'Our Lord, we have believed, so forgive us and have mercy upon us, and You are the best of the merciful.'),
  rb(31, '25:65/2-14', 'Rabbanasrif \'anna \'adhaba jahannam', 'Our Lord, avert from us the punishment of Hell. Indeed, its punishment is ever adhering.'),
  rb(32, '25:74/2-12', 'Rabbana hab lana min azwajina', 'Our Lord, grant us from among our wives and offspring comfort to our eyes and make us an example for the righteous.'),
  rb(33, '40:7/14-27', 'Rabbana wasi\'ta kulla shay\'in', 'Our Lord, You have encompassed all things in mercy and knowledge, so forgive those who have repented and followed Your way and protect them from the punishment of Hellfire.', 'The du\'a of the angels who carry the Throne.'),
  rb(34, '40:8', 'Rabbana wa adkhilhum jannati \'adn', 'Our Lord, and admit them to gardens of perpetual residence which You have promised them and whoever was righteous among their fathers, their spouses and their offspring. Indeed, it is You who is the Exalted in Might, the Wise.'),
  rb(35, '40:9', 'Wa qihimus-sayyi\'at', 'And protect them from the evil consequences [of their deeds]. And he whom You protect from evil consequences that Day - You will have given him mercy. And that is the great attainment.'),
  rb(36, '59:10/5-18', 'Rabbanaghfir lana wa li-ikhwanina', 'Our Lord, forgive us and our brothers who preceded us in faith and put not in our hearts [any] resentment toward those who have believed.'),
  rb(37, '59:10/19-22', 'Rabbana innaka ra\'ufur-rahim', 'Our Lord, indeed You are Kind and Merciful.'),
  rb(38, '60:4/46-52', 'Rabbana \'alayka tawakkalna', 'Our Lord, upon You we have relied, and to You we have returned, and to You is the destination.', 'The du\'a of Ibrahim ﵇ and those with him.'),
  rb(39, '60:5', 'Rabbana la taj\'alna fitnatan lilladhina kafaru', 'Our Lord, make us not [objects of] torment for the disbelievers and forgive us, our Lord. Indeed, it is You who is the Exalted in Might, the Wise.'),
  rb(40, '66:8/37-49', 'Rabbana atmim lana nurana', 'Our Lord, perfect for us our light and forgive us. Indeed, You are over all things competent.'),
];

export const CATEGORIES = [
  { id: 'morning', title: 'Morning adhkar', subtitle: 'After Fajr until mid-morning', icon: '🌅', items: morningEvening(true) },
  { id: 'evening', title: 'Evening adhkar', subtitle: 'After Asr until Maghrib (or later)', icon: '🌇', items: morningEvening(false) },
  {
    id: 'after-salah', title: 'After salah', subtitle: 'Following every fard prayer', icon: '🕌',
    items: [
      { id: 'istighfar3', arabic: 'أَسْتَغْفِرُ اللَّهَ', translit: 'Astaghfirullah.', en: 'I seek Allah\'s forgiveness.', count: 3, ref: 'Muslim 591' },
      { id: 'antassalam', arabic: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ', translit: 'Allahumma antas-salam wa minkas-salam, tabarakta ya dhal-jalali wal-ikram.', en: 'O Allah, You are Peace and from You is peace. Blessed are You, O Possessor of majesty and honour.', count: 1, ref: 'Muslim 591' },
      { id: 'la_mani', arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ', translit: 'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa \'ala kulli shay\'in qadir. Allahumma la mani\'a lima a\'tayt, wa la mu\'tiya lima mana\'t, wa la yanfa\'u dhal-jaddi minkal-jadd.', en: 'None has the right to be worshipped but Allah alone, without partner. His is the dominion and the praise, and He is capable of all things. O Allah, none can withhold what You give, none can give what You withhold, and the wealth of the wealthy cannot avail him against You.', count: 1, ref: 'Bukhari 844, Muslim 593' },
      { id: 'subhanallah33', arabic: 'سُبْحَانَ اللَّهِ', translit: 'SubhanAllah.', en: 'Glory be to Allah.', count: 33, ref: 'Muslim 597' },
      { id: 'alhamdulillah33', arabic: 'الْحَمْدُ لِلَّهِ', translit: 'Alhamdulillah.', en: 'All praise is for Allah.', count: 33, ref: 'Muslim 597' },
      { id: 'allahuakbar33', arabic: 'اللَّهُ أَكْبَرُ', translit: 'Allahu akbar.', en: 'Allah is the Greatest.', count: 33, ref: 'Muslim 597' },
      { id: 'tahlil100', arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ', translit: 'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa \'ala kulli shay\'in qadir.', en: 'Completes the hundred.', count: 1, ref: 'Muslim 597' },
      { ...kursi, ref: 'Nasa\'i (al-Kubra) 9928: nothing prevents entering Jannah but death' },
      { ...quls[0], count: 1, ref: 'Abu Dawud 1523 (3x after Fajr & Maghrib)' },
      { ...quls[1], count: 1, ref: 'Abu Dawud 1523' },
      { ...quls[2], count: 1, ref: 'Abu Dawud 1523' },
      { id: 'aini', arabic: 'اللَّهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ', translit: 'Allahumma a\'inni \'ala dhikrika wa shukrika wa husni \'ibadatik.', en: 'O Allah, help me to remember You, to thank You, and to worship You well.', count: 1, ref: 'Abu Dawud 1522' },
    ],
  },
  {
    id: 'durood', title: 'Durood Shareef', subtitle: 'Salah upon the Prophet ﷺ, from the hadith', icon: '🌹', items: durood,
    intro: [
      ['Whoever sends salah upon me once, Allah sends salah upon him ten times.', 'Nasa\'i 1296 · Sahih'],
      ['Send much salah upon me on Friday, for your salah is shown to me.', 'Abu Dawud 1047 · Sahih'],
      ['Ubayy said "I will make all my du\'a salah upon you." He ﷺ said: "Then your worries will be taken care of and your sins forgiven."', 'Tirmidhi 2457 · Hasan'],
      ['The closest of people to me on the Day of Resurrection are those who send the most salah upon me.', 'Tirmidhi 484 · Hasan per at-Tirmidhi'],
    ],
  },
  {
    id: 'rabbana', title: '40 Rabbana', subtitle: 'The "Our Lord" du\'as of the Qur\'an', icon: '🤍', items: rabbana,
  },
  {
    id: 'everyday', title: 'Everyday du\'as', subtitle: 'Eating, home, masjid, sleep, travel…', icon: '🤲',
    items: [
      { id: 'wake', title: 'Waking up', arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', translit: 'Alhamdu lillahil-ladhi ahyana ba\'da ma amatana wa ilayhin-nushur.', en: 'All praise is for Allah who gave us life after causing us to die, and to Him is the resurrection.', ref: 'Bukhari 6324' },
      { id: 'toilet_in', title: 'Entering the toilet', arabic: 'بِسْمِ اللَّهِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ', translit: 'Bismillah. Allahumma inni a\'udhu bika minal-khubuthi wal-khaba\'ith.', en: 'In the name of Allah. O Allah, I seek refuge in You from evil and evil beings.', ref: 'Bukhari 142, Tirmidhi 606' },
      { id: 'toilet_out', title: 'Leaving the toilet', arabic: 'غُفْرَانَكَ', translit: 'Ghufranak.', en: 'I seek Your forgiveness.', ref: 'Abu Dawud 30, Tirmidhi 7' },
      { id: 'wudu_after', title: 'After wudu', arabic: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ', translit: 'Ashhadu an la ilaha illallahu wahdahu la sharika lah, wa ashhadu anna Muhammadan \'abduhu wa rasuluh.', en: 'I bear witness that none has the right to be worshipped but Allah alone, without partner, and that Muhammad is His servant and Messenger.', note: 'The eight gates of Jannah are opened for him.', ref: 'Muslim 234' },
      { id: 'home_out', title: 'Leaving home', arabic: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', translit: 'Bismillah, tawakkaltu \'alallah, wa la hawla wa la quwwata illa billah.', en: 'In the name of Allah, I place my trust in Allah, and there is no might nor power except with Allah.', ref: 'Abu Dawud 5095, Tirmidhi 3426' },
      { id: 'home_in', title: 'Entering home', arabic: 'بِسْمِ اللَّهِ وَلَجْنَا، وَبِسْمِ اللَّهِ خَرَجْنَا، وَعَلَىٰ رَبِّنَا تَوَكَّلْنَا', translit: 'Bismillahi walajna, wa bismillahi kharajna, wa \'ala rabbina tawakkalna.', en: 'In the name of Allah we enter, in the name of Allah we leave, and upon our Lord we rely.', ref: 'Abu Dawud 5096' },
      { id: 'masjid_in', title: 'Entering the masjid', arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ', translit: 'Allahummaf-tah li abwaba rahmatik.', en: 'O Allah, open for me the doors of Your mercy.', ref: 'Muslim 713' },
      { id: 'masjid_out', title: 'Leaving the masjid', arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ', translit: 'Allahumma inni as\'aluka min fadlik.', en: 'O Allah, I ask You of Your bounty.', ref: 'Muslim 713' },
      { id: 'eat_before', title: 'Before eating', arabic: 'بِسْمِ اللَّهِ', translit: 'Bismillah.', en: 'In the name of Allah. (If you forget: بِسْمِ اللَّهِ أَوَّلَهُ وَآخِرَهُ, "Bismillahi awwalahu wa akhirah".)', ref: 'Abu Dawud 3767, Tirmidhi 1858' },
      { id: 'eat_after', title: 'After eating', arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَٰذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ', translit: 'Alhamdu lillahil-ladhi at\'amani hadha wa razaqanihi min ghayri hawlin minni wa la quwwah.', en: 'All praise is for Allah who fed me this and provided it for me without any might or power from myself.', note: 'His past sins are forgiven.', ref: 'Abu Dawud 4023, Tirmidhi 3458' },
      { id: 'iftar', title: 'Breaking the fast', arabic: 'ذَهَبَ الظَّمَأُ، وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ', translit: 'Dhahabadh-dhama\', wabtallatil-\'uruq, wa thabatal-ajru in sha\' Allah.', en: 'The thirst is gone, the veins are moistened, and the reward is certain, if Allah wills.', ref: 'Abu Dawud 2357' },
      { id: 'travel', title: 'Travelling / riding', arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَىٰ رَبِّنَا لَمُنْقَلِبُونَ', translit: 'Subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrinin, wa inna ila rabbina lamunqalibun.', en: 'Glory be to Him who has subjected this to us, and we could never have done it ourselves. And to our Lord we will surely return.', ref: 'Qur\'an 43:13–14; Muslim 1342' },
      { id: 'sneeze', title: 'Sneezing', arabic: 'الْحَمْدُ لِلَّهِ', translit: 'Alhamdulillah. (Reply: Yarhamukallah. Then: Yahdikumullahu wa yuslihu balakum.)', en: 'All praise is for Allah. (Reply: May Allah have mercy on you. Then: May Allah guide you and set your affairs right.)', ref: 'Bukhari 6224' },
      { id: 'distress', title: 'In distress (du\'a of Yunus)', arabic: 'لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ', translit: 'La ilaha illa anta subhanaka inni kuntu minaz-zalimin.', en: 'None has the right to be worshipped but You. Glory be to You; indeed I have been among the wrongdoers.', note: 'No Muslim calls with it for anything except that Allah answers him.', ref: 'Qur\'an 21:87; Tirmidhi 3505' },
      { id: 'knowledge', title: 'For knowledge', arabic: 'رَبِّ زِدْنِي عِلْمًا', translit: 'Rabbi zidni \'ilma.', en: 'My Lord, increase me in knowledge.', ref: 'Qur\'an 20:114' },
      { id: 'rabbana_atina', title: 'Good in both worlds', quran: '2:201', ref: 'Qur\'an 2:201; the Prophet ﷺ made this du\'a often (Bukhari 6389)' },
      { id: 'parents', title: 'For parents', quran: '17:24', ref: 'Qur\'an 17:24' },
      { ...kursi, title: 'Before sleeping: Ayat al-Kursi', ref: 'Bukhari 2311' },
      { id: 'sleep', title: 'Before sleeping', arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', translit: 'Bismika Allahumma amutu wa ahya.', en: 'In Your name, O Allah, I die and I live.', ref: 'Bukhari 6324' },
    ],
  },
];
