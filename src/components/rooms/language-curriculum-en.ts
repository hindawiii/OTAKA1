import type { LearnRoomId } from "@/lib/language-progress";
import type { RoomCurriculum } from "./language-curriculum";

const EN_STANDARD_LABELS: Record<LearnRoomId, string> = {
  jp: "JLPT N5 Foundation Curriculum",
  en: "CEFR A1-A2 Foundation Curriculum",
  ar: "Classical Arabic Foundation (Fus'ha)",
};

const EN_BADGES: Record<string, string> = {
  شاذة: "irregular",
  أداة: "particle",
  ساكن: "nasal",
  مركّب: "combo",
};

const EN_CHAR_ROMAJI: Record<string, string> = {
  "ar:l:0": "Alif",
  "ar:l:1": "Ba",
  "ar:l:2": "Ta",
  "ar:l:3": "Tha",
  "ar:l:4": "Jeem",
  "ar:l:5": "Ha",
  "ar:l:6": "Kha",
  "ar:l:7": "Dal",
  "ar:l:8": "Dhal",
  "ar:l:9": "Ra",
  "ar:l:10": "Zay",
  "ar:l:11": "Seen",
  "ar:l:12": "Sheen",
  "ar:l:13": "Sad",
  "ar:l:14": "Dad",
  "ar:l:15": "Taa",
  "ar:l:16": "Dhaa",
  "ar:l:17": "Ayn",
  "ar:l:18": "Ghayn",
  "ar:l:19": "Fa",
  "ar:l:20": "Qaf",
  "ar:l:21": "Kaf",
  "ar:l:22": "Lam",
  "ar:l:23": "Meem",
  "ar:l:24": "Noon",
  "ar:l:25": "Ha'",
  "ar:l:26": "Waw",
  "ar:l:27": "Ya",
  "ar:t:0": "Fatha (short 'a')",
  "ar:t:1": "Damma (short 'u')",
  "ar:t:2": "Kasra (short 'i')",
  "ar:t:3": "Sukun (silent consonant)",
  "ar:t:4": "Tanween Fath (-an)",
  "ar:t:5": "Tanween Damm (-un)",
  "ar:t:6": "Tanween Kasr (-in)",
  "ar:t:7": "Shadda (gemination)",
  "ar:t:8": "Madd Alif (long 'aa')",
  "ar:t:9": "Madd Waw (long 'uu')",
  "ar:t:10": "Madd Ya (long 'ii')",
  "ar:t:11": "Alif Madda ('aa')",
  "ar:n:0": "Wahid (1)",
  "ar:n:1": "Ithnan (2)",
  "ar:n:2": "Thalatha (3)",
  "ar:n:3": "Arba'a (4)",
  "ar:n:4": "Khamsa (5)",
  "ar:n:5": "Sitta (6)",
  "ar:n:6": "Sab'a (7)",
  "ar:n:7": "Thamaniya (8)",
  "ar:n:8": "Tis'a (9)",
  "ar:n:9": "Ashara (10)",
  "ar:n:10": "Mi'a (100)",
  "ar:n:11": "Alf (1000)",
};

