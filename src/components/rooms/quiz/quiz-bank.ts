export type GameMode = "kana_dash" | "quote_builder" | "vocab_duel";

export type DashQuestion = {
  id: string;
  badge: string;
  badgeEn: string;
  prompt: string;
  promptEn: string;
  target: string;
  speakText: string;
  options: string[];
  optionsEn?: string[];
  correctIdx: number;
  meaningAr: string;
  meaningEn: string;
};

export type QuoteRound = {
  id: string;
  meaningAr: string;
  meaningEn: string;
  translit: string;
  translitEn?: string;
  tokens: string[];
  speakText: string;
  tipAr: string;
  tipEn: string;
};

export type DuelQuestion = {
  id: string;
  category: string;
  categoryEn: string;
  prompt: string;
  promptEn: string;
  target: string;
  speakText: string;
  options: string[];
  optionsEn?: string[];
  correctIdx: number;
  explanation: string;
  explanationEn: string;
  discovery: string;
  discoveryEn: string;
};

export type DiscoveryItem = {
  native: string;
  nativeEn?: string;
  speakText: string;
  sub: string;
  meaning: string;
  meaningEn?: string;
  correct: boolean;
};

export const PREF_SOUND_KEY = "ogd:pref:sound";
export const GLOBAL_BEST_KEY = "otaka:games:best";
export const DASH_DURATION_SEC = 45;

