export type GrammarDrillMode = "particles" | "conjugation";

export type WordGrammarClass = "ichidan" | "godan" | "irregular" | "i_adj" | "na_adj";

export interface GrammarDrillOption {
  id: string;
  jp: string;
  romaji?: string;
}

export interface ParticleDrillItem {
  id: string;
  mode: "particles";
  linkedItemId: string;
  sentenceBefore: string;
  sentenceAfter: string;
  answerParticle: string;
  fullJp: string;
  romaji: string;
  ar: string;
  en: string;
  distractors: readonly [string, string, string];
  explainAr: string;
  explainEn: string;
}

export interface ConjugationDrillItem {
  id: string;
  mode: "conjugation";
  linkedItemId: string;
  wordClass: WordGrammarClass;
  baseJp: string;
  baseRomaji: string;
  meaningAr: string;
  meaningEn: string;
  targetFormAr: string;
  targetFormEn: string;
  answerJp: string;
  answerRomaji: string;
  distractors: readonly GrammarDrillOption[];
  explainAr: string;
  explainEn: string;
}

export type GrammarDrillItem = ParticleDrillItem | ConjugationDrillItem;

export interface GrammarDrillQuestion {
  item: GrammarDrillItem;
  options: GrammarDrillOption[];
  correctOptionId: string;
}

