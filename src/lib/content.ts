export type Narration = { text: string; arabic?: string; source: string; theme: "sick" | "janazah" | "both" };

/** Authentic narrations shown across the site. Keep sources accurate when editing. */
export const narrations: Narration[] = [
  {
    theme: "sick",
    text: "Whoever visits a sick person remains in the harvest of Paradise until he returns.",
    source: "Sahih Muslim 2568",
  },
  {
    theme: "sick",
    text: "No Muslim visits a sick Muslim in the morning except that seventy thousand angels pray for him until the evening; and if he visits him in the evening, seventy thousand angels pray for him until the morning, and he will have a garden in Paradise.",
    source: "Jami‘ at-Tirmidhi 969",
  },
  {
    theme: "sick",
    text: "Allah will say on the Day of Resurrection: “O son of Adam, I was sick and you did not visit Me.” He will say: “O Lord, how could I visit You when You are the Lord of the worlds?” He will say: “Did you not know that My servant so-and-so was sick and you did not visit him? Did you not know that had you visited him, you would have found Me with him?”",
    source: "Sahih Muslim 2569 (Hadith Qudsi)",
  },
  {
    theme: "janazah",
    text: "Whoever attends the funeral until he offers the prayer will have one qirat, and whoever attends until the burial will have two qirats.” It was asked, “What are the two qirats?” He said, “Like two huge mountains.",
    source: "Sahih al-Bukhari 1325 · Sahih Muslim 945",
  },
  {
    theme: "janazah",
    text: "No Muslim dies and forty men who associate nothing with Allah stand over his funeral prayer, except that Allah accepts their intercession for him.",
    source: "Sahih Muslim 948",
  },
  {
    theme: "both",
    text: "The rights of a Muslim upon another Muslim are five: returning the greeting of salam, visiting the sick, following the funeral procession, accepting invitations, and responding to one who sneezes.",
    source: "Sahih al-Bukhari 1240 · Sahih Muslim 2162",
  },
];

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