export const JP_DASH_CARDS: DashQuestion[] = [
  {
    id: "jpd-1",
    badge: "هيراغانا",
    badgeEn: "Hiragana",
    prompt: "اختر النطق الصحيح للحرف الياباني",
    promptEn: "Choose the correct reading for this Japanese character",
    target: "あ",
    speakText: "あ",
    options: ["o", "a", "i", "u"],
    correctIdx: 1,
    meaningAr: "حرف あ يُلفظ (a) وهو أول حروف الهيراغانا",
    meaningEn: "あ is pronounced (a), the very first Hiragana character",
  },
  {
    id: "jpd-2",
    badge: "هيراغانا",
    badgeEn: "Hiragana",
    prompt: "ما نطق هذا الحرف؟",
    promptEn: "How is this character read?",
    target: "き",
    speakText: "き",
    options: ["ka", "ku", "ki", "ko"],
    correctIdx: 2,
    meaningAr: "حرف き يُلفظ (ki)",
    meaningEn: "き is pronounced (ki)",
  },
  {
    id: "jpd-3",
    badge: "هيراغانا",
    badgeEn: "Hiragana",
    prompt: "اختر اللفظ المطابق للحرف",
    promptEn: "Pick the matching reading",
    target: "し",
    speakText: "し",
    options: ["sa", "shi", "su", "so"],
    correctIdx: 1,
    meaningAr: "حرف し يُلفظ (shi) وليس si",
    meaningEn: "し is pronounced (shi), not si",
  },
  {
    id: "jpd-4",
    badge: "هيراغانا",
    badgeEn: "Hiragana",
    prompt: "ما نطق حرف هيراغانا التالي؟",
    promptEn: "What is the reading of this Hiragana character?",
    target: "つ",
    speakText: "つ",
    options: ["ta", "chi", "tsu", "te"],
    correctIdx: 2,
    meaningAr: "حرف つ يُلفظ (tsu)",
    meaningEn: "つ is pronounced (tsu)",
  },
  {
    id: "jpd-5",
    badge: "هيراغانا",
    badgeEn: "Hiragana",
    prompt: "طابق الحرف مع نطقه الصحيح",
    promptEn: "Match the character to its reading",
    target: "な",
    speakText: "な",
    options: ["na", "ni", "nu", "no"],
    correctIdx: 0,
    meaningAr: "حرف な يُلفظ (na)",
    meaningEn: "な is pronounced (na)",
  },
  {
    id: "jpd-6",
    badge: "هيراغانا",
    badgeEn: "Hiragana",
    prompt: "أي لفظ يناسب هذا الحرف؟",
    promptEn: "Which reading matches this character?",
    target: "ふ",
    speakText: "ふ",
    options: ["ha", "hi", "fu", "he"],
    correctIdx: 2,
    meaningAr: "حرف ふ يُلفظ (fu) بنفخة خفيفة",
    meaningEn: "ふ is pronounced (fu) with a soft breath",
  },
  {
    id: "jpd-7",
    badge: "هيراغانا",
    badgeEn: "Hiragana",
    prompt: "اختر النطق الصحيح للحرف",
    promptEn: "Choose the right reading",
    target: "ま",
    speakText: "ま",
    options: ["mi", "mu", "me", "ma"],
    correctIdx: 3,
    meaningAr: "حرف ま يُلفظ (ma)",
    meaningEn: "ま is pronounced (ma)",
  },
  {
    id: "jpd-8",
    badge: "هيراغانا",
    badgeEn: "Hiragana",
    prompt: "ما لفظ الحرف التالي؟",
    promptEn: "How do you read this character?",
    target: "ら",
    speakText: "ら",
    options: ["ra", "ri", "ru", "re"],
    correctIdx: 0,
    meaningAr: "حرف ら يُلفظ (ra)",
    meaningEn: "ら is pronounced (ra)",
  },
  {
    id: "jpd-9",
    badge: "كاتاكانا",
    badgeEn: "Katakana",
    prompt: "طابق حرف الكاتاكانا مع نطقه",
    promptEn: "Match the Katakana character to its sound",
    target: "ア",
    speakText: "あ",
    options: ["e", "a", "o", "i"],
    correctIdx: 1,
    meaningAr: "ア هو حرف (a) في نظام الكاتاكانا للكلمات الأجنبية",
    meaningEn: "ア is (a) in Katakana, used for loanwords",
  },
  {
    id: "jpd-10",
    badge: "كاتاكانا",
    badgeEn: "Katakana",
    prompt: "ما نطق حرف الكاتاكانا هذا؟",
    promptEn: "What is this Katakana character's reading?",
    target: "カ",
    speakText: "か",
    options: ["ka", "sa", "ta", "na"],
    correctIdx: 0,
    meaningAr: "カ يُلفظ (ka) ويقابل か في الهيراغانا",
    meaningEn: "カ is read (ka), matching か in Hiragana",
  },
  {
    id: "jpd-11",
    badge: "كاتاكانا",
    badgeEn: "Katakana",
    prompt: "اختر النطق الصحيح لحرف الكاتاكانا",
    promptEn: "Choose the correct Katakana reading",
    target: "サ",
    speakText: "さ",
    options: ["shi", "su", "sa", "so"],
    correctIdx: 2,
    meaningAr: "サ يُلفظ (sa)",
    meaningEn: "サ is pronounced (sa)",
  },
  {
    id: "jpd-12",
    badge: "كاتاكانا",
    badgeEn: "Katakana",
    prompt: "ما الحرف المقابل في الهيراغانا لـ (ミ)؟",
    promptEn: "Which Hiragana character matches Katakana (ミ)?",
    target: "ミ",
    speakText: "み",
    options: ["ま", "み", "む", "め"],
    correctIdx: 1,
    meaningAr: "ミ في الكاتاكانا يقابل み (mi) في الهيراغانا",
    meaningEn: "Katakana ミ pairs with Hiragana み (mi)",
  },
  {
    id: "jpd-13",
    badge: "تعبير سريع",
    badgeEn: "Quick Phrase",
    prompt: "ما معنى الكلمة اليابانية؟",
    promptEn: "What does this Japanese word mean?",
    target: "ありがとう",
    speakText: "ありがとう",
    options: ["مرحباً", "وداعاً", "شكراً", "عذراً"],
    optionsEn: ["Hello", "Goodbye", "Thank you", "Excuse me"],
    correctIdx: 2,
    meaningAr: "ありがとう (Arigatou) = شكراً",
    meaningEn: "ありがとう (Arigatou) = Thank you",
  },
  {
    id: "jpd-14",
    badge: "تعبير سريع",
    badgeEn: "Quick Phrase",
    prompt: "ما معنى هذه التحية؟",
    promptEn: "What does this greeting mean?",
    target: "おはよう",
    speakText: "おはよう",
    options: ["صباح الخير", "تصبح على خير", "أراك غداً", "أهلاً"],
    optionsEn: ["Good morning", "Good night", "See you tomorrow", "Welcome"],
    correctIdx: 0,
    meaningAr: "おはよう (Ohayou) = صباح الخير",
    meaningEn: "おはよう (Ohayou) = Good morning",
  },
  {
    id: "jpd-15",
    badge: "تعبير سريع",
    badgeEn: "Quick Phrase",
    prompt: "اختر الترجمة الصحيحة",
    promptEn: "Pick the right translation",
    target: "大丈夫",
    speakText: "だいじょうぶ",
    options: ["مستحيل", "أنا بخير / لا بأس", "ممتاز جداً", "أسرع!"],
    optionsEn: ["Impossible", "I'm fine / It's okay", "Awesome", "Hurry up!"],
    correctIdx: 1,
    meaningAr: "大丈夫 (Daijoubu) = أنا بخير / لا بأس",
    meaningEn: "大丈夫 (Daijoubu) = I'm okay / No problem",
  },
  {
    id: "jpd-16",
    badge: "مفردة أنمي",
    badgeEn: "Anime Term",
    prompt: "ما معنى كلمة (仲間) في الأنمي؟",
    promptEn: "What does (仲間) mean in anime?",
    target: "仲間 (Nakama)",
    speakText: "なかま",
    options: ["عدو لدود", "رفاق / أصدقاء مقربون", "معلم قتال", "قوة خفية"],
    optionsEn: ["Sworn enemy", "Close comrades / friends", "Combat mentor", "Hidden power"],
    correctIdx: 1,
    meaningAr: "仲間 (Nakama) تعني الرفاق والأصدقاء المقرّبون",
    meaningEn: "仲間 (Nakama) means close comrades or companions",
  },
];