const EN_CHAR_SUB: Record<string, string> = {
  "en:a:0": "Apple · /ˈæp.əl/",
  "en:a:1": "Book · /bʊk/",
  "en:a:2": "Cat · /kæt/",
  "en:a:3": "Door · /dɔːr/",
  "en:a:4": "Eye · /aɪ/",
  "en:a:5": "Fire · /faɪər/",
  "en:a:6": "Game · /ɡeɪm/",
  "en:a:7": "Hero · /ˈhɪə.roʊ/",
  "en:a:8": "Idea · /aɪˈdɪə/",
  "en:a:9": "Jump · /dʒʌmp/",
  "en:a:10": "Key · /kiː/",
  "en:a:11": "Light · /laɪt/",
  "en:a:12": "Moon · /muːn/",
  "en:a:13": "Name · /neɪm/",
  "en:a:14": "Open · /ˈoʊ.pən/",
  "en:a:15": "Pen · /pen/",
  "en:a:16": "Queen · /kwiːn/",
  "en:a:17": "Rain · /reɪn/",
  "en:a:18": "Star · /stɑːr/",
  "en:a:19": "Time · /taɪm/",
  "en:a:20": "Use · /juːz/",
  "en:a:21": "Voice · /vɔɪs/",
  "en:a:22": "World · /wɜːrld/",
  "en:a:23": "Box · /bɑːks/",
  "en:a:24": "Year · /jɪr/",
  "en:a:25": "Zero · /ˈzɪə.roʊ/",
  "en:p:0": "Shadow · /ˈʃæd.oʊ/",
  "en:p:1": "Chapter · /ˈtʃæp.tər/",
  "en:p:2": "Think · voiceless th",
  "en:p:3": "This · voiced th",
  "en:p:4": "Phone · /foʊn/",
  "en:p:5": "Where · /wer/",
  "en:p:6": "Sleep · long ee",
  "en:p:7": "Moon · long oo",
  "en:p:8": "Rain · long a",
  "en:p:9": "Action · -tion suffix",
  "en:p:10": "Reading · -ing form",
  "en:p:11": "Knight · silent k",
  "en:n:0": "Cardinal 1",
  "en:n:1": "Cardinal 2",
  "en:n:2": "Cardinal 3",
  "en:n:3": "Cardinal 4",
  "en:n:4": "Cardinal 5",
  "en:n:5": "Cardinal 10",
  "en:n:6": "Cardinal 20",
  "en:n:7": "Cardinal 50",
  "en:n:8": "Cardinal 100",
  "en:n:9": "Ordinal 1st",
  "en:n:10": "Ordinal 2nd",
  "en:n:11": "Ordinal 3rd",
  "ar:t:0": "Ex: Bayt (house)",
  "ar:t:1": "Ex: Bustan (garden)",
  "ar:t:2": "Ex: Bint (girl)",
  "ar:t:3": "Ex: Maktab (desk)",
  "ar:t:4": "Ex: Kitaban (a book)",
  "ar:t:5": "Ex: Kitabun (book, nom.)",
  "ar:t:6": "Ex: Kitabin (book, gen.)",
  "ar:t:7": "Ex: Rabbi (my Lord)",
  "ar:t:8": "Ex: Bab (door)",
  "ar:t:9": "Ex: Noor (light)",
  "ar:t:10": "Ex: Kabeer (large)",
  "ar:t:11": "Ex: Aamaal (hopes)",
};

const EN_SCRIPT_GROUPS: Record<string, { label: string; subtitle: string }> = {
  "jp:hiragana": {
    label: "Hiragana (46)",
    subtitle: "Core phonetic syllabary for native words and grammar — tap to listen & practice",
  },
  "jp:katakana": {
    label: "Katakana (46)",
    subtitle: "Syllabary for foreign loanwords, names, and anime sound effects",
  },
  "jp:dakuten": {
    label: "Dakuten & Combo",
    subtitle: "Voiced diacritics (゛/ ゜) and palatalized combinations like kya and sha",
  },
  "jp:numbers": {
    label: "Numbers (1–1000)",
    subtitle: "Essential Kanji and Hiragana numbers with standard pronunciation",
  },
  "en:alphabet": {
    label: "Alphabet (26)",
    subtitle: "All 26 English letters with IPA symbol and example word — tap to hear",
  },
  "en:phonics": {
    label: "Digraphs & Phonics",
    subtitle: "Common letter combinations where pronunciation shifts when paired",
  },
  "en:numbers": {
    label: "Numbers & Ordinals",
    subtitle: "Cardinal and ordinal numbers used in dates, time, and rankings",
  },
  "ar:letters": {
    label: "Letters & Forms (28)",
    subtitle: "Complete Arabic alphabet with initial, medial, and final shapes",
  },
  "ar:tashkeel": {
    label: "Harakat & Shadda",
    subtitle: "Short vowels, nunation (Tanween), Sukun, and long vowels with audio examples",
  },
  "ar:numbers": {
    label: "Arabic Numerals",
    subtitle: "Foundational Arabic numbers with clear Fus'ha pronunciation",
  },
};

