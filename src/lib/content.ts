import type { Lang } from "./i18n";

export type Narration = {
  id: string;
  kind: "quran" | "hadith" | "qudsi";
  theme: "sick" | "janazah" | "both" | "charity";
  /** English translation (shown in quotation marks). */
  text: string;
  /** Original Arabic, exactly as it should appear. */
  arabic?: string;
  source: string;
  sourceAr?: string;
};

/** Qur’an and authentic narrations shown across the site. Keep wording and sources accurate when editing. */
export const narrations: Narration[] = [
  // ── Visiting the sick · فضل زيارة المريض
  {
    id: "quran-26-80",
    kind: "quran",
    theme: "sick",
    arabic: "﴿وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ﴾",
    text: "And when I am ill, it is He who cures me.",
    source: "Qur’an 26:80 (Ash-Shu‘arā’)",
    sourceAr: "[الشعراء: 80]",
  },
  {
    id: "harvest-of-paradise",
    kind: "hadith",
    theme: "sick",
    arabic: "«مَنْ عَادَ مَرِيضًا لَمْ يَزَلْ فِي خُرْفَةِ الْجَنَّةِ حَتَّى يَرْجِعَ»",
    sourceAr: "رواه مسلم",
    text: "Whoever visits a sick person remains in the harvest of Paradise until he returns.",
    source: "Sahih Muslim 2568",
  },
  {
    id: "seventy-thousand-angels",
    kind: "hadith",
    theme: "sick",
    arabic:
      "«مَا مِنْ مُسْلِمٍ يَعُودُ مُسْلِمًا غُدْوَةً، إِلَّا صَلَّى عَلَيْهِ سَبْعُونَ أَلْفَ مَلَكٍ حَتَّى يُمْسِيَ، وَإِنْ عَادَهُ عَشِيَّةً إِلَّا صَلَّى عَلَيْهِ سَبْعُونَ أَلْفَ مَلَكٍ حَتَّى يُصْبِحَ، وَكَانَ لَهُ خَرِيفٌ فِي الْجَنَّةِ»",
    text: "No Muslim visits a sick Muslim in the morning except that seventy thousand angels pray for him until the evening; and if he visits him in the evening, seventy thousand angels pray for him until the morning, and he will have a garden of ripe fruit in Paradise.",
    source: "Jami‘ at-Tirmidhi 969",
    sourceAr: "رواه الترمذي",
  },
  {
    id: "qudsi-i-was-sick",
    kind: "qudsi",
    theme: "sick",
    arabic:
      "«يقول الله عز وجل يوم القيامة: يا ابن آدم، مرضت فلم تَعُدْني. قال: يا رب، كيف أعودك وأنت رب العالمين؟ قال: أما علمت أن عبدي فلانًا مرض فلم تَعُدْهُ؟ أما علمت أنك لو عُدْتَهُ لوجدتني عنده؟»",
    text: "Allah, the Mighty and Majestic, will say on the Day of Resurrection: ‘O son of Adam, I was sick and you did not visit Me.’ He will say: ‘O Lord, how could I visit You when You are the Lord of the worlds?’ He will say: ‘Did you not know that My servant so-and-so was sick and you did not visit him? Did you not know that had you visited him, you would have found Me with him?’",
    source: "Sahih Muslim 2569 (Hadith Qudsi)",
    sourceAr: "رواه مسلم",
  },

  // ── Janazah · فضل صلاة الجنازة
  {
    id: "two-qirats",
    kind: "hadith",
    theme: "janazah",
    arabic:
      "«مَن صَلَّى عَلَى جَنَازَةٍ فَلَهُ قِيرَاطٌ، وَمَنِ اتَّبَعَهَا حَتَّى تُدْفَنَ فَلَهُ قِيرَاطَانِ». قيل: وما القيراطان؟ قال: «مِثْلُ الْجَبَلَيْنِ الْعَظِيمَيْنِ»",
    text: "Whoever prays over a funeral will have one qirat, and whoever follows it until it is buried will have two qirats.” It was asked, “What are the two qirats?” He said, “Like two great mountains.",
    source: "Sahih al-Bukhari 1325 · Sahih Muslim 945",
    sourceAr: "رواه البخاري ومسلم",
  },
  {
    id: "forty-men",
    kind: "hadith",
    theme: "janazah",
    arabic:
      "«مَا مِنْ رَجُلٍ مُسْلِمٍ يَمُوتُ فَيَقُومُ عَلَى جَنَازَتِهِ أَرْبَعُونَ رَجُلًا لَا يُشْرِكُونَ بِاللَّهِ شَيْئًا إِلَّا شَفَّعَهُمُ اللَّهُ فِيهِ»",
    sourceAr: "رواه مسلم",
    text: "No Muslim dies and forty men who associate nothing with Allah stand over his funeral prayer, except that Allah accepts their intercession for him.",
    source: "Sahih Muslim 948",
  },

  // ── Both
  {
    id: "five-rights",
    kind: "hadith",
    theme: "both",
    arabic:
      "«حَقُّ الْمُسْلِمِ عَلَى الْمُسْلِمِ خَمْسٌ: رَدُّ السَّلَامِ، وَعِيَادَةُ الْمَرِيضِ، وَاتِّبَاعُ الْجَنَائِزِ، وَإِجَابَةُ الدَّعْوَةِ، وَتَشْمِيتُ الْعَاطِسِ»",
    sourceAr: "رواه البخاري ومسلم",
    text: "The rights of a Muslim upon another Muslim are five: returning the greeting of salam, visiting the sick, following the funeral procession, accepting invitations, and responding to one who sneezes.",
    source: "Sahih al-Bukhari 1240 · Sahih Muslim 2162",
  },

  // ── Spending & charity · فضل الإنفاق والصدقة في سبيل الله
  {
    id: "quran-2-272",
    kind: "quran",
    theme: "charity",
    arabic:
      "﴿وَمَا تُنْفِقُوا مِنْ خَيْرٍ فَلِأَنْفُسِكُمْ ۚ وَمَا تُنْفِقُونَ إِلَّا ابْتِغَاءَ وَجْهِ اللَّهِ ۚ وَمَا تُنْفِقُوا مِنْ خَيْرٍ يُوَفَّ إِلَيْكُمْ وَأَنْتُمْ لَا تُظْلَمُونَ﴾",
    text: "Whatever good you spend is for your own benefit, and you do not spend except seeking the Face of Allah. And whatever good you spend will be repaid to you in full, and you will not be wronged.",
    source: "Qur’an 2:272 (Al-Baqarah)",
    sourceAr: "[البقرة: 272]",
  },
  {
    id: "half-a-date",
    kind: "hadith",
    theme: "charity",
    arabic: "«اتَّقُوا النَّارَ وَلَوْ بِشِقِّ تَمْرَةٍ»",
    text: "Protect yourselves from the Fire, even if only with half a date.",
    source: "Sahih al-Bukhari 1417 · Sahih Muslim 1016",
    sourceAr: "رواه البخاري ومسلم",
  },
  {
    id: "charity-does-not-decrease",
    kind: "hadith",
    theme: "charity",
    arabic: "«مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ»",
    text: "Charity never decreases wealth.",
    source: "Sahih Muslim 2588",
    sourceAr: "رواه مسلم",
  },
  {
    id: "quran-2-261",
    kind: "quran",
    theme: "charity",
    arabic:
      "﴿مَّثَلُ الَّذِينَ يُنفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ كَمَثَلِ حَبَّةٍ أَنبَتَتْ سَبْعَ سَنَابِلَ فِي كُلِّ سُنبُلَةٍ مِّائَةُ حَبَّةٍ ۗ وَاللَّهُ يُضَاعِفُ لِمَن يَشَاءُ﴾",
    text: "The example of those who spend their wealth in the way of Allah is like a seed which grows seven ears; in each ear are a hundred grains. And Allah multiplies for whom He wills.",
    source: "Qur’an 2:261 (Al-Baqarah)",
    sourceAr: "[البقرة: 261]",
  },
  {
    id: "three-deeds",
    kind: "hadith",
    theme: "charity",
    arabic:
      "«إِذَا مَاتَ الْإِنْسَانُ انْقَطَعَ عَنْهُ عَمَلُهُ إِلَّا مِنْ ثَلَاثَةٍ: إِلَّا مِنْ صَدَقَةٍ جَارِيَةٍ، أَوْ عِلْمٍ يُنْتَفَعُ بِهِ، أَوْ وَلَدٍ صَالِحٍ يَدْعُو لَهُ»",
    text: "When a person dies, his deeds come to an end except for three: ongoing charity, knowledge that is benefited from, and a righteous child who prays for him.",
    source: "Sahih Muslim 1631",
    sourceAr: "رواه مسلم",
  },
];