export const EN_DASH_CARDS: DashQuestion[] = [
  {
    id: "end-1",
    badge: "مفردة أنمي",
    badgeEn: "Anime Term",
    prompt: "ما معنى كلمة 'Protagonist'؟",
    promptEn: "What does 'Protagonist' mean?",
    target: "Protagonist",
    speakText: "Protagonist",
    options: ["البطل الرئيسي", "الخصم الشرير", "المخرج الفني", "الشخصية الثانوية"],
    optionsEn: ["The lead hero", "The main villain", "Art director", "Background character"],
    correctIdx: 0,
    meaningAr: "Protagonist تعني الشخصية الرئيسية أو البطل في القصة",
    meaningEn: "Protagonist means the leading character or hero of a story",
  },
  {
    id: "end-2",
    badge: "سرد القصة",
    badgeEn: "Storytelling",
    prompt: "ما المقصود بـ 'Cliffhanger'؟",
    promptEn: "What is a 'Cliffhanger'?",
    target: "Cliffhanger",
    speakText: "Cliffhanger",
    options: [
      "مشهد كوميدي",
      "نهاية مشوقة تتركك بانتظار الحلقة القادمة",
      "موسيقى البداية",
      "حلقة ملخّص",
    ],
    optionsEn: [
      "A comedy skit",
      "A suspenseful ending that leaves you waiting for the next episode",
      "Opening soundtrack",
      "A recap episode",
    ],
    correctIdx: 1,
    meaningAr: "Cliffhanger: نهاية مشوّقة تجعلك تترقب الحلقة التالية بفارغ الصبر",
    meaningEn: "Cliffhanger: a dramatic ending leaving the outcome unresolved",
  },
  {
    id: "end-3",
    badge: "تحية يومية",
    badgeEn: "Daily Greeting",
    prompt: "اختر المعنى الأدق للعبارة:",
    promptEn: "Choose the closest meaning of this phrase:",
    target: "Long time no see!",
    speakText: "Long time no see",
    options: ["أراك لاحقاً", "لم أرك منذ زمن طويل!", "حظاً موفقاً", "تفضّل بالدخول"],
    optionsEn: [
      "See you later",
      "It has been a long while since we met!",
      "Good luck",
      "Come on in",
    ],
    correctIdx: 1,
    meaningAr: "Long time no see = لم أرك منذ فترة طويلة!",
    meaningEn: "Long time no see = glad to see you after a long time apart",
  },
  {
    id: "end-4",
    badge: "صوتيات",
    badgeEn: "Phonics",
    prompt: "أي كلمة تحتوي حرفاً صامتاً (Silent Letter)؟",
    promptEn: "Which word contains a silent letter?",
    target: "Knight",
    speakText: "Knight",
    options: ["Light (k ليس فيها)", "Knight (حرف k صامت)", "Night (n منطوقة)", "Right (r منطوقة)"],
    optionsEn: [
      "Light (no k present)",
      "Knight (initial k is silent)",
      "Night (n is spoken)",
      "Right (r is spoken)",
    ],
    correctIdx: 1,
    meaningAr: "في كلمة Knight (فارس) يُكتب حرف K ولا يُنطق",
    meaningEn: "In 'Knight', the leading K is written but never pronounced",
  },
  {
    id: "end-5",
    badge: "مفردات",
    badgeEn: "Vocabulary",
    prompt: "اختر المرادف الأقرب لكلمة 'Determination':",
    promptEn: "Pick the closest meaning for 'Determination':",
    target: "Determination",
    speakText: "Determination",
    options: ["تردّد", "عزيمة وإصرار", "نسيان", "كسل"],
    optionsEn: ["Hesitation", "Strong willpower & resolve", "Forgetfulness", "Laziness"],
    correctIdx: 1,
    meaningAr: "Determination = العزيمة والإصرار القوي",
    meaningEn: "Determination = firm resolve to achieve something",
  },
  {
    id: "end-6",
    badge: "تعبير شائع",
    badgeEn: "Common Expression",
    prompt: "ما معنى 'Never give up'؟",
    promptEn: "What does 'Never give up' mean?",
    target: "Never give up",
    speakText: "Never give up",
    options: ["توقّف الآن", "لا تستسلم أبداً", "ابدأ من الصفر", "تجاهل الأمر"],
    optionsEn: ["Stop right now", "Refuse to quit", "Start over", "Ignore it"],
    correctIdx: 1,
    meaningAr: "Never give up = لا تستسلم أبداً",
    meaningEn: "Never give up = keep trying and refuse to surrender",
  },
  {
    id: "end-7",
    badge: "مصطلح أنمي",
    badgeEn: "Anime Term",
    prompt: "ما المقصود بـ 'Plot Twist'؟",
    promptEn: "What is a 'Plot Twist'?",
    target: "Plot Twist",
    speakText: "Plot Twist",
    options: ["تحول مفاجئ في مسار القصة", "مشهد قتالي طويل", "شارة النهاية", "ترجمة حرفية"],
    optionsEn: [
      "A sudden unexpected turn in the story",
      "A long fight scene",
      "Ending credits",
      "Literal translation",
    ],
    correctIdx: 0,
    meaningAr: "Plot Twist = انعطاف أو تحول غير متوقع في الأحداث",
    meaningEn: "Plot Twist = an unexpected shift in the narrative",
  },
  {
    id: "end-8",
    badge: "قواعد سريعة",
    badgeEn: "Quick Spelling",
    prompt: "اختر الكلمة الصحيحة إملائياً:",
    promptEn: "Choose the correctly spelled word:",
    target: "Believe",
    speakText: "Believe",
    options: ["Beleive", "Believe", "Belive", "Bileve"],
    correctIdx: 1,
    meaningAr: "القاعدة الشائعة: i قبل e إلا بعد c — لذا Believe صحيحة",
    meaningEn: "Common rule: 'i' before 'e' except after 'c' — so Believe is right",
  },
  {
    id: "end-9",
    badge: "مفردات",
    badgeEn: "Vocabulary",
    prompt: "ما معنى 'Awakening'؟",
    promptEn: "What does 'Awakening' mean?",
    target: "Awakening",
    speakText: "Awakening",
    options: ["استسلام", "صحوة / إيقاظ قوة جديدة", "رحلة قصيرة", "عاصفة"],
    optionsEn: ["Surrender", "Unlocking or rousing new power", "Short trip", "Storm"],
    correctIdx: 1,
    meaningAr: "Awakening = الصحوة أو إيقاظ القوة الكامنة",
    meaningEn: "Awakening = waking up or unlocking latent power",
  },
  {
    id: "end-10",
    badge: "تعبير سريع",
    badgeEn: "Quick Phrase",
    prompt: "ما معنى 'Count on me'؟",
    promptEn: "What does 'Count on me' mean?",
    target: "Count on me",
    speakText: "Count on me",
    options: ["انتظرني بالخارج", "اعتمد عليّ", "احسب النقاط", "اتصل بي غداً"],
    optionsEn: ["Wait outside", "Rely on me / trust me", "Tally the score", "Call me tomorrow"],
    correctIdx: 1,
    meaningAr: "Count on me = اعتمد عليّ وثق بي",
    meaningEn: "Count on me = you can trust and rely on me",
  },
  {
    id: "end-11",
    badge: "صوتيات",
    badgeEn: "Phonics",
    prompt: "كيف تنطق 'Enough'؟",
    promptEn: "How is 'Enough' pronounced?",
    target: "Enough",
    speakText: "Enough",
    options: ["إينو-غ", "إيناف (/ɪˈnʌf/)", "إينو-هـ", "أوناف"],
    optionsEn: ["ee-no-guh", "ee-nuff (/ɪˈnʌf/)", "ee-no-hah", "oh-nuff"],
    correctIdx: 1,
    meaningAr: "المقطع gh في آخر Enough يُنطق مثل حرف (f)",
    meaningEn: "The trailing 'gh' in Enough sounds like an /f/",
  },
  {
    id: "end-12",
    badge: "تعبير يومي",
    badgeEn: "Daily Phrase",
    prompt: "اختر الترجمة الدقيقة لـ 'By the way':",
    promptEn: "What is 'By the way' used for?",
    target: "By the way",
    speakText: "By the way",
    options: ["على أي حال", "بالمناسبة", "في نهاية المطاف", "بكل تأكيد"],
    optionsEn: [
      "Regardless / in any case",
      "Incidentally (introducing a side note)",
      "In the end",
      "Certainly",
    ],
    correctIdx: 1,
    meaningAr: "By the way = بالمناسبة (تُستخدم لإضافة معلومة جانبية)",
    meaningEn: "By the way = used to bring up a side thought or related topic",
  },
];