export const JP_PARTICLE_DRILLS: readonly ParticleDrillItem[] = [
  {
    id: "jp:gd:pt:1",
    mode: "particles",
    linkedItemId: "jp:u:vb:1",
    sentenceBefore: "わたし",
    sentenceAfter: "アニメがすきです。",
    answerParticle: "は",
    fullJp: "わたしはアニメがすきです。",
    romaji: "watashi wa anime ga suki desu",
    ar: "أنا أحب الأنمي.",
    en: "I like anime.",
    distractors: ["を", "に", "で"],
    explainAr: "الجسيم は (يُنطق wa) يحدّد موضوع الجملة الرئيسي (أنا).",
    explainEn: "は (pronounced wa) marks the main topic of the sentence.",
  },
  {
    id: "jp:gd:pt:2",
    mode: "particles",
    linkedItemId: "jp:u:vb:3",
    sentenceBefore: "まいにちにほんご",
    sentenceAfter: "べんきょうします。",
    answerParticle: "を",
    fullJp: "まいにちにほんごをべんきょうします。",
    romaji: "mainichi nihongo o benkyō shimasu",
    ar: "أدرس اللغة اليابانية كل يوم.",
    en: "I study Japanese every day.",
    distractors: ["は", "に", "で"],
    explainAr: "الجسيم を (o) يأتي بعد المفعول به المباشر لفعل الدراسة.",
    explainEn: "を (o) marks the direct object receiving the verb's action.",
  },
  {
    id: "jp:gd:pt:3",
    mode: "particles",
    linkedItemId: "jp:u:vb:1",
    sentenceBefore: "あしたともだちとえき",
    sentenceAfter: "いきます。",
    answerParticle: "に",
    fullJp: "あしたともだちとえきにいきます。",
    romaji: "ashita tomodachi to eki ni ikimasu",
    ar: "سأذهب إلى المحطة غداً مع صديقي.",
    en: "I will go to the station with my friend tomorrow.",
    distractors: ["を", "が", "の"],
    explainAr: "الجسيم に يحدّد الوجهة التي نتجه إليها مع أفعال الحركة مثل 行く.",
    explainEn: "に marks the destination of movement verbs like iku (to go).",
  },
  {
    id: "jp:gd:pt:4",
    mode: "particles",
    linkedItemId: "jp:u:pl:5",
    sentenceBefore: "としょかん",
    sentenceAfter: "ほんをよみます。",
    answerParticle: "で",
    fullJp: "としょかんでほんをよみます。",
    romaji: "toshokan de hon o yomimasu",
    ar: "أقرأ الكتاب في المكتبة.",
    en: "I read a book at the library.",
    distractors: ["に", "を", "は"],
    explainAr: "الجسيم で يحدّد المكان الذي يقع فيه الحدث أو الفعل النشط (القراءة).",
    explainEn: "で marks the location where an active action takes place.",
  },
  {
    id: "jp:gd:pt:5",
    mode: "particles",
    linkedItemId: "jp:u:adj:10",
    sentenceBefore: "わたしはりょこう",
    sentenceAfter: "すきです。",
    answerParticle: "が",
    fullJp: "わたしはりょこうがすきです。",
    romaji: "watashi wa ryokō ga suki desu",
    ar: "أنا أحب السفر.",
    en: "I like traveling.",
    distractors: ["を", "で", "へ"],
    explainAr: "الصفة 好き (مفضّل/محبوب) تأخذ الجسيم が للشيء المحبوب، وليس を.",
    explainEn: "好き (like/favorite) pairs with が for the liked thing, never を.",
  },
  {
    id: "jp:gd:pt:6",
    mode: "particles",
    linkedItemId: "jp:u:vb:10",
    sentenceBefore: "つくえのうえ",
    sentenceAfter: "ペンがあります。",
    answerParticle: "に",
    fullJp: "つくえのうえにペンがあります。",
    romaji: "tsukue no ue ni pen ga arimasu",
    ar: "يوجد قلم فوق المكتب.",
    en: "There is a pen on the desk.",
    distractors: ["で", "を", "へ"],
    explainAr: "مع أفعال الوجود (あります / います) نستخدم に للمكان، وليس で.",
    explainEn: "Existence verbs (arimasu / imasu) take に for static location.",
  },
  {
    id: "jp:gd:pt:7",
    mode: "particles",
    linkedItemId: "jp:u:pl:1",
    sentenceBefore: "バス",
    sentenceAfter: "がっこうへいきます。",
    answerParticle: "で",
    fullJp: "バスでがっこうへいきます。",
    romaji: "basu de gakkō e ikimasu",
    ar: "أذهب إلى المدرسة بالحافلة.",
    en: "I go to school by bus.",
    distractors: ["に", "を", "が"],
    explainAr: "الجسيم で يُستخدم أيضاً للإشارة إلى وسيلة النقل أو الأداة المستخدمة.",
    explainEn: "で also indicates the means of transportation or tool used.",
  },
  {
    id: "jp:gd:pt:8",
    mode: "particles",
    linkedItemId: "jp:u:fm:7",
    sentenceBefore: "にちようびにかぞく",
    sentenceAfter: "ごはんをたべます。",
    answerParticle: "と",
    fullJp: "にちようびにかぞくとごはんをたべます。",
    romaji: "nichiyōbi ni kazoku to gohan o tabemasu",
    ar: "أتناول الطعام مع عائلتي يوم الأحد.",
    en: "I eat a meal with my family on Sunday.",
    distractors: ["に", "を", "も"],
    explainAr: "الجسيم と يعني «مع» عندما يُتبع بشخص نشاركه الفعل.",
    explainEn: "と means 'with' when placed after a person you do an action with.",
  },
  {
    id: "jp:gd:pt:9",
    mode: "particles",
    linkedItemId: "jp:u:vb:12",
    sentenceBefore: "これはわたし",
    sentenceAfter: "ノートです。",
    answerParticle: "の",
    fullJp: "これはわたしのノートです。",
    romaji: "kore wa watashi no nōto desu",
    ar: "هذا دفتري.",
    en: "This is my notebook.",
    distractors: ["は", "が", "に"],
    explainAr: "الجسيم の يربط اسمين ليدل على الملكية أو الانتساب (دفترِ أنا).",
    explainEn: "の connects two nouns to show possession or belonging.",
  },
  {
    id: "jp:gd:pt:10",
    mode: "particles",
    linkedItemId: "jp:u:tm:3",
    sentenceBefore: "えいがは7じ",
    sentenceAfter: "はじまります。",
    answerParticle: "に",
    fullJp: "えいがは7じにはじまります。",
    romaji: "eiga wa shichi-ji ni hajimarimasu",
    ar: "يبدأ الفيلم في الساعة السابعة.",
    en: "The movie starts at 7 o'clock.",
    distractors: ["を", "で", "へ"],
    explainAr: "الأوقات والساعات المحدّدة (مثل 7じ) تأخذ الجسيم に.",
    explainEn: "Specific clock times (like 7 o'clock) take the particle に.",
  },
  {
    id: "jp:gd:pt:11",
    mode: "particles",
    linkedItemId: "jp:u:pl:3",
    sentenceBefore: "きょうと",
    sentenceAfter: "いきたいです。",
    answerParticle: "へ",
    fullJp: "きょうとへいきたいです。",
    romaji: "kyōto e ikitai desu",
    ar: "أريد أن أذهب باتجاه كيوتو.",
    en: "I want to go toward Kyoto.",
    distractors: ["を", "で", "の"],
    explainAr: "الجسيم へ (يُنطق e) يبرز الاتجاه العام نحو الوجهة.",
    explainEn: "へ (pronounced e) emphasizes the direction toward a destination.",
  },
  {
    id: "jp:gd:pt:12",
    mode: "particles",
    linkedItemId: "jp:u:vb:12",
    sentenceBefore: "たなかさんがくせいです。さとうさん",
    sentenceAfter: "がくせいです。",
    answerParticle: "も",
    fullJp: "たなかさんがくせいです。さとうさんもがくせいです。",
    romaji: "Tanaka-san ga gakusei desu. Satō-san mo gakusei desu",
    ar: "تاناكا طالب، وساتو طالب أيضاً.",
    en: "Tanaka is a student. Sato is also a student.",
    distractors: ["は", "を", "に"],
    explainAr: "الجسيم も يحل محل は أو が ليعطي معنى «أيضاً / كذلك».",
    explainEn: "も replaces は or が to mean 'also / too'.",
  },
  {
    id: "jp:gd:pt:13",
    mode: "particles",
    linkedItemId: "jp:u:tm:1",
    sentenceBefore: "がっこうは9じ",
    sentenceAfter: "3じまでです。",
    answerParticle: "から",
    fullJp: "がっこうは9じから3じまでです。",
    romaji: "gakkō wa ku-ji kara san-ji made desu",
    ar: "المدرسة من الساعة 9 حتى 3.",
    en: "School is from 9 o'clock until 3 o'clock.",
    distractors: ["まで", "に", "で"],
    explainAr: "الجسيم から يحدّد نقطة البداية «من»، ويكتمل عادةً مع まで «حتى».",
    explainEn: "から marks the starting point ('from'), often paired with まで ('until').",
  },
  {
    id: "jp:gd:pt:14",
    mode: "particles",
    linkedItemId: "jp:u:gr:7",
    sentenceBefore: "すみません、これ",
    sentenceAfter: "なんですか。",
    answerParticle: "は",
    fullJp: "すみません、これはなんですか。",
    romaji: "sumimasen, kore wa nan desu ka",
    ar: "عذراً، ما هذا؟",
    en: "Excuse me, what is this?",
    distractors: ["を", "に", "と"],
    explainAr: "عند السؤال عن شيء معيّن نضعه كموضوع باستخدام は قبل أداة الاستفهام.",
    explainEn: "When asking what something is, mark the subject of question with は.",
  },
];