export function narration(id: string): Narration {
  const n = narrations.find((x) => x.id === id);
  if (!n) throw new Error(`Unknown narration: ${id}`);
  return n;
}

export const sectionTitlesAr = {
  sick: "فضل زيارة المريض",
  janazah: "فضل صلاة الجنازة",
  charity: "فضل الإنفاق والصدقة في سبيل الله",
};

export type Dua = {
  title: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  source: string;
};

const DUAS: Record<Lang, Dua[]> = {
  en: [
    {
      title: "When visiting the sick",
      arabic: "لَا بَأْسَ طَهُورٌ إِنْ شَاءَ اللَّهُ",
      transliteration: "Lā ba’sa, ṭahūrun in shā’ Allāh",
      meaning: "No harm — it is a purification, if Allah wills.",
      source: "Sahih al-Bukhari 3616",
    },
    {
      title: "For healing (recite seven times)",
      arabic: "أَسْأَلُ اللَّهَ الْعَظِيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَشْفِيَكَ",
      transliteration: "As’alullāhal-‘Aẓīm, Rabbal-‘Arshil-‘Aẓīm, an yashfiyak",
      meaning: "I ask Allah the Mighty, Lord of the Mighty Throne, to cure you.",
      source: "Sunan Abi Dawud 3106 · Jami‘ at-Tirmidhi 2083",
    },
    {
      title: "Upon hearing of a death",
      arabic: "إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ",
      transliteration: "Innā lillāhi wa innā ilayhi rāji‘ūn",
      meaning: "Indeed we belong to Allah, and indeed to Him we will return.",
      source: "Qur’an 2:156",
    },
    {
      title: "Du‘a for the deceased",
      arabic: "اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ، وَعَافِهِ وَاعْفُ عَنْهُ، وَأَكْرِمْ نُزُلَهُ، وَوَسِّعْ مُدْخَلَهُ",
      transliteration: "Allāhumma-ghfir lahu warḥamhu, wa ‘āfihi wa‘fu ‘anhu, wa akrim nuzulahu, wa wassi‘ mudkhalahu",
      meaning:
        "O Allah, forgive him and have mercy on him, keep him safe and pardon him, honour his arrival and make his entrance wide. (For a woman, say lahā / -hā.)",
      source: "Sahih Muslim 963",
    },
  ],
  // Arabic readers don't need a transliteration or translation, so those are left empty.
  ar: [
    {
      title: "عند عيادة المريض",
      arabic: "لَا بَأْسَ طَهُورٌ إِنْ شَاءَ اللَّهُ",
      transliteration: "",
      meaning: "",
      source: "رواه البخاري",
    },
    {
      title: "دعاء الشفاء (يُقال سبع مرات)",
      arabic: "أَسْأَلُ اللَّهَ الْعَظِيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَشْفِيَكَ",
      transliteration: "",
      meaning: "",
      source: "رواه أبو داود والترمذي",
    },
    {
      title: "عند سماع خبر الوفاة",
      arabic: "إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ",
      transliteration: "",
      meaning: "",
      source: "[البقرة: 156]",
    },
    {
      title: "الدعاء للميت",
      arabic: "اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ، وَعَافِهِ وَاعْفُ عَنْهُ، وَأَكْرِمْ نُزُلَهُ، وَوَسِّعْ مُدْخَلَهُ",
      transliteration: "",
      meaning: "(ويُقال للمرأة: لها، وارحمها…)",
      source: "رواه مسلم",
    },
  ],
};