export const JP_QUOTES: QuoteRound[] = [
  {
    id: "jpq-1",
    meaningAr: "أحب الأنمي كثيراً",
    meaningEn: "I love anime very much",
    translit: "Anime ga daisuki desu",
    tokens: ["アニメ", "が", "大好き", "です"],
    speakText: "アニメが大好きです",
    tipAr: "نستخدم الأداة が مع الصفة 大好き (دائسوكي = محبوب جداً).",
    tipEn: "Use the particle が before 大好き (daisuki = really love / fond of).",
  },
  {
    id: "jpq-2",
    meaningAr: "اسمي أكيرا",
    meaningEn: "My name is Akira",
    translit: "Watashi no namae wa Akira desu",
    tokens: ["私", "の", "名前", "は", "アキラ", "です"],
    speakText: "私の名前はアキラです",
    tipAr: "الأداة の تربط الملكية (私 の 名前 = اسمي)، و は تحدد الموضوع.",
    tipEn: "の links possession (私の名前 = my name), while は marks the topic.",
  },
  {
    id: "jpq-3",
    meaningAr: "أنا أدرس اللغة اليابانية",
    meaningEn: "I am studying Japanese",
    translit: "Nihongo wo benkyou shite imasu",
    tokens: ["日本語", "を", "勉強", "して", "います"],
    speakText: "日本語を勉強しています",
    tipAr: "الأداة を (تُلفظ o) تأتي بعد المفعول به المباشر للفعل.",
    tipEn: "The particle を (pronounced o) marks the direct object of the verb.",
  },
  {
    id: "jpq-4",
    meaningAr: "أعد ذلك مرة أخرى من فضلك",
    meaningEn: "One more time, please",
    translit: "Mou ichido onegai shimasu",
    tokens: ["もう一度", "お願い", "します"],
    speakText: "もう一度お願いします",
    tipAr: "もう一度 تعني «مرة أخرى»، و お願いします لطلب شيء بلطف.",
    tipEn: "もう一度 means 'one more time', and お願いします makes a polite request.",
  },
  {
    id: "jpq-5",
    meaningAr: "لا تتخلَّ عن حلمك!",
    meaningEn: "Don't give up on your dream!",
    translit: "Yume wo akiramenaide!",
    tokens: ["夢", "を", "諦めない", "で"],
    speakText: "夢を諦めないで",
    tipAr: "الصيغة ～ないで في نهاية الفعل تُستخدم للنهي اللطيف أو التشجيع.",
    tipEn:
      "Adding ～ないで to a negative verb stem expresses gentle encouragement: 'please don't...'",
  },
];