const EN_SENTENCE_GROUPS: Record<string, { label: string; subtitle: string }> = {
  "jp:greetings": {
    label: "Greetings & Polite Phrases",
    subtitle: "Everyday welcomes and expressions of gratitude in Japanese",
  },
  "jp:daily": {
    label: "Daily Life & Anime",
    subtitle: "Natural phrases heard constantly in daily conversation and anime",
  },
  "jp:questions": {
    label: "Questions & Requests",
    subtitle: "Essential JLPT N5 questions for understanding speech and asking for help",
  },
  "en:greetings": {
    label: "Greetings & Introductions",
    subtitle: "Natural everyday ice-breakers and polite greetings",
  },
  "en:daily": {
    label: "Daily Conversation",
    subtitle: "Phrases for clarity, polite requests, and daily communication",
  },
  "en:anime": {
    label: "Travel & Anime Talk",
    subtitle: "Useful phrases for discussing anime and traveling with friends",
  },
  "ar:greetings": {
    label: "Greetings & Courtesy",
    subtitle: "Warm Classical Arabic welcomes and polite social expressions",
  },
  "ar:daily": {
    label: "Daily Expressions",
    subtitle: "Practical Classical Arabic sentence patterns for everyday topics",
  },
  "ar:wisdom": {
    label: "Proverbs & Rhetoric",
    subtitle: "Classic Arabic proverbs that sharpen eloquence and vocabulary",
  },
};

const EN_SENTENCE_MEANINGS: Record<string, string> = {
  "jp:s:1": "Good morning (polite)",
  "jp:s:2": "Hello / Good afternoon",
  "jp:s:3": "Good evening",
  "jp:s:4": "Nice to meet you (first meeting)",
  "jp:s:5": "Thank you very much",
  "jp:s:6": "Excuse me / I'm sorry",
  "jp:s:7": "I am a student",
  "jp:s:8": "I really love anime",
  "jp:s:9": "I'm home",
  "jp:s:10": "Thank you for the meal (before eating)",
  "jp:s:11": "Do your best / Good luck",
  "jp:s:12": "See you tomorrow",
  "jp:s:13": "How are you?",
  "jp:s:14": "What is this?",
  "jp:s:15": "Where is the train station?",
  "jp:s:16": "I don't understand",
  "jp:s:17": "One more time, please",
  "en:s:1": "A warm greeting when meeting someone for the first time.",
  "en:s:2": "Friendly check-in asking how someone's day is going.",
  "en:s:3": "Direct question asking a person's name.",
  "en:s:4": "Question asking someone's hometown or country.",
  "en:s:5": "Polite parting wish for a great day.",
  "en:s:6": "Polite way to ask someone to say something again.",
  "en:s:7": "Useful when encountering unfamiliar vocabulary.",
  "en:s:8": "Asking about a schedule or event start time.",
  "en:s:9": "Sharing your daily language study routine.",
  "en:s:10": "Casual farewell when meeting again the next morning.",
  "en:s:11": "Great conversation starter among anime fans.",
  "en:s:12": "Reacting to a surprising story turn or cliffhanger.",
  "en:s:13": "Expressing viewing preference between subtitles and dubbing.",
  "en:s:14": "Inviting a friend to read the latest manga release.",
  "en:s:15": "Polite travel question asking directions to a station.",
  "ar:s:1": "Peace be upon you and God's mercy and blessings.",
  "ar:s:2": "Welcome warmly to the world of Arabic.",
  "ar:s:3": "Pleased to meet you and get to know you.",
  "ar:s:4": "Thank you very much for your kind cooperation.",
  "ar:s:5": "See you again soon (polite farewell).",
  "ar:s:6": "How did you spend your day today?",
  "ar:s:7": "I enjoy reading books and translated manga.",
  "ar:s:8": "Could you explain this grammar rule, please?",
  "ar:s:9": "I make sure to learn new vocabulary every morning.",
  "ar:s:10": "Knowledge is light and ignorance is darkness.",
  "ar:s:11": "Whoever strives achieves, and whoever sows reaps.",
  "ar:s:12": "The best speech is concise yet meaningful.",
  "ar:s:13": "The Arabic language is a vast ocean full of pearls.",
};