/** [visiting the sick, healing, hearing of a death, for the deceased] */
export const getDuas = (lang: Lang) => DUAS[lang];

const JANAZAH_STEPS: Record<Lang, { title: string; body: string }[]> = {
  en: [
    {
      title: "First takbir",
      body: "Make your intention, raise your hands saying “Allāhu Akbar”, then recite Surah al-Fātiḥah silently.",
    },
    {
      title: "Second takbir",
      body: "Say “Allāhu Akbar” and send salawat upon the Prophet ﷺ — the Ṣalāh Ibrāhīmiyyah recited in the final sitting of prayer.",
    },
    {
      title: "Third takbir",
      body: "Say “Allāhu Akbar” and make sincere du‘a for the deceased, e.g. “Allāhumma-ghfir lahu warḥamhu” — O Allah, forgive him and have mercy on him.",
    },
    {
      title: "Fourth takbir & salam",
      body: "Say “Allāhu Akbar”, pause briefly (many scholars recommend a short du‘a here), then end with salam to the right — some also turn to the left.",
    },
  ],
  ar: [
    {
      title: "التكبيرة الأولى",
      body: "انوِ الصلاة، وارفع يديك قائلًا «الله أكبر»، ثم اقرأ سورة الفاتحة سرًّا.",
    },
    {
      title: "التكبيرة الثانية",
      body: "قل «الله أكبر»، ثم صلِّ على النبي ﷺ بالصلاة الإبراهيمية التي تُقال في التشهّد الأخير.",
    },
    {
      title: "التكبيرة الثالثة",
      body: "قل «الله أكبر»، ثم ادعُ للميت بإخلاص، مثل: «اللهم اغفر له وارحمه».",
    },
    {
      title: "التكبيرة الرابعة والتسليم",
      body: "قل «الله أكبر»، ثم قف قليلًا (ويستحبّ كثير من العلماء دعاءً قصيرًا هنا)، ثم سلّم عن يمينك — ومن العلماء من يرى التسليم عن الشمال أيضًا.",
    },
  ],
};