export const EN_QUOTES: QuoteRound[] = [
  {
    id: "enq-1",
    meaningAr: "لن أتخلى عن حلمي أبداً",
    meaningEn: "Classic anime self-determination line",
    translit: "تشجيع ذاتي كلاسيكي في الأنمي",
    translitEn: "Classic anime self-determination line",
    tokens: ["I", "never", "give up", "on", "my", "dream"],
    speakText: "I never give up on my dream",
    tipAr: "الفعل المركب give up on يعني يتخلى عن أو يستسلم تجاه شيء.",
    tipEn: "The phrasal verb 'give up on' means to stop believing in or pursuing something.",
  },
  {
    id: "enq-2",
    meaningAr: "لنشاهد الحلقة الجديدة معاً",
    meaningEn: "Friendly invitation to watch together",
    translit: "دعوة ودّية لصديق",
    translitEn: "Friendly invitation to a friend",
    tokens: ["Let's", "watch", "the", "new", "episode", "together"],
    speakText: "Let's watch the new episode together",
    tipAr: "Let's يأتي بعدها دائماً فعل في المصدر بدون to.",
    tipEn: "'Let's' is always followed by the base verb without 'to'.",
  },
  {
    id: "enq-3",
    meaningAr: "شكراً لك على مساعدتك اليوم",
    meaningEn: "Polite expression of gratitude",
    translit: "تعبير امتنان مهذّب",
    translitEn: "Polite thank-you phrase",
    tokens: ["Thank you", "for", "your", "help", "today"],
    speakText: "Thank you for your help today",
    tipAr: "يأتي حرف الجر for بعد Thank you لتوضيح سبب الشكر.",
    tipEn: "Use the preposition 'for' after 'Thank you' to state the reason.",
  },
  {
    id: "enq-4",
    meaningAr: "كان ذلك التحول في القصة مذهلاً حقاً",
    meaningEn: "Reacting to a shocking story turn",
    translit: "تعليق على حلقة مشوّقة",
    translitEn: "Reaction after an intense episode",
    tokens: ["That", "plot twist", "was", "really", "amazing"],
    speakText: "That plot twist was really amazing",
    tipAr: "Plot twist مصطلح شائع يعني انقلاب الأحداث بشكل مفاجئ.",
    tipEn: "'Plot twist' describes a surprising shift in a story's direction.",
  },
  {
    id: "enq-5",
    meaningAr: "هل يمكنك إعادة ذلك من فضلك؟",
    meaningEn: "Polite request when you missed something",
    translit: "سؤال مهذّب عند عدم السماع",
    translitEn: "Polite request to repeat something",
    tokens: ["Could you", "please", "repeat", "that", "again?"],
    speakText: "Could you please repeat that again?",
    tipAr: "Could you أكثر تهذيباً من Can you عند طلب شيء من الآخرين.",
    tipEn: "'Could you' sounds softer and more polite than 'Can you' for requests.",
  },
];