const EN_DIALOGUES: Record<LearnRoomId, Array<{ who: string; meaning: string }>> = {
  jp: [
    { who: "A", meaning: "What is your name?" },
    { who: "B", meaning: "I am Akira." },
    { who: "A", meaning: "Nice to meet you." },
    { who: "B", meaning: "Likewise / Pleased to meet you too." },
  ],
  en: [
    { who: "A", meaning: "Asking if a friend watched the latest anime episode." },
    { who: "B", meaning: "Praising the animation quality." },
    { who: "A", meaning: "Expressing excitement for next week's release." },
    { who: "B", meaning: "Agreeing and suggesting sharing fan theories." },
  ],
  ar: [
    { who: "A", meaning: "What do you enjoy most about comic stories?" },
    { who: "B", meaning: "Tightly woven plots and character development." },
    { who: "A", meaning: "Do you prefer reading in Classical Arabic or Japanese?" },
    { who: "B", meaning: "I enjoy eloquent Arabic and practice Japanese as well." },
  ],
};

const EN_GRAMMAR_GROUPS: Record<string, { label: string; subtitle: string }> = {
  "jp:particles": {
    label: "Particles (は/が/を/に/で)",
    subtitle: "The grammatical backbone for building accurate Japanese sentences",
  },
  "jp:pronouns": {
    label: "Pronouns & Demonstratives",
    subtitle: "Personal pronouns and pointing words for objects and places",
  },
  "jp:verbs": {
    label: "Verbs & Polite Tenses",
    subtitle: "Polite present, negative, and past verb conjugations",
  },
  "en:pronouns": {
    label: "Pronouns & Prepositions",
    subtitle: "Core pronouns and the most common time and place prepositions",
  },
  "en:tenses": {
    label: "Core Verb Tenses",
    subtitle: "Present simple, present continuous, past simple, and future",
  },
  "en:articles": {
    label: "Articles & Comparatives",
    subtitle: "Definite/indefinite articles and comparative/superlative forms",
  },
  "ar:pronouns": {
    label: "Pronouns & Prepositions",
    subtitle: "Detached subject pronouns and core genitive prepositions",
  },
  "ar:nominal": {
    label: "Nominal Sentence & Modifiers",
    subtitle: "Subject & predicate structure and how Kana/Inna affect case endings",
  },
  "ar:verbal": {
    label: "Verbal Sentence & Tenses",
    subtitle: "Past, present, imperative verbs and subject/object roles",
  },
};