export const getJanazahSteps = (lang: Lang) => JANAZAH_STEPS[lang];

const VISITING_ETIQUETTE: Record<Lang, { title: string; body: string }[]> = {
  en: [
    { title: "Check first", body: "Confirm visiting hours and that the family welcomes visitors. Hospitals may limit numbers." },
    { title: "Keep it short", body: "Unless asked to stay, a brief visit is kinder. Rest is part of healing." },
    { title: "Bring hope", body: "Speak gently, remind them of Allah’s mercy and that sickness wipes away sins." },
    { title: "Make du‘a", body: "Place your right hand on them if appropriate and recite the du‘a of the Prophet ﷺ." },
    { title: "Offer real help", body: "Meals, rides, childcare, errands — practical support lifts a family’s burden." },
    { title: "Can’t visit?", body: "A phone call, a message, or a du‘a in the last third of the night is never lost." },
  ],
  ar: [
    { title: "تأكّد أولًا", body: "تأكّد من أوقات الزيارة ومن ترحيب الأسرة بالزوّار، فقد تحدّد المستشفيات عدد الزائرين." },
    { title: "خفّف الزيارة", body: "ما لم يُطلب منك البقاء، فالزيارة القصيرة أرفق بالمريض؛ فالراحة جزء من الشفاء." },
    { title: "بُثّ الأمل", body: "تكلّم بلطف، وذكّره برحمة الله وأن المرض يكفّر الذنوب." },
    { title: "ادعُ له", body: "ضع يدك اليمنى عليه إن كان ذلك مناسبًا، وادعُ له بدعاء النبي ﷺ." },
    { title: "قدّم عونًا حقيقيًّا", body: "وجبات، توصيل، رعاية الأطفال، قضاء الحوائج — العون العملي يخفّف عن الأسرة." },
    { title: "لا تستطيع الزيارة؟", body: "اتصال أو رسالة أو دعوة في الثلث الأخير من الليل لا تضيع أبدًا." },
  ],
};

export const getVisitingEtiquette = (lang: Lang) => VISITING_ETIQUETTE[lang];