export const JP_DUELS: DuelQuestion[] = [
  {
    id: "jpv-1",
    category: "قواعد الجسيمات",
    categoryEn: "Particles",
    prompt: "أي أداة توضع لتحديد موضوع الجملة وتُلفظ (wa) بدل (ha)؟",
    promptEn: "Which particle marks the sentence topic and is pronounced (wa) instead of (ha)?",
    target: "私 __ 学生です",
    speakText: "わたしはがくせいです",
    options: ["は (wa)", "の (no)", "を (wo)", "に (ni)"],
    correctIdx: 0,
    explanation: "الجسيم は يُكتب ha لكنه يُنطق wa دائماً عندما يعمل كأداة للموضوع.",
    explanationEn: "は is written as 'ha' but always pronounced 'wa' when marking the topic.",
    discovery: "は (wa) — أداة تحديد الموضوع",
    discoveryEn: "は (wa) — Topic Marker Particle",
  },
  {
    id: "jpv-2",
    category: "محادثة الأنمي",
    categoryEn: "Anime Dialogue",
    prompt: "ماذا تقول لشخص تقابله للمرة الأولى في اليابان؟",
    promptEn: "What do you say when meeting someone for the very first time in Japan?",
    target: "はじめまして",
    speakText: "はじめまして",
    options: [
      "さようなら (وداعاً)",
      "はじめまして (تشرّفت بلقائك)",
      "ごめんなさい (آسف)",
      "いただきます (قبل الأكل)",
    ],
    optionsEn: [
      "さようなら (Goodbye)",
      "はじめまして (Nice to meet you)",
      "ごめんなさい (I'm sorry)",
      "いただきます (Before a meal)",
    ],
    correctIdx: 1,
    explanation: "تُقال はじめまして (Hajimemashite) في بداية التعارف الأول فقط.",
    explanationEn: "はじめまして (Hajimemashite) is used specifically on a first meeting.",
    discovery: "はじめまして — تشرفت بلقائك أول مرة",
    discoveryEn: "はじめまして — Nice to meet you (first time)",
  },
  {
    id: "jpv-3",
    category: "قواعد الملكية",
    categoryEn: "Possession",
    prompt: "كيف تقول «كتابي» باليابانية بربط (أنا 私) مع (كتاب 本)؟",
    promptEn: "How do you link 私 (I) and 本 (book) to say 'my book'?",
    target: "私 __ 本",
    speakText: "わたしのほん",
    options: ["私 が 本", "私 を 本", "私 の 本", "私 で 本"],
    correctIdx: 2,
    explanation: "الجسيم の (no) يربط اسمين للدلالة على الملكية أو الانتماء.",
    explanationEn: "The particle の (no) connects two nouns to show possession.",
    discovery: "の (no) — أداة الملكية والربط",
    discoveryEn: "の (no) — Possessive Particle",
  },
  {
    id: "jpv-4",
    category: "فهم المسموع",
    categoryEn: "Listening Comprehension",
    prompt: "اضغط للاستماع ثم اختر معنى الجملة الصحيحة:",
    promptEn: "Tap to listen, then choose the correct meaning:",
    target: "わかりません",
    speakText: "わかりません",
    options: ["أوافقك تماماً", "لا أفهم", "أين المحطة؟", "الأمر سهل جداً"],
    optionsEn: [
      "I completely agree",
      "I don't understand",
      "Where is the station?",
      "It's super easy",
    ],
    correctIdx: 1,
    explanation: "Wakarimasu تعني «أفهم»، ونفيها المهذب Wakarimasen يعني «لا أفهم».",
    explanationEn:
      "Wakarimasu means 'I understand', and polite negative Wakarimasen means 'I don't understand'.",
    discovery: "わかりません — لا أفهم (صيغة مهذبة)",
    discoveryEn: "わかりません — I don't understand (polite)",
  },
  {
    id: "jpv-5",
    category: "عبارات يومية",
    categoryEn: "Daily Expressions",
    prompt: "ما الجملة التي تقال عند العودة إلى المنزل أو غرفة الدردشة؟",
    promptEn: "Which phrase do you say when arriving back home or into a chatroom?",
    target: "ただいま",
    speakText: "ただいま",
    options: [
      "ただいま (لقد عدت)",
      "おやすみ (تصبح على خير)",
      "しつれいします (عن إذنك)",
      "がんばれ (ابذل جهدك)",
    ],
    optionsEn: [
      "ただいま (I'm home / I'm back)",
      "おやすみ (Good night)",
      "しつれいします (Excuse me)",
      "がんばれ (Do your best)",
    ],
    correctIdx: 0,
    explanation:
      "يقول العائد ただいま (Tadaima) ويرد عليه الباقون بـ おかえり (Okaeri = أهلاً بعودتك).",
    explanationEn:
      "You say ただいま (Tadaima) when returning, and others reply おかえり (Okaeri = welcome back).",
    discovery: "ただいま / おかえり — تحية العودة الشهيرة",
    discoveryEn: "ただいま / おかえり — Famous homecoming pair",
  },
  {
    id: "jpv-6",
    category: "أدب الاستفهام",
    categoryEn: "Polite Questions",
    prompt: "ما الحرف الذي يوضع في نهاية الجملة اليابانية لتحويلها إلى سؤال؟",
    promptEn: "Which particle turns a polite Japanese statement into a question?",
    target: "お元気ですか",
    speakText: "おげんきですか",
    options: ["よ (yo)", "ね (ne)", "か (ka)", "な (na)"],
    correctIdx: 2,
    explanation: "إضافة か (ka) في نهاية الجملة المهذبة يقوم مقام علامة الاستفهام.",
    explanationEn: "Adding か (ka) at the end of a polite sentence acts like a question mark.",
    discovery: "か (ka) — علامة الاستفهام في آخر الجملة",
    discoveryEn: "か (ka) — Sentence-ending Question Particle",
  },
];

