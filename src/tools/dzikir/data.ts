// Dzikir and daily prayers, typed in by hand from well-known collections
// (Hisnul Muslim and the hadith named in `src`). Short texts only; the
// owner should proofread the Arabic before release.

export type Set = 'pagi' | 'petang' | 'salat' | 'harian'

export interface Dzikr {
  id: string
  title: [string, string]
  arabic: string
  latin: string
  meaning: [string, string]
  /** How many times to read it. */
  count: number
  src: string
  sets: Set[]
}

const PP: Set[] = ['pagi', 'petang']

export const DZIKIR: Dzikr[] = [
  {
    id: 'kursi',
    title: ['Ayat Kursi', 'Ayat al-Kursi'],
    arabic:
      'ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ',
    latin:
      "Allāhu lā ilāha illā huwal-ḥayyul-qayyūm, lā ta'khudzuhū sinatuw wa lā nawm, lahū mā fis-samāwāti wa mā fil-arḍ, man dzal-ladzī yasyfa'u 'indahū illā bi-idznih, ya'lamu mā baina aidīhim wa mā khalfahum, wa lā yuḥīṭūna bisyai'im min 'ilmihī illā bimā syā', wasi'a kursiyyuhus-samāwāti wal-arḍ, wa lā ya'ūduhū ḥifẓuhumā, wa huwal-'aliyyul-'aẓīm.",
    meaning: [
      'Al-Baqarah 255. Allah, tidak ada tuhan selain Dia Yang Mahahidup lagi terus-menerus mengurus makhluk-Nya; tidak mengantuk dan tidak tidur. Milik-Nyalah apa yang di langit dan di bumi. Tidak ada yang dapat memberi syafaat di sisi-Nya tanpa izin-Nya. Dia mengetahui apa yang di hadapan dan di belakang mereka, dan mereka tidak mengetahui sesuatu pun dari ilmu-Nya kecuali yang Dia kehendaki. Kursi-Nya meliputi langit dan bumi, dan Dia tidak merasa berat memelihara keduanya; Dia Mahatinggi lagi Mahabesar.',
      'Al-Baqarah 255. Allah, there is no god but Him, the Ever-Living, the Sustainer of all. Neither drowsiness nor sleep overtakes Him. To Him belongs whatever is in the heavens and the earth. None can intercede with Him except by His permission. He knows what is before them and what is behind them, and they encompass nothing of His knowledge except what He wills. His Throne extends over the heavens and the earth, and preserving them does not weary Him; He is the Most High, the Most Great.',
    ],
    count: 1,
    src: 'QS. Al-Baqarah: 255; HR. an-Nasa’i (Amal al-Yaum wal-Lailah)',
    sets: [...PP],
  },
  {
    id: 'ikhlas',
    title: ['Surah Al-Ikhlas', 'Surah Al-Ikhlas'],
    arabic: 'قُلْ هُوَ ٱللَّهُ أَحَدٌ ۝ ٱللَّهُ ٱلصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ',
    latin: "Qul huwallāhu aḥad. Allāhuṣ-ṣamad. Lam yalid wa lam yūlad. Wa lam yakul lahū kufuwan aḥad.",
    meaning: [
      'Katakanlah: Dialah Allah Yang Maha Esa. Allah tempat bergantung segala sesuatu. Dia tidak beranak dan tidak diperanakkan. Dan tidak ada sesuatu pun yang setara dengan Dia.',
      'Say: He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born, and there is none comparable to Him.',
    ],
    count: 3,
    src: 'QS. Al-Ikhlas; HR. Abu Dawud 5082, at-Tirmidzi 3575',
    sets: [...PP],
  },
  {
    id: 'falaq',
    title: ['Surah Al-Falaq', 'Surah Al-Falaq'],
    arabic: 'قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ ٱلنَّفَّٰثَٰتِ فِى ٱلْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ',
    latin: "Qul a'ūdzu birabbil-falaq. Min syarri mā khalaq. Wa min syarri ghāsiqin idzā waqab. Wa min syarrin-naffāṡāti fil-'uqad. Wa min syarri ḥāsidin idzā ḥasad.",
    meaning: [
      'Katakanlah: Aku berlindung kepada Tuhan yang menguasai subuh, dari kejahatan makhluk-Nya, dari kejahatan malam apabila gelap gulita, dari kejahatan perempuan penyihir yang meniup pada buhul-buhul, dan dari kejahatan pendengki apabila ia dengki.',
      'Say: I seek refuge in the Lord of daybreak, from the evil of what He created, from the evil of darkness when it settles, from the evil of those who blow on knots, and from the evil of an envier when he envies.',
    ],
    count: 3,
    src: 'QS. Al-Falaq; HR. Abu Dawud 5082, at-Tirmidzi 3575',
    sets: [...PP],
  },
  {
    id: 'nas',
    title: ['Surah An-Nas', 'Surah An-Nas'],
    arabic: 'قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ ۝ مَلِكِ ٱلنَّاسِ ۝ إِلَٰهِ ٱلنَّاسِ ۝ مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ ۝ ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ ۝ مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ',
    latin: "Qul a'ūdzu birabbin-nās. Malikin-nās. Ilāhin-nās. Min syarril-waswāsil-khannās. Alladzī yuwaswisu fī ṣudūrin-nās. Minal-jinnati wan-nās.",
    meaning: [
      'Katakanlah: Aku berlindung kepada Tuhan manusia, Raja manusia, Sembahan manusia, dari kejahatan bisikan setan yang bersembunyi, yang membisikkan ke dalam dada manusia, dari golongan jin dan manusia.',
      'Say: I seek refuge in the Lord of mankind, the King of mankind, the God of mankind, from the evil of the retreating whisperer who whispers into the hearts of mankind, from among jinn and mankind.',
    ],
    count: 3,
    src: 'QS. An-Nas; HR. Abu Dawud 5082, at-Tirmidzi 3575',
    sets: [...PP],
  },
  {
    id: 'sayyidul',
    title: ['Sayyidul Istighfar', 'Sayyid al-Istighfar'],
    arabic:
      'اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لاَ يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ',
    latin:
      "Allāhumma anta rabbī lā ilāha illā anta, khalaqtanī wa ana 'abduka, wa ana 'alā 'ahdika wa wa'dika mastaṭa'tu, a'ūdzu bika min syarri mā ṣana'tu, abū'u laka bini'matika 'alayya, wa abū'u bidzanbī faghfir lī fa-innahū lā yaghfirudz-dzunūba illā anta.",
    meaning: [
      'Ya Allah, Engkau Tuhanku, tidak ada tuhan selain Engkau. Engkau menciptakanku dan aku hamba-Mu; aku berpegang pada janji-Mu semampuku. Aku berlindung kepada-Mu dari kejahatan perbuatanku. Aku mengakui nikmat-Mu atasku dan mengakui dosaku, maka ampunilah aku, sebab tidak ada yang mengampuni dosa selain Engkau.',
      'O Allah, You are my Lord, there is no god but You. You created me and I am Your servant; I keep Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favour upon me and I acknowledge my sin, so forgive me, for none forgives sins but You.',
    ],
    count: 1,
    src: 'HR. al-Bukhari 6306',
    sets: [...PP],
  },
  {
    id: 'bismillah',
    title: ['Perlindungan dari mara bahaya', 'Protection from harm'],
    arabic: 'بِسْمِ اللَّهِ الَّذِي لاَ يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الأَرْضِ وَلاَ فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    latin: "Bismillāhilladzī lā yaḍurru ma'asmihī syai'un fil-arḍi wa lā fis-samā', wa huwas-samī'ul-'alīm.",
    meaning: [
      'Dengan nama Allah yang bersama nama-Nya tidak ada sesuatu pun di bumi dan di langit yang membahayakan; Dialah Yang Maha Mendengar lagi Maha Mengetahui.',
      'In the name of Allah, with whose name nothing on earth or in heaven can cause harm; He is the All-Hearing, the All-Knowing.',
    ],
    count: 3,
    src: 'HR. Abu Dawud 5088, at-Tirmidzi 3388',
    sets: [...PP],
  },
  {
    id: 'radhitu',
    title: ['Ridha Allah, Islam, dan Nabi', 'Contentment with Allah, Islam and the Prophet'],
    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالإِسْلاَمِ دِينًا، وَبِمُحَمَّدٍ صلى الله عليه وسلم نَبِيًّا',
    latin: "Raḍītu billāhi rabbā, wa bil-islāmi dīnā, wa bi-muḥammadin ṣallallāhu 'alaihi wa sallama nabiyyā.",
    meaning: [
      'Aku ridha Allah sebagai Tuhan, Islam sebagai agama, dan Muhammad ﷺ sebagai nabi.',
      'I am pleased with Allah as Lord, Islam as religion, and Muhammad ﷺ as Prophet.',
    ],
    count: 3,
    src: 'HR. Abu Dawud 5072, at-Tirmidzi 3389',
    sets: [...PP],
  },
  {
    id: 'subhanallah-100',
    title: ['Tasbih dan tahmid', 'Tasbih and tahmid'],
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    latin: "Subḥānallāhi wa biḥamdih.",
    meaning: ['Mahasuci Allah dan segala puji bagi-Nya.', 'Glory and praise be to Allah.'],
    count: 100,
    src: 'HR. Muslim 2692',
    sets: [...PP],
  },
  {
    id: 'istighfar',
    title: ['Istighfar', 'Istighfar'],
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    latin: "Astaghfirullāh.",
    meaning: ['Aku memohon ampun kepada Allah.', 'I seek forgiveness from Allah.'],
    count: 3,
    src: 'HR. Muslim 591',
    sets: ['salat'],
  },
  {
    id: 'salam',
    title: ['Allahumma antas-salam', 'Allahumma antas-salam'],
    arabic: 'اللَّهُمَّ أَنْتَ السَّلاَمُ وَمِنْكَ السَّلاَمُ تَبَارَكْتَ يَا ذَا الْجَلاَلِ وَالإِكْرَامِ',
    latin: "Allāhumma antas-salām wa minkas-salām, tabārakta yā dzal-jalāli wal-ikrām.",
    meaning: [
      'Ya Allah, Engkaulah As-Salam dan dari-Mu kesejahteraan; Mahasuci Engkau, wahai Pemilik keagungan dan kemuliaan.',
      'O Allah, You are Peace and from You comes peace; blessed are You, O Possessor of majesty and honour.',
    ],
    count: 1,
    src: 'HR. Muslim 591',
    sets: ['salat'],
  },
  {
    id: 'tasbih-33',
    title: ['Subhanallah', 'Subhanallah'],
    arabic: 'سُبْحَانَ اللَّهِ',
    latin: 'Subḥānallāh.',
    meaning: ['Mahasuci Allah.', 'Glory be to Allah.'],
    count: 33,
    src: 'HR. Muslim 595',
    sets: ['salat'],
  },
  {
    id: 'tahmid-33',
    title: ['Alhamdulillah', 'Alhamdulillah'],
    arabic: 'الْحَمْدُ لِلَّهِ',
    latin: 'Alḥamdulillāh.',
    meaning: ['Segala puji bagi Allah.', 'All praise is for Allah.'],
    count: 33,
    src: 'HR. Muslim 595',
    sets: ['salat'],
  },
  {
    id: 'takbir-33',
    title: ['Allahu akbar', 'Allahu akbar'],
    arabic: 'اللَّهُ أَكْبَرُ',
    latin: 'Allāhu akbar.',
    meaning: ['Allah Mahabesar.', 'Allah is the Greatest.'],
    count: 33,
    src: 'HR. Muslim 595',
    sets: ['salat'],
  },
  {
    id: 'tahlil',
    title: ['Tahlil penutup', 'Closing tahlil'],
    arabic: 'لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    latin: "Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa 'alā kulli syai'in qadīr.",
    meaning: [
      'Tidak ada tuhan selain Allah semata, tiada sekutu bagi-Nya; milik-Nyalah kerajaan dan segala puji, dan Dia Mahakuasa atas segala sesuatu.',
      'There is no god but Allah alone, with no partner; His is the dominion and His is the praise, and He has power over all things.',
    ],
    count: 1,
    src: 'HR. Muslim 597',
    sets: ['salat'],
  },
  {
    id: 'sebelum-makan',
    title: ['Sebelum makan', 'Before eating'],
    arabic: 'بِسْمِ اللَّهِ',
    latin: 'Bismillāh. (Jika lupa di awal: Bismillāhi awwalahu wa ākhirahu.)',
    meaning: ['Dengan nama Allah. (Jika lupa di awal: dengan nama Allah di awal dan di akhirnya.)', 'In the name of Allah. (If forgotten at the start: in the name of Allah at its beginning and its end.)'],
    count: 1,
    src: 'HR. Abu Dawud 3767, at-Tirmidzi 1858',
    sets: ['harian'],
  },
  {
    id: 'setelah-makan',
    title: ['Setelah makan', 'After eating'],
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلاَ قُوَّةٍ',
    latin: "Alḥamdulillāhilladzī aṭ'amanī hādzā wa razaqanīhi min ghairi ḥawlin minnī wa lā quwwah.",
    meaning: [
      'Segala puji bagi Allah yang memberiku makanan ini dan merezekikannya kepadaku tanpa daya dan kekuatan dariku.',
      'All praise is for Allah who fed me this and provided it for me without any might or power from me.',
    ],
    count: 1,
    src: 'HR. Abu Dawud 4023, at-Tirmidzi 3458',
    sets: ['harian'],
  },
  {
    id: 'sebelum-tidur',
    title: ['Sebelum tidur', 'Before sleeping'],
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    latin: "Bismikallāhumma amūtu wa aḥyā.",
    meaning: ['Dengan nama-Mu ya Allah, aku mati dan aku hidup.', 'In Your name, O Allah, I die and I live.'],
    count: 1,
    src: 'HR. al-Bukhari 6324',
    sets: ['harian'],
  },
  {
    id: 'bangun-tidur',
    title: ['Bangun tidur', 'On waking'],
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    latin: "Alḥamdulillāhilladzī aḥyānā ba'da mā amātanā wa ilaihin-nusyūr.",
    meaning: [
      'Segala puji bagi Allah yang menghidupkan kami setelah mematikan kami, dan kepada-Nya kami dibangkitkan.',
      'All praise is for Allah who gave us life after causing us to die, and to Him is the resurrection.',
    ],
    count: 1,
    src: 'HR. al-Bukhari 6324',
    sets: ['harian'],
  },
  {
    id: 'keluar-rumah',
    title: ['Keluar rumah', 'Leaving home'],
    arabic: 'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ',
    latin: "Bismillāhi tawakkaltu 'alallāhi wa lā ḥawla wa lā quwwata illā billāh.",
    meaning: [
      'Dengan nama Allah, aku bertawakal kepada Allah; tidak ada daya dan kekuatan kecuali dengan pertolongan Allah.',
      'In the name of Allah, I place my trust in Allah; there is no might or power except with Allah.',
    ],
    count: 1,
    src: 'HR. Abu Dawud 5095, at-Tirmidzi 3426',
    sets: ['harian'],
  },
  {
    id: 'masuk-masjid',
    title: ['Masuk masjid', 'Entering the mosque'],
    arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    latin: "Allāhummaftaḥ lī abwāba raḥmatik.",
    meaning: ['Ya Allah, bukakanlah untukku pintu-pintu rahmat-Mu.', 'O Allah, open for me the doors of Your mercy.'],
    count: 1,
    src: 'HR. Muslim 713',
    sets: ['harian'],
  },
  {
    id: 'keluar-masjid',
    title: ['Keluar masjid', 'Leaving the mosque'],
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
    latin: "Allāhumma innī as'aluka min faḍlik.",
    meaning: ['Ya Allah, aku memohon karunia-Mu.', 'O Allah, I ask You for Your bounty.'],
    count: 1,
    src: 'HR. Muslim 713',
    sets: ['harian'],
  },
]

export const SET_LABEL: Record<Set, [string, string]> = {
  pagi: ['Pagi', 'Morning'],
  petang: ['Petang', 'Evening'],
  salat: ['Setelah salat', 'After prayer'],
  harian: ['Doa harian', 'Daily prayers'],
}