const EN_GRAMMAR_ITEMS: Record<string, { title: string; explain: string; meaning: string }> = {
  "jp:g:1": {
    title: "は (wa) — Topic Particle",
    explain: "Marks the topic of the sentence. Written as は (ha) but always pronounced 'wa'.",
    meaning: "I am a student",
  },
  "jp:g:2": {
    title: "が (ga) — Subject & Focus Particle",
    explain:
      "Highlights the grammatical subject or thing liked/existing with predicates like すき and ある.",
    meaning: "I like the Japanese language",
  },
  "jp:g:3": {
    title: "を (o) — Direct Object Particle",
    explain: "Links a transitive action verb to the direct object receiving that action.",
    meaning: "I read manga",
  },
  "jp:g:4": {
    title: "に (ni) — Destination & Specific Time",
    explain: "Marks arrival direction, exact point in time (hour/day), or location of existence.",
    meaning: "I wake up at 7 o'clock",
  },
  "jp:g:5": {
    title: "で (de) — Action Location & Means",
    explain: "Marks the place where an action takes place or the tool/transport used.",
    meaning: "I study at the library",
  },
  "jp:g:6": {
    title: "の (no) & か (ka) — Possession & Questions",
    explain: "の connects two nouns to show possession; か turns a statement into a question.",
    meaning: "Is this my book?",
  },
  "jp:g:7": {
    title: "Essential Personal Pronouns",
    explain: "私 (watashi = I), あなた (anata = you), 彼 (kare = he), 彼女 (kanojo = she).",
    meaning: "He is my friend",
  },
  "jp:g:8": {
    title: "Demonstratives: これ / それ / あれ",
    explain: "これ (this, near speaker), それ (that, near listener), あれ (that over there).",
    meaning: "That is a new manga",
  },
  "jp:g:9": {
    title: "Place Words: ここ / そこ / あそこ",
    explain: "Point to locations: here (koko), there (soko), and over there (asoko).",
    meaning: "It is quiet here",
  },
  "jp:g:10": {
    title: "Polite Non-Past (～ます)",
    explain: "The -masu form expresses habitual actions or future events politely.",
    meaning: "I speak Japanese every day",
  },
  "jp:g:11": {
    title: "Polite Negative (～ません)",
    explain: "Replace ます with ません to form the polite negative tense.",
    meaning: "I will not go today",
  },
  "jp:g:12": {
    title: "Polite Past (～ました)",
    explain: "Replace ます with ました to talk politely about a completed past action.",
    meaning: "I watched anime yesterday",
  },
  "en:g:1": {
    title: "Subject & Object Pronouns",
    explain: "Subject: I, You, He, She, It, We, They. Object: me, you, him, her, it, us, them.",
    meaning: "Subject 'She' acts on object pronoun 'him'.",
  },
  "en:g:2": {
    title: "Possessive Adjectives",
    explain: "Placed before a noun to indicate ownership: my, your, his, her, its, our, their.",
    meaning: "'my' indicates ownership of the manga volume.",
  },
  "en:g:3": {
    title: "Prepositions: in / on / at",
    explain: "in for months/enclosed spaces, on for days/surfaces, at for exact hours/points.",
    meaning: "at (time), on (day), in (enclosed space).",
  },
  "en:g:4": {
    title: "Present Simple",
    explain: "Used for habits and general facts. Add -s or -es with He / She / It.",
    meaning: "Habitual evening activity with third-person -es.",
  },
  "en:g:5": {
    title: "Present Continuous",
    explain: "am / is / are + verb-ing describes an action happening right now.",
    meaning: "Ongoing study action in progress now.",
  },
  "en:g:6": {
    title: "Past Simple & Future",
    explain: "Past uses -ed (or irregular went/saw); future uses will + base verb.",
    meaning: "Completed past action contrasted with future plan.",
  },
  "en:g:7": {
    title: "Articles: a / an / the",
    explain:
      "a before consonant sounds, an before vowel sounds (a, e, i, o, u), the for specific nouns.",
    meaning: "'an' before vowel sound; 'the' refers back specifically.",
  },
  "en:g:8": {
    title: "Comparatives & Superlatives",
    explain:
      "Short adjectives take -er / -est; longer ones use more / most (irregular: better / best).",
    meaning: "'better' compares two story arcs directly.",
  },
  "ar:g:1": {
    title: "Detached Personal Pronouns",
    explain: "1st: أنا، نحن. 2nd: أنتَ، أنتِ، أنتما، أنتم، أنتنّ. 3rd: هو، هي، هما، هم، هنّ.",
    meaning: "We passionately learn the Arabic language. ('نحنُ' is plural 1st-person subject).",
  },
  "ar:g:2": {
    title: "Prepositions & Genitive Case",
    explain:
      "Prepositions (مِن، إلى، عن، على، في، بـ، كـ، لـ) place the following noun in genitive (Kasra).",
    meaning: "The student traveled to the city in the morning.",
  },
  "ar:g:3": {
    title: "Subject & Predicate (Mubtada & Khabar)",
    explain: "A nominal sentence begins with a nominative subject (Mubtada) completed by Khabar.",
    meaning: "The student is diligent in his studies.",
  },
  "ar:g:4": {
    title: "Kana and Its Sisters",
    explain:
      "Auxiliary verbs that keep the subject nominative (ism Kana) and shift the predicate to accusative.",
    meaning: "The weather was pleasant all day.",
  },
  "ar:g:5": {
    title: "Inna and Its Sisters",
    explain:
      "Emphatic particles that put the subject in accusative (ism Inna) and keep the predicate nominative.",
    meaning: "Indeed, patience is the key to relief.",
  },
  "ar:g:6": {
    title: "Past, Present & Imperative Verbs",
    explain:
      "Past marks completed action, Present marks ongoing action, and Imperative expresses a command.",
    meaning: "Ahmad read the story, then writes a summary.",
  },
  "ar:g:7": {
    title: "Subject (Fa'il) & Object (Maf'ul bihi)",
    explain:
      "The doer of the action is nominative (Damma); the direct object receiving it is accusative (Fatha).",
    meaning: "The artist painted a marvelous artwork.",
  },
};

