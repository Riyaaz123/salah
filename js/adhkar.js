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

export const CATEGORIES = [
  { id: 'morning', title: 'Morning adhkar', subtitle: 'After Fajr until mid-morning', icon: '🌅', sunnahId: 'adhkar_morning', items: morningEvening(true) },
  { id: 'evening', title: 'Evening adhkar', subtitle: 'After Asr until Maghrib (or later)', icon: '🌇', sunnahId: 'adhkar_evening', items: morningEvening(false) },
  {
    id: 'after-salah', title: 'After salah', subtitle: 'Following every fard prayer', icon: '🕌', sunnahId: 'adhkar_salah',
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