export const JP_CONJUGATION_DRILLS: readonly ConjugationDrillItem[] = [
  {
    id: "jp:gd:cj:1",
    mode: "conjugation",
    linkedItemId: "jp:u:vb:3",
    wordClass: "ichidan",
    baseJp: "食べる",
    baseRomaji: "taberu",
    meaningAr: "يأكل",
    meaningEn: "To eat",
    targetFormAr: "المضارع المهذّب (-masu)",
    targetFormEn: "Polite Present (-masu)",
    answerJp: "食べます",
    answerRomaji: "tabemasu",
    distractors: [
      { id: "d1", jp: "食べります", romaji: "taberimasu" },
      { id: "d2", jp: "食べた", romaji: "tabeta" },
      { id: "d3", jp: "食べて", romaji: "tabete" },
    ],
    explainAr: "فعل إيتشيدان (る): نحذف る مباشرة ونضيف ます → 食べます.",
    explainEn: "Ichidan (ru-verb): drop る and attach ます → tabemasu.",
  },
  {
    id: "jp:gd:cj:2",
    mode: "conjugation",
    linkedItemId: "jp:u:vb:3",
    wordClass: "ichidan",
    baseJp: "食べる",
    baseRomaji: "taberu",
    meaningAr: "يأكل",
    meaningEn: "To eat",
    targetFormAr: "الماضي العادي (-ta)",
    targetFormEn: "Plain Past (-ta)",
    answerJp: "食べた",
    answerRomaji: "tabeta",
    distractors: [
      { id: "d1", jp: "食べった", romaji: "tabetta" },
      { id: "d2", jp: "食べない", romaji: "tabenai" },
      { id: "d3", jp: "食べます", romaji: "tabemasu" },
    ],
    explainAr: "في أفعال إيتشيدان نحذف る ونضع た لتكوين الماضي العادي → 食べた.",
    explainEn: "For Ichidan verbs, drop る and add た for plain past → tabeta.",
  },
  {
    id: "jp:gd:cj:3",
    mode: "conjugation",
    linkedItemId: "jp:u:vb:5",
    wordClass: "ichidan",
    baseJp: "見る",
    baseRomaji: "miru",
    meaningAr: "يرى / يشاهد",
    meaningEn: "To see / watch",
    targetFormAr: "النفي العادي (-nai)",
    targetFormEn: "Plain Negative (-nai)",
    answerJp: "見ない",
    answerRomaji: "minai",
    distractors: [
      { id: "d1", jp: "見らない", romaji: "miranai" },
      { id: "d2", jp: "見た", romaji: "mita" },
      { id: "d3", jp: "見ます", romaji: "mimasu" },
    ],
    explainAr: "نحذف る من الفعل 見る ونضيف ない → 見ない (لا يشاهد).",
    explainEn: "Drop る from 見る and attach ない → minai (does not watch).",
  },
  {
    id: "jp:gd:cj:4",
    mode: "conjugation",
    linkedItemId: "jp:u:vb:1",
    wordClass: "godan",
    baseJp: "行く",
    baseRomaji: "iku",
    meaningAr: "يذهب",
    meaningEn: "To go",
    targetFormAr: "صيغة الربط والطلب (-te)",
    targetFormEn: "Te-form (-te)",
    answerJp: "行って",
    answerRomaji: "itte",
    distractors: [
      { id: "d1", jp: "行いて", romaji: "iite" },
      { id: "d2", jp: "行きて", romaji: "ikite" },
      { id: "d3", jp: "行んで", romaji: "inde" },
    ],
    explainAr: "الفعل 行く استثناء مهم في صيغة て: يتحول إلى 行って وليس 行いて.",
    explainEn: "行く is a key Te-form exception: it becomes 行って (itte), not 行いて.",
  },
  {
    id: "jp:gd:cj:5",
    mode: "conjugation",
    linkedItemId: "jp:u:vb:1",
    wordClass: "godan",
    baseJp: "行く",
    baseRomaji: "iku",
    meaningAr: "يذهب",
    meaningEn: "To go",
    targetFormAr: "النفي المهذّب (-masen)",
    targetFormEn: "Polite Negative (-masen)",
    answerJp: "行きません",
    answerRomaji: "ikimasen",
    distractors: [
      { id: "d1", jp: "行きます", romaji: "ikimasu" },
      { id: "d2", jp: "行かない", romaji: "ikanai" },
      { id: "d3", jp: "行きました", romaji: "ikimashita" },
    ],
    explainAr: "نحوّل く إلى き (جذرます) ثم نضيف ません للنفي المهذّب → 行きません.",
    explainEn: "Shift く to き (masu-stem) and attach ません → ikimasen.",
  },
  {
    id: "jp:gd:cj:6",
    mode: "conjugation",
    linkedItemId: "jp:u:vb:8",
    wordClass: "godan",
    baseJp: "読む",
    baseRomaji: "yomu",
    meaningAr: "يقرأ",
    meaningEn: "To read",
    targetFormAr: "صيغة الربط والطلب (-te)",
    targetFormEn: "Te-form (-te)",
    answerJp: "読んで",
    answerRomaji: "yonde",
    distractors: [
      { id: "d1", jp: "読って", romaji: "yotte" },
      { id: "d2", jp: "読いて", romaji: "yoite" },
      { id: "d3", jp: "読みて", romaji: "yomite" },
    ],
    explainAr: "أفعال غودان المنتهية بـ む / ぶ / ぬ تتحول إلى んで في صيغة て → 読んで.",
    explainEn: "Godan verbs ending in む / ぶ / ぬ become んで in Te-form → yonde.",
  },
  {
    id: "jp:gd:cj:7",
    mode: "conjugation",
    linkedItemId: "jp:u:vb:7",
    wordClass: "godan",
    baseJp: "書く",
    baseRomaji: "kaku",
    meaningAr: "يكتب",
    meaningEn: "To write",
    targetFormAr: "صيغة الربط والطلب (-te)",
    targetFormEn: "Te-form (-te)",
    answerJp: "書いて",
    answerRomaji: "kaite",
    distractors: [
      { id: "d1", jp: "書って", romaji: "katte" },
      { id: "d2", jp: "書んで", romaji: "kande" },
      { id: "d3", jp: "書いで", romaji: "kaide" },
    ],
    explainAr: "أفعال غودان المنتهية بـ く تتحول إلى いて في صيغة て → 書いて.",
    explainEn: "Godan verbs ending in く change to いて in Te-form → kaite.",
  },
  {
    id: "jp:gd:cj:8",
    mode: "conjugation",
    linkedItemId: "jp:u:vb:4",
    wordClass: "godan",
    baseJp: "飲む",
    baseRomaji: "nomu",
    meaningAr: "يشرب",
    meaningEn: "To drink",
    targetFormAr: "الماضي المهذّب (-mashita)",
    targetFormEn: "Polite Past (-mashita)",
    answerJp: "飲みました",
    answerRomaji: "nomimashita",
    distractors: [
      { id: "d1", jp: "飲みます", romaji: "nomimasu" },
      { id: "d2", jp: "飲みません", romaji: "nomimasen" },
      { id: "d3", jp: "飲んだ", romaji: "nonda" },
    ],
    explainAr: "نستخدم جذر ます (飲み) مع ました للماضي المهذّب المثبت → 飲みました.",
    explainEn: "Attach ました to the masu-stem (飲み) for polite past → nomimashita.",
  },
  {
    id: "jp:gd:cj:9",
    mode: "conjugation",
    linkedItemId: "jp:u:vb:10",
    wordClass: "irregular",
    baseJp: "する",
    baseRomaji: "suru",
    meaningAr: "يفعل",
    meaningEn: "To do",
    targetFormAr: "المضارع المهذّب (-masu)",
    targetFormEn: "Polite Present (-masu)",
    answerJp: "します",
    answerRomaji: "shimasu",
    distractors: [
      { id: "d1", jp: "すます", romaji: "sumasu" },
      { id: "d2", jp: "すります", romaji: "surimasu" },
      { id: "d3", jp: "しない", romaji: "shinai" },
    ],
    explainAr: "الفعل الشاذ する يتحول جذره بالكامل إلى し مع ます → します.",
    explainEn: "Irregular verb する changes its stem to し before ます → shimasu.",
  },
  {
    id: "jp:gd:cj:10",
    mode: "conjugation",
    linkedItemId: "jp:u:vb:2",
    wordClass: "irregular",
    baseJp: "来る",
    baseRomaji: "kuru",
    meaningAr: "يأتي",
    meaningEn: "To come",
    targetFormAr: "النفي العادي (-nai)",
    targetFormEn: "Plain Negative (-nai)",
    answerJp: "来ない",
    answerRomaji: "konai",
    distractors: [
      { id: "d1", jp: "来ます", romaji: "kimasu" },
      { id: "d2", jp: "来るない", romaji: "kurunai" },
      { id: "d3", jp: "来て", romaji: "kite" },
    ],
    explainAr: "في النفي العادي للفعل الشاذ 来る يُقرأ جذره ko + nai → 来ない (konai).",
    explainEn: "Irregular 来る reads as ko + nai in plain negative → 来ない (konai).",
  },
  {
    id: "jp:gd:cj:11",
    mode: "conjugation",
    linkedItemId: "jp:u:adj:1",
    wordClass: "i_adj",
    baseJp: "大きい",
    baseRomaji: "ōkii",
    meaningAr: "كبير",
    meaningEn: "Big",
    targetFormAr: "النفي العادي (-kunai)",
    targetFormEn: "Negative (-kunai)",
    answerJp: "大きくない",
    answerRomaji: "ōkikunai",
    distractors: [
      { id: "d1", jp: "大きいじゃない", romaji: "ōkiijanai" },
      { id: "d2", jp: "大きかった", romaji: "ōkikatta" },
      { id: "d3", jp: "大きない", romaji: "ōkinai" },
    ],
    explainAr: "في صفات い نحذف い الأخيرة ونضيف くない للنفي → 大きくない.",
    explainEn: "For i-adjectives, drop final い and attach くない → ōkikunai.",
  },
  {
    id: "jp:gd:cj:12",
    mode: "conjugation",
    linkedItemId: "jp:u:adj:7",
    wordClass: "i_adj",
    baseJp: "楽しい",
    baseRomaji: "tanoshii",
    meaningAr: "ممتع",
    meaningEn: "Fun / enjoyable",
    targetFormAr: "الماضي (-katta)",
    targetFormEn: "Past (-katta)",
    answerJp: "楽しかった",
    answerRomaji: "tanoshikatta",
    distractors: [
      { id: "d1", jp: "楽しいだった", romaji: "tanoshiidatta" },
      { id: "d2", jp: "楽しくない", romaji: "tanoshikunai" },
      { id: "d3", jp: "楽しった", romaji: "tanoshitta" },
    ],
    explainAr: "الماضي في صفات い يستبدل い بـ かった → 楽しかった (كان ممتعاً).",
    explainEn: "Past tense of i-adjectives replaces い with かった → tanoshikatta.",
  },
  {
    id: "jp:gd:cj:13",
    mode: "conjugation",
    linkedItemId: "jp:u:adj:11",
    wordClass: "na_adj",
    baseJp: "静か",
    baseRomaji: "shizuka",
    meaningAr: "هادئ",
    meaningEn: "Quiet",
    targetFormAr: "النفي العادي (-janai)",
    targetFormEn: "Negative (-janai)",
    answerJp: "静かじゃない",
    answerRomaji: "shizuka ja nai",
    distractors: [
      { id: "d1", jp: "静かくない", romaji: "shizukakunai" },
      { id: "d2", jp: "静かなない", romaji: "shizukananai" },
      { id: "d3", jp: "静かだった", romaji: "shizuka datta" },
    ],
    explainAr:
      "صفات な تُنفى تماماً مثل الأسماء بإضافة じゃない (أو ではありません) → 静かじゃない.",
    explainEn: "na-adjectives negate like nouns with じゃない → shizuka ja nai.",
  },
  {
    id: "jp:gd:cj:14",
    mode: "conjugation",
    linkedItemId: "jp:u:adj:10",
    wordClass: "na_adj",
    baseJp: "好き",
    baseRomaji: "suki",
    meaningAr: "مفضّل / محبوب",
    meaningEn: "Favorite / liked",
    targetFormAr: "قبل الاسم (Modifier)",
    targetFormEn: "Before a Noun",
    answerJp: "好きな",
    answerRomaji: "suki na",
    distractors: [
      { id: "d1", jp: "好きの", romaji: "suki no" },
      { id: "d2", jp: "好きい", romaji: "sukii" },
      { id: "d3", jp: "好きに", romaji: "suki ni" },
    ],
    explainAr: "عند وصف اسم بصفة な نضع な بين الصفة والاسم (مثل: 好きなアニメ).",
    explainEn: "When a na-adjective modifies a noun, connect with な (e.g. 好きなアニメ).",
  },
];

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getGrammarDrillPool(mode: GrammarDrillMode): readonly GrammarDrillItem[] {
  return mode === "particles" ? JP_PARTICLE_DRILLS : JP_CONJUGATION_DRILLS;
}