export const EN_DUELS: DuelQuestion[] = [
  {
    id: "env-1",
    category: "الأزمنة",
    categoryEn: "Tenses",
    prompt: "اختر التصريف الصحيح للمضارع البسيط مع الضمير المفرد (She):",
    promptEn: "Pick the right Present Simple verb form with singular 'She':",
    target: "She ... anime every night.",
    speakText: "She watches anime every night",
    options: ["watch", "watches", "watching", "watched"],
    correctIdx: 1,
    explanation: "نضيف -es للأفعال المنتهية بـ ch/sh/s/x مع الفاعل المفرد الغائب (He/She/It).",
    explanationEn:
      "Add -es to verbs ending in ch/sh/s/x with third-person singular subjects (He/She/It).",
    discovery: "Watches — إضافة es مع المفرد الغائب",
    discoveryEn: "Watches — adding -es for third-person singular",
  },
  {
    id: "env-2",
    category: "الأفعال المساعدة",
    categoryEn: "Auxiliary Verbs",
    prompt: "أكمل جملة المضارع المستمر بشكل صحيح:",
    promptEn: "Complete this Present Continuous sentence accurately:",
    target: "I ... watching the new episode right now.",
    speakText: "I am watching the new episode right now",
    options: ["is", "are", "am", "were"],
    correctIdx: 2,
    explanation: "الضمير I يرتبط دائماً بـ am في المضارع المستمر للدلالة على حدث جارٍ الآن.",
    explanationEn:
      "The subject 'I' always pairs with 'am' in Present Continuous for actions happening now.",
    discovery: "I am + V-ing — المضارع المستمر",
    discoveryEn: "I am + V-ing — Present Continuous",
  },
  {
    id: "env-3",
    category: "مصطلحات الأنمي",
    categoryEn: "Anime Terms",
    prompt: "ما معنى عبارة 'Filler episode' بين محبي الأنمي؟",
    promptEn: "What does 'Filler episode' mean among anime fans?",
    target: "Filler episode",
    speakText: "Filler episode",
    options: [
      "حلقة حاسمة في القصة",
      "حلقة جانبية غير مقتبسة من المانغا",
      "الحلقة الأخيرة",
      "عرض تشويقي قصير",
    ],
    optionsEn: [
      "A pivotal main-plot episode",
      "A side episode not adapted from the manga",
      "The season finale",
      "A short teaser trailer",
    ],
    correctIdx: 1,
    explanation: "حلقات Filler تُضاف لإعطاء المانغا وقتاً للتقدم دون تغيير مسار القصة الرئيسي.",
    explanationEn:
      "Filler episodes give the manga time to stay ahead without altering the main canon.",
    discovery: "Filler — الحلقات الجانبية خارج مسار المانغا",
    discoveryEn: "Filler — Non-canon side episodes",
  },
  {
    id: "env-4",
    category: "حروف الجر",
    categoryEn: "Prepositions",
    prompt: "اختر حرف الجر المناسب مع كلمة 'excited':",
    promptEn: "Choose the natural preposition after 'excited':",
    target: "I am so excited ... the finale!",
    speakText: "I am so excited about the finale",
    options: ["excited on", "excited about", "excited at", "excited of"],
    correctIdx: 1,
    explanation: "نستخدم excited about للتعبير عن الحماس تجاه حدث أو شيء قادم.",
    explanationEn: "Use 'excited about' when expressing enthusiasm for an upcoming event.",
    discovery: "Excited about — متحمس لـ...",
    discoveryEn: "Excited about — looking forward to something",
  },
  {
    id: "env-5",
    category: "المقارنة",
    categoryEn: "Comparatives",
    prompt: "أي جملة مقارنة مكتوبة بشكل سليم نحوياً؟",
    promptEn: "Pick the grammatically correct comparative form:",
    target: "Season 2 is ... than Season 1.",
    speakText: "Season two is better than season one",
    options: ["more good", "gooder", "better", "best"],
    correctIdx: 2,
    explanation: "الصفة good غير منتظمة؛ صيغة المقارنة منها better وصيغة التفضيل best.",
    explanationEn: "'Good' is irregular: its comparative is 'better' and superlative is 'best'.",
    discovery: "Good → Better → Best",
    discoveryEn: "Good → Better → Best",
  },
  {
    id: "env-6",
    category: "التعابير الاصطلاحية",
    categoryEn: "Idioms",
    prompt: "ماذا تعني عبارة 'Piece of cake' في المحادثة اليومية؟",
    promptEn: "What does 'Piece of cake' mean in everyday speech?",
    target: "This quiz is a piece of cake!",
    speakText: "This quiz is a piece of cake",
    options: ["أمر في غاية السهولة", "شيء لذيذ جداً", "مشكلة معقدة", "وقت الاستراحة"],
    optionsEn: ["Extremely easy to do", "Something very delicious", "A hard puzzle", "Break time"],
    correctIdx: 0,
    explanation: "تعبير مجازي شائع يعني أن المهمة سهلة للغاية ولا تحتاج مجهوداً شاقاً.",
    explanationEn: "An everyday idiom meaning a task is effortless and very easy.",
    discovery: "Piece of cake — سهل للغاية",
    discoveryEn: "Piece of cake — super easy",
  },
];

