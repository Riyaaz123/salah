// Sunnahs of the Prophet ﷺ in daily life: a reference list (nothing to tick), grouped by moment.
// Each reference was checked against the hadith text (Bukhari/Muslim by standard number;
// Abu Dawud/Tirmidhi gradings as given by the Darussalam / al-Albani editions).

export const LIFE = [
  {
    id: 'waking', icon: '🌅', title: 'Waking up',
    items: [
      { t: 'Praise Allah as you wake', d: 'He would say on waking:', ar: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', en: 'All praise is for Allah who gave us life after causing us to die, and to Him is the return.', ref: 'Bukhari 6312' },
      { t: 'Wipe the sleep from your face', d: 'He woke, wiped the sleep from his face with his hand, and recited the last ten ayahs of Surah Al-Imran (3:190–200).', ref: 'Bukhari 183' },
      { t: 'Use the miswak', d: 'Whenever he got up at night he cleaned his mouth with the miswak.', ref: 'Bukhari 245' },
      { t: 'Wash your hands before dipping them', d: 'Wash your hands three times before putting them in a vessel, for you do not know where your hand was during the night.', ref: 'Muslim 278' },
      { t: 'Rinse the nose three times', d: 'On waking and making wudu, rinse and blow out the nose three times.', ref: 'Bukhari 3295' },
    ],
  },
  {
    id: 'toilet', icon: '🚪', title: 'The toilet',
    items: [
      { t: 'Seek refuge on entering', d: 'Enter with the left foot and say:', ar: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ', en: 'O Allah, I seek refuge in You from the male and female devils.', ref: 'Bukhari 142' },
      { t: 'Ask forgiveness on leaving', d: 'Leave with the right foot and say:', ar: 'غُفْرَانَكَ', en: 'I ask Your forgiveness.', ref: 'Abu Dawud 30 (sahih)' },
    ],
  },
  {
    id: 'wudu', icon: '💧', title: 'Wudu & cleanliness',
    items: [
      { t: 'Begin with the right', d: 'He liked to start with the right in wearing shoes, combing his hair, purifying himself, and in all his affairs.', ref: 'Bukhari 168' },
      { t: 'Miswak with every prayer', d: '"Were it not hard on my Ummah, I would have ordered them to use the miswak with every prayer."', ref: 'Bukhari 887' },
      { t: 'Miswak on coming home', d: 'The first thing he did on entering his house was use the miswak.', ref: 'Muslim 253' },
      { t: 'The shahadah after wudu', d: 'Whoever makes wudu well and then says "Ashhadu an la ilaha illallah… wa anna Muhammadan ‘abduhu wa rasuluh", the eight gates of Paradise are opened for him.', ref: 'Muslim 234' },
      { t: 'Keep up the fitrah', d: 'Trim the moustache, clip the nails, remove underarm and pubic hair: not left longer than forty nights.', ref: 'Bukhari 5889, Muslim 258' },
      { t: 'Look after your hair', d: '"Whoever has hair, let him honour it."', ref: 'Abu Dawud 4163 (hasan)' },
      { t: 'Love perfume', d: 'He never turned down a gift of perfume.', ref: 'Bukhari 2582' },
    ],
  },
  {
    id: 'eating', icon: '🍽️', title: 'Eating & drinking',
    items: [
      { t: 'Bismillah, right hand, from what is near you', d: '"Mention the name of Allah, eat with your right hand, and eat from what is in front of you."', ref: 'Bukhari 5376' },
      { t: 'If you forgot bismillah', d: 'Say when you remember:', ar: 'بِسْمِ اللَّهِ أَوَّلَهُ وَآخِرَهُ', en: 'In the name of Allah, at its beginning and its end.', ref: 'Abu Dawud 3767 (sahih)' },
      { t: 'Never criticise food', d: 'He never found fault with food: if he liked it he ate it, and if not he left it.', ref: 'Bukhari 5409' },
      { t: 'Don\'t eat reclining', d: '"I do not eat while reclining."', ref: 'Bukhari 5398' },
      { t: 'Lick your fingers, pick up what falls', d: 'Pick up a dropped morsel, remove any dirt and eat it; lick your fingers, for you do not know where the blessing lies.', ref: 'Muslim 2033' },
      { t: 'A third for food, a third for drink', d: '"It is enough for the son of Adam to eat a few morsels to keep his back straight… a third for his food, a third for his drink and a third for his breath."', ref: 'Tirmidhi 2380 (sahih)' },
      { t: 'Drink sitting, in three breaths', d: 'He drank in three breaths, outside the vessel, saying it is more quenching and wholesome; and he discouraged drinking while standing.', ref: 'Muslim 2028, Muslim 2024' },
      { t: 'Don\'t breathe into the cup', d: '"When you drink, do not breathe into the vessel."', ref: 'Bukhari 5630' },
      { t: 'Praise Allah afterwards', d: 'Allah is pleased with the servant who praises Him after eating or drinking. Say:', ar: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ', en: 'All praise is for Allah who fed me this and provided it for me without any might or power from me.', ref: 'Muslim 2734, Abu Dawud 4023 (hasan)' },
      { t: 'Break the fast with dates', d: 'He broke his fast with fresh dates, or dry dates, or else a few sips of water.', ref: 'Abu Dawud 2356 (hasan sahih)' },
      { t: 'Eat suhur', d: '"Take suhur, for in suhur there is blessing."', ref: 'Muslim 1095' },
    ],
  },
  {
    id: 'dress', icon: '👕', title: 'Dressing',
    items: [
      { t: 'Right side first', d: 'When he put on a shirt he began with the right side.', ref: 'Tirmidhi 1766 (sahih)' },
      { t: 'Shoes: right on first, left off first', d: 'Put on the right shoe first and take off the left first; and don\'t walk in one shoe.', ref: 'Bukhari 5855, Muslim 2097' },
      { t: 'Du\'a for new clothes', d: 'On wearing a new garment he praised Allah: "O Allah, to You is all praise, You clothed me with it; I ask You for its good and the good it was made for."', ref: 'Abu Dawud 4020 (sahih)' },
    ],
  },
  {
    id: 'home', icon: '🏠', title: 'Home & family',
    items: [
      { t: 'Leaving home', d: 'Say on going out:', ar: 'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', en: 'In the name of Allah, I trust in Allah; there is no might nor power except with Allah. (It is said: you are guided, protected and defended.)', ref: 'Abu Dawud 5095 (sahih)' },
      { t: 'Say bismillah entering home', d: 'When you mention Allah on entering and at your meal, Shaytan says to his companions: "No place to stay and no dinner for you."', ref: 'Muslim 2018' },
      { t: 'Help at home', d: 'Aisha was asked what he did at home. She said: he kept himself busy serving his family, and when the time of prayer came he went out to pray.', ref: 'Bukhari 676' },
      { t: 'Pray some prayers at home', d: '"Make some of your prayers in your houses, and do not make them graves."', ref: 'Bukhari 1187' },
      { t: 'Mercy and affection to children', d: 'He kissed his grandson al-Hasan and said: "Whoever does not show mercy will not be shown mercy."', ref: 'Bukhari 5997' },
      { t: 'Never struck a woman or a servant', d: 'He never struck anyone with his hand, neither a woman nor a servant.', ref: 'Muslim 2328' },
      { t: 'At nightfall', d: 'Keep the children in at nightfall, close the doors and mention Allah\'s name, cover the vessels.', ref: 'Bukhari 5623' },
    ],
  },
  {
    id: 'masjid', icon: '🕌', title: 'The masjid',
    items: [
      { t: 'Entering', d: 'Enter with the right foot and say:', ar: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ', en: 'O Allah, open for me the doors of Your mercy.', ref: 'Muslim 713' },
      { t: 'Two rak\'ahs before sitting', d: '"When one of you enters the masjid, let him pray two rak\'ahs before he sits."', ref: 'Bukhari 444' },
      { t: 'Walk calmly to the prayer', d: 'When the iqamah is called, walk with calm and dignity, don\'t rush.', ref: 'Bukhari 636' },
      { t: 'Leaving', d: 'Leave with the left foot and say:', ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ', en: 'O Allah, I ask You of Your bounty.', ref: 'Muslim 713' },
    ],
  },
  {
    id: 'people', icon: '🤝', title: 'With people',
    items: [
      { t: 'Spread the salaam', d: '"Shall I tell you something which, if you do it, you will love one another? Spread the salaam among you."', ref: 'Muslim 54' },
      { t: 'Smile', d: '"Your smiling in the face of your brother is charity."', ref: 'Tirmidhi 1956 (sahih)' },
      { t: 'Shake hands', d: 'Two Muslims who meet and shake hands are forgiven before they part.', ref: 'Abu Dawud 5212 (sahih)' },
      { t: 'Say only good', d: '"Whoever believes in Allah and the Last Day, let him say good or keep silent."', ref: 'Bukhari 6018' },
      { t: 'Tell your brother you love him', d: '"When a man loves his brother, let him tell him that he loves him."', ref: 'Abu Dawud 5124 (sahih)' },
      { t: 'Thank people', d: '"Whoever does not thank people has not thanked Allah."', ref: 'Abu Dawud 4811 (sahih)' },
      { t: 'Give and return gifts', d: 'He used to accept gifts and give something in return.', ref: 'Bukhari 2585' },
      { t: 'Visit the sick', d: 'Whoever visits a sick person stays in the harvest of Paradise until he returns.', ref: 'Muslim 2568' },
      { t: 'Make du\'a for others in their absence', d: 'An angel says: "And for you the same."', ref: 'Muslim 2732' },
      { t: 'Sneezing', d: 'The one who sneezes says "Alhamdulillah"; the one who hears says "Yarhamukallah"; and he replies "Yahdikumullahu wa yuslihu balakum". He covered his mouth and lowered the sound when he sneezed.', ref: 'Bukhari 6224, Abu Dawud 5029' },
      { t: 'Cover your mouth when yawning', d: 'Hold back a yawn as much as you can, and put your hand over your mouth.', ref: 'Muslim 2995' },
      { t: 'Remove harm from the path', d: 'A man moved a thorny branch out of the road; Allah appreciated it and forgave him.', ref: 'Muslim 1914' },
      { t: 'Make things easy', d: '"Make things easy and do not make them hard; give glad tidings and do not drive people away."', ref: 'Bukhari 69' },
    ],
  },
  {
    id: 'day', icon: '☀️', title: 'Through the day',
    items: [
      { t: 'Remember Allah at all times', d: 'He used to remember Allah in all his moments.', ref: 'Muslim 373' },
      { t: 'Istighfar, a hundred times', d: '"I seek Allah\'s forgiveness a hundred times a day."', ref: 'Muslim 2702, Bukhari 6307' },
      { t: 'Midday nap (qaylulah)', d: 'He would take a midday nap; Umm Sulaym spread a leather mat for him to rest on.', ref: 'Bukhari 6281' },
      { t: 'Fast Mondays and Thursdays', d: 'Deeds are presented on Monday and Thursday, "and I love that my deeds are presented while I am fasting." Monday is also the day he was born.', ref: 'Tirmidhi 747 (sahih), Muslim 1162' },
      { t: 'Three days each month', d: 'He advised fasting three days every month, two rak\'ahs of Duha, and witr before sleeping.', ref: 'Bukhari 1981' },
      { t: 'Recite over yourself when ill', d: 'When ill, he recited al-Falaq and an-Nas and blew over his body.', ref: 'Bukhari 5016' },
    ],
  },
  {
    id: 'travel', icon: '🧳', title: 'Travel',
    items: [
      { t: 'Prefer Thursdays', d: 'He liked to set out on journeys on a Thursday.', ref: 'Bukhari 2950' },
      { t: 'The travel du\'a', d: 'Say takbir three times on setting off, then "Subhanalladhi sakhkhara lana hadha wa ma kunna lahu muqrinin, wa inna ila Rabbina lamunqalibun…"', ref: 'Muslim 1342' },
      { t: 'Takbir going up, tasbih going down', d: 'Say "Allahu akbar" when climbing and "Subhanallah" when descending.', ref: 'Bukhari 2993' },
      { t: 'Hurry home', d: 'Travel is a piece of hardship; when your need is done, hurry back to your family.', ref: 'Bukhari 1804' },
      { t: 'Two rak\'ahs on return', d: 'On returning from a journey he went first to the masjid and prayed two rak\'ahs.', ref: 'Bukhari 3088' },
    ],
  },
  {
    id: 'sleep', icon: '🌙', title: 'Sleeping',
    items: [
      { t: 'Sleep early', d: 'He disliked sleeping before Isha and talking after it.', ref: 'Bukhari 568' },
      { t: 'Sleep in wudu, on the right side', d: 'Make wudu as for prayer, lie on your right side and say "Allahumma aslamtu wajhi ilayk…", making these your last words.', ref: 'Bukhari 247' },
      { t: 'Dust off the bed', d: 'Shake out your bed three times before lying on it.', ref: 'Bukhari 6320' },
      { t: 'Recite and blow', d: 'Each night he cupped his hands, recited al-Ikhlas, al-Falaq and an-Nas, blew into them and wiped over his body, three times. And Ayat al-Kursi.', ref: 'Bukhari 5017, Bukhari 2311' },
      { t: 'Tasbih before sleep', d: 'Say SubhanAllah 33, Alhamdulillah 33, Allahu akbar 34: better than a servant.', ref: 'Bukhari 3705, Muslim 2727' },
      { t: 'Hand under the right cheek', d: 'He put his right hand under his cheek and said three times:', ar: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ', en: 'O Allah, protect me from Your punishment on the Day You resurrect Your servants.', ref: 'Abu Dawud 5045 (sahih)' },
      { t: 'The last words', d: 'Before sleeping:', ar: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', en: 'In Your name, O Allah, I die and I live.', ref: 'Bukhari 6324' },
      { t: 'Dreams', d: 'A good dream is from Allah: praise Him and tell those you love. For a bad one: spit lightly to the left three times, seek refuge in Allah, turn over and tell no one.', ref: 'Bukhari 6985, Muslim 2262' },
    ],
  },
];