export function buildGrammarDrillSession(
  mode: GrammarDrillMode,
  count = 8,
  mistakeIds?: ReadonlySet<string>,
): GrammarDrillQuestion[] {
  const pool = getGrammarDrillPool(mode);
  const weak = mistakeIds
    ? pool.filter((item) => mistakeIds.has(item.linkedItemId) || mistakeIds.has(item.id))
    : [];
  const rest = pool.filter(
    (item) => !mistakeIds || (!mistakeIds.has(item.linkedItemId) && !mistakeIds.has(item.id)),
  );

  const ordered = [...shuffleArray(weak), ...shuffleArray(rest)].slice(
    0,
    Math.min(count, pool.length),
  );

  return ordered.map((item) => {
    if (item.mode === "particles") {
      const correctId = `${item.id}:ans`;
      const options: GrammarDrillOption[] = shuffleArray([
        { id: correctId, jp: item.answerParticle },
        ...item.distractors.map((d, idx) => ({ id: `${item.id}:d${idx}`, jp: d })),
      ]);
      return { item, options, correctOptionId: correctId };
    }

    const correctId = `${item.id}:ans`;
    const options: GrammarDrillOption[] = shuffleArray([
      { id: correctId, jp: item.answerJp, romaji: item.answerRomaji },
      ...item.distractors,
    ]);
    return { item, options, correctOptionId: correctId };
  });
}
