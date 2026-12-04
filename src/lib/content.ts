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
    text: "No Muslim dies and forty men who associate nothing with Allah stand over his funeral prayer, except that Allah accepts their intercession for him.",
    source: "Sahih Muslim 948",
  },

  // ── Both
  {
    id: "five-rights",
    kind: "hadith",
    theme: "both",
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

export const duas = [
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
];

export const janazahSteps = [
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
];

export const visitingEtiquette = [
  { title: "Check first", body: "Confirm visiting hours and that the family welcomes visitors. Hospitals may limit numbers." },
  { title: "Keep it short", body: "Unless asked to stay, a brief visit is kinder. Rest is part of healing." },
  { title: "Bring hope", body: "Speak gently, remind them of Allah’s mercy and that sickness wipes away sins." },
  { title: "Make du‘a", body: "Place your right hand on them if appropriate and recite the du‘a of the Prophet ﷺ." },
  { title: "Offer real help", body: "Meals, rides, childcare, errands — practical support lifts a family’s burden." },
  { title: "Can’t visit?", body: "A phone call, a message, or a du‘a in the last third of the night is never lost." },
];