export function applyEnglishCurriculum(roomId: LearnRoomId, base: RoomCurriculum): RoomCurriculum {
  return {
    lang: base.lang,
    standardLabel: EN_STANDARD_LABELS[roomId],
    scriptGroups: base.scriptGroups.map((group) => {
      const meta = EN_SCRIPT_GROUPS[`${roomId}:${group.id}`];
      return {
        id: group.id,
        label: meta?.label ?? group.label,
        subtitle: meta?.subtitle ?? group.subtitle,
        items: group.items.map((item) => ({
          ...item,
          romaji: EN_CHAR_ROMAJI[item.id] ?? item.romaji,
          sub: EN_CHAR_SUB[item.id] ?? item.sub,
          badge: item.badge ? (EN_BADGES[item.badge] ?? item.badge) : undefined,
        })),
      };
    }),
    sentenceGroups: base.sentenceGroups.map((group) => {
      const meta = EN_SENTENCE_GROUPS[`${roomId}:${group.id}`];
      return {
        id: group.id,
        label: meta?.label ?? group.label,
        subtitle: meta?.subtitle ?? group.subtitle,
        items: group.items.map((item) => ({
          ...item,
          meaning: EN_SENTENCE_MEANINGS[item.id] ?? item.meaning,
        })),
      };
    }),
    dialogues: base.dialogues.map((line, idx) => {
      const enLine = EN_DIALOGUES[roomId]?.[idx];
      return {
        who: enLine?.who ?? line.who,
        native: line.native,
        meaning: enLine?.meaning ?? line.meaning,
      };
    }),
    grammarGroups: base.grammarGroups.map((group) => {
      const meta = EN_GRAMMAR_GROUPS[`${roomId}:${group.id}`];
      return {
        id: group.id,
        label: meta?.label ?? group.label,
        subtitle: meta?.subtitle ?? group.subtitle,
        items: group.items.map((item) => {
          const enItem = EN_GRAMMAR_ITEMS[item.id];
          return {
            ...item,
            title: enItem?.title ?? item.title,
            explain: enItem?.explain ?? item.explain,
            meaning: enItem?.meaning ?? item.meaning,
          };
        }),
      };
    }),
  };
}