export function shuffleList<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function scrambleTokens(tokens: string[]): number[] {
  const idxs = tokens.map((_, i) => i);
  if (idxs.length <= 1) return idxs;
  let shuffled = shuffleList(idxs);
  if (shuffled.every((v, i) => v === idxs[i])) {
    shuffled = [...shuffled.slice(1), shuffled[0]];
  }
  return shuffled;
}

export function readBestScore(roomId: "jp" | "en", mode: GameMode): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(`ogd:lang:game:best:${roomId}:${mode}`);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function writeBestScore(roomId: "jp" | "en", mode: GameMode, score: number): boolean {
  if (typeof window === "undefined") return false;
  let isNew = false;
  try {
    const prev = readBestScore(roomId, mode);
    if (score > prev) {
      window.localStorage.setItem(`ogd:lang:game:best:${roomId}:${mode}`, String(score));
      isNew = true;
    }
    const globalRaw = window.localStorage.getItem(GLOBAL_BEST_KEY);
    const globalPrev = globalRaw ? Number.parseInt(globalRaw, 10) : 0;
    if (score > (Number.isFinite(globalPrev) ? globalPrev : 0)) {
      window.localStorage.setItem(GLOBAL_BEST_KEY, String(score));
    }
  } catch {
    /* ignore storage write errors */
  }
  return isNew;
}
