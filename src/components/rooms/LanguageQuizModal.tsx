import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  HelpCircle,
  Layers,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";
import { speak, type SpeakLang } from "@/lib/speak";

type GameMode = "kana_dash" | "quote_builder" | "vocab_duel";

type DashQuestion = {
  id: string;
  badge: string;
  prompt: string;
  target: string;
  speakText: string;
  options: string[];
  correctIdx: number;
  meaningAr: string;
};

type QuoteRound = {
  id: string;
  meaningAr: string;
  translit: string;
  tokens: string[];
  speakText: string;
  tipAr: string;
};

type DuelQuestion = {
  id: string;
  category: string;
  prompt: string;
  target: string;
  speakText: string;
  options: string[];
  correctIdx: number;
  explanation: string;
  discovery: string;
};

type DiscoveryItem = {
  native: string;
  sub: string;
  meaning: string;
  correct: boolean;
};

const PREF_SOUND_KEY = "ogd:pref:sound";
const GLOBAL_BEST_KEY = "otaka:games:best";
const DASH_DURATION_SEC = 45;

const JP_DASH_CARDS: DashQuestion[] = [
  {
    id: "jpd-1",
    badge: "هيراغانا",
    prompt: "اختر النطق الصحيح للحرف الياباني",
    target: "あ",
    speakText: "あ",
    options: ["o", "a", "i", "u"],
    correctIdx: 1,
    meaningAr: "حرف あ يُلفظ (a) وهو أول حروف الهيراغانا",
  },
  {
    id: "jpd-2",
    badge: "هيراغانا",
    prompt: "ما نطق هذا الحرف؟",
    target: "き",
    speakText: "き",
    options: ["ka", "ku", "ki", "ko"],
    correctIdx: 2,
    meaningAr: "حرف き يُلفظ (ki)",
  },
  {
    id: "jpd-3",
    badge: "هيراغانا",
    prompt: "اختر اللفظ المطابق للحرف",
    target: "し",
    speakText: "し",
    options: ["sa", "shi", "su", "so"],
    correctIdx: 1,
    meaningAr: "حرف し يُلفظ (shi) وليس si",
  },
  {
    id: "jpd-4",
    badge: "هيراغانا",
    prompt: "ما نطق حرف هيراغانا التالي؟",
    target: "つ",
    speakText: "つ",
    options: ["ta", "chi", "tsu", "te"],
    correctIdx: 2,
    meaningAr: "حرف つ يُلفظ (tsu)",
  },
  {
    id: "jpd-5",
    badge: "هيراغانا",
    prompt: "طابق الحرف مع نطقه الصحيح",
    target: "な",
    speakText: "な",
    options: ["na", "ni", "nu", "no"],
    correctIdx: 0,
    meaningAr: "حرف な يُلفظ (na)",
  },
  {
    id: "jpd-6",
    badge: "هيراغانا",
    prompt: "أي لفظ يناسب هذا الحرف؟",
    target: "ふ",
    speakText: "ふ",
    options: ["ha", "hi", "fu", "he"],
    correctIdx: 2,
    meaningAr: "حرف ふ يُلفظ (fu) بنفخة خفيفة",
  },
  {
    id: "jpd-7",
    badge: "هيراغانا",
    prompt: "اختر النطق الصحيح للحرف",
    target: "ま",
    speakText: "ま",
    options: ["mi", "mu", "me", "ma"],
    correctIdx: 3,
    meaningAr: "حرف ま يُلفظ (ma)",
  },
  {
    id: "jpd-8",
    badge: "هيراغانا",
    prompt: "ما لفظ الحرف التالي؟",
    target: "ら",
    speakText: "ら",
    options: ["ra", "ri", "ru", "re"],
    correctIdx: 0,
    meaningAr: "حرف ら يُلفظ (ra)",
  },
  {
    id: "jpd-9",
    badge: "كاتاكانا",
    prompt: "طابق حرف الكاتاكانا مع نطقه",
    target: "ア",
    speakText: "あ",
    options: ["e", "a", "o", "i"],
    correctIdx: 1,
    meaningAr: "ア هو حرف (a) في نظام الكاتاكانا للكلمات الأجنبية",
  },
  {
    id: "jpd-10",
    badge: "كاتاكانا",
    prompt: "ما نطق حرف الكاتاكانا هذا؟",
    target: "カ",
    speakText: "か",
    options: ["ka", "sa", "ta", "na"],
    correctIdx: 0,
    meaningAr: "カ يُلفظ (ka) ويقابل か في الهيراغانا",
  },
  {
    id: "jpd-11",
    badge: "كاتاكانا",
    prompt: "اختر النطق الصحيح لحرف الكاتاكانا",
    target: "サ",
    speakText: "さ",
    options: ["shi", "su", "sa", "so"],
    correctIdx: 2,
    meaningAr: "サ يُلفظ (sa)",
  },
  {
    id: "jpd-12",
    badge: "كاتاكانا",
    prompt: "ما الحرف المقابل في الهيراغانا لـ (ミ)؟",
    target: "ミ",
    speakText: "み",
    options: ["ま", "み", "む", "め"],
    correctIdx: 1,
    meaningAr: "ミ في الكاتاكانا يقابل み (mi) في الهيراغانا",
  },
  {
    id: "jpd-13",
    badge: "تعبير سريع",
    prompt: "ما معنى الكلمة اليابانية؟",
    target: "ありがとう",
    speakText: "ありがとう",
    options: ["مرحباً", "وداعاً", "شكراً", "عذراً"],
    correctIdx: 2,
    meaningAr: "ありがとう (Arigatou) = شكراً",
  },
  {
    id: "jpd-14",
    badge: "تعبير سريع",
    prompt: "ما معنى هذه التحية؟",
    target: "おはよう",
    speakText: "おはよう",
    options: ["صباح الخير", "تصبح على خير", "أراك غداً", "أهلاً"],
    correctIdx: 0,
    meaningAr: "おはよう (Ohayou) = صباح الخير",
  },
  {
    id: "jpd-15",
    badge: "تعبير سريع",
    prompt: "اختر الترجمة الصحيحة",
    target: "大丈夫",
    speakText: "だいじょうぶ",
    options: ["مستحيل", "أنا بخير / لا بأس", "ممتاز جداً", "أسرع!"],
    correctIdx: 1,
    meaningAr: "大丈夫 (Daijoubu) = أنا بخير / لا بأس",
  },
  {
    id: "jpd-16",
    badge: "مفردة أنمي",
    prompt: "ما معنى كلمة (仲間) في الأنمي؟",
    target: "仲間 (Nakama)",
    speakText: "なかま",
    options: ["عدو لدود", "رفاق / أصدقاء مقربون", "معلم قتال", "قوة خفية"],
    correctIdx: 1,
    meaningAr: "仲間 (Nakama) تعني الرفاق والأصدقاء المقرّبون",
  },
];

const EN_DASH_CARDS: DashQuestion[] = [
  {
    id: "end-1",
    badge: "مفردة أنمي",
    prompt: "What does 'Protagonist' mean?",
    target: "Protagonist",
    speakText: "Protagonist",
    options: ["البطل الرئيسي", "الخصم الشرير", "المخرج الفني", "الشخصية الثانوية"],
    correctIdx: 0,
    meaningAr: "Protagonist تعني الشخصية الرئيسية أو البطل في القصة",
  },
  {
    id: "end-2",
    badge: "سرد القصة",
    prompt: "What is a 'Cliffhanger'?",
    target: "Cliffhanger",
    speakText: "Cliffhanger",
    options: [
      "مشهد كوميدي",
      "نهاية مشوقة تتركك بانتظار الحلقة القادمة",
      "موسيقى البداية",
      "حلقة ملخّص",
    ],
    correctIdx: 1,
    meaningAr: "Cliffhanger: نهاية مشوّقة تجعلك تترقب الحلقة التالية بفارغ الصبر",
  },
  {
    id: "end-3",
    badge: "تحية يومية",
    prompt: "اختر المعنى الأدق للعبارة:",
    target: "Long time no see!",
    speakText: "Long time no see",
    options: ["أراك لاحقاً", "لم أرك منذ زمن طويل!", "حظاً موفقاً", "تفضّل بالدخول"],
    correctIdx: 1,
    meaningAr: "Long time no see = لم أرك منذ فترة طويلة!",
  },
  {
    id: "end-4",
    badge: "صوتيات",
    prompt: "أي كلمة تحتوي حرفاً صامتاً (Silent Letter)؟",
    target: "Knight",
    speakText: "Knight",
    options: ["Light (k ليس فيها)", "Knight (حرف k صامت)", "Night (n منطوقة)", "Right (r منطوقة)"],
    correctIdx: 1,
    meaningAr: "في كلمة Knight (فارس) يُكتب حرف K ولا يُنطق",
  },
  {
    id: "end-5",
    badge: "مفردات",
    prompt: "اختر المرادف الأقرب لكلمة 'Determination':",
    target: "Determination",
    speakText: "Determination",
    options: ["تردّد", "عزيمة وإصرار", "نسيان", "كسل"],
    correctIdx: 1,
    meaningAr: "Determination = العزيمة والإصرار القوي",
  },
  {
    id: "end-6",
    badge: "تعبير شائع",
    prompt: "ما معنى 'Never give up'؟",
    target: "Never give up",
    speakText: "Never give up",
    options: ["توقّف الآن", "لا تستسلم أبداً", "ابدأ من الصفر", "تجاهل الأمر"],
    correctIdx: 1,
    meaningAr: "Never give up = لا تستسلم أبداً",
  },
  {
    id: "end-7",
    badge: "مصطلح أنمي",
    prompt: "ما المقصود بـ 'Plot Twist'؟",
    target: "Plot Twist",
    speakText: "Plot Twist",
    options: ["تحول مفاجئ في مسار القصة", "مشهد قتالي طويل", "شارة النهاية", "ترجمة حرفية"],
    correctIdx: 0,
    meaningAr: "Plot Twist = انعطاف أو تحول غير متوقع في الأحداث",
  },
  {
    id: "end-8",
    badge: "قواعد سريعة",
    prompt: "اختر الكلمة الصحيحة إملائياً:",
    target: "Believe",
    speakText: "Believe",
    options: ["Beleive", "Believe", "Belive", "Bileve"],
    correctIdx: 1,
    meaningAr: "القاعدة الشائعة: i قبل e إلا بعد c — لذا Believe صحيحة",
  },
  {
    id: "end-9",
    badge: "مفردات",
    prompt: "ما معنى 'Awakening'؟",
    target: "Awakening",
    speakText: "Awakening",
    options: ["استسلام", "صحوة / إيقاظ قوة جديدة", "رحلة قصيرة", "عاصفة"],
    correctIdx: 1,
    meaningAr: "Awakening = الصحوة أو إيقاظ القوة الكامنة",
  },
  {
    id: "end-10",
    badge: "تعبير سريع",
    prompt: "ما معنى 'Count on me'؟",
    target: "Count on me",
    speakText: "Count on me",
    options: ["انتظرني بالخارج", "اعتمد عليّ", "احسب النقاط", "اتصل بي غداً"],
    correctIdx: 1,
    meaningAr: "Count on me = اعتمد عليّ وثق بي",
  },
  {
    id: "end-11",
    badge: "صوتيات",
    prompt: "كيف تنطق 'Enough'؟",
    target: "Enough",
    speakText: "Enough",
    options: ["إينو-غ", "إيناف (/ɪˈnʌf/)", "إينو-هـ", "أوناف"],
    correctIdx: 1,
    meaningAr: "المقطع gh في آخر Enough يُنطق مثل حرف (f)",
  },
  {
    id: "end-12",
    badge: "تعبير يومي",
    prompt: "اختر الترجمة الدقيقة لـ 'By the way':",
    target: "By the way",
    speakText: "By the way",
    options: ["على أي حال", "بالمناسبة", "في نهاية المطاف", "بكل تأكيد"],
    correctIdx: 1,
    meaningAr: "By the way = بالمناسبة (تُستخدم لإضافة معلومة جانبية)",
  },
];

const JP_QUOTES: QuoteRound[] = [
  {
    id: "jpq-1",
    meaningAr: "أحب الأنمي كثيراً",
    translit: "Anime ga daisuki desu",
    tokens: ["アニメ", "が", "大好き", "です"],
    speakText: "アニメが大好きです",
    tipAr: "نستخدم الأداة が مع الصفة 大好き (دائسوكي = محبوب جداً).",
  },
  {
    id: "jpq-2",
    meaningAr: "اسمي أكيرا",
    translit: "Watashi no namae wa Akira desu",
    tokens: ["私", "の", "名前", "は", "アキラ", "です"],
    speakText: "私の名前はアキラです",
    tipAr: "الأداة の تربط الملكية (私 の 名前 = اسمي)، و は تحدد الموضوع.",
  },
  {
    id: "jpq-3",
    meaningAr: "أنا أدرس اللغة اليابانية",
    translit: "Nihongo wo benkyou shite imasu",
    tokens: ["日本語", "を", "勉強", "して", "います"],
    speakText: "日本語を勉強しています",
    tipAr: "الأداة を (تُلفظ o) تأتي بعد المفعول به المباشر للفعل.",
  },
  {
    id: "jpq-4",
    meaningAr: "أعد ذلك مرة أخرى من فضلك",
    translit: "Mou ichido onegai shimasu",
    tokens: ["もう一度", "お願い", "します"],
    speakText: "もう一度お願いします",
    tipAr: "もう一度 تعني «مرة أخرى»، و お願いします لطلب شيء بلطف.",
  },
  {
    id: "jpq-5",
    meaningAr: "لا تتخلَّ عن حلمك!",
    translit: "Yume wo akiramenaide!",
    tokens: ["夢", "を", "諦めない", "で"],
    speakText: "夢を諦めないで",
    tipAr: "الصيغة ～ないで في نهاية الفعل تُستخدم للنهي اللطيف أو التشجيع.",
  },
];

const EN_QUOTES: QuoteRound[] = [
  {
    id: "enq-1",
    meaningAr: "لن أتخلى عن حلمي أبداً",
    translit: "تشجيع ذاتي كلاسيكي في الأنمي",
    tokens: ["I", "never", "give up", "on", "my", "dream"],
    speakText: "I never give up on my dream",
    tipAr: "الفعل المركب give up on يعني يتخلى عن أو يستسلم تجاه شيء.",
  },
  {
    id: "enq-2",
    meaningAr: "لنشاهد الحلقة الجديدة معاً",
    translit: "دعوة ودّية لصديق",
    tokens: ["Let's", "watch", "the", "new", "episode", "together"],
    speakText: "Let's watch the new episode together",
    tipAr: "Let's يأتي بعدها دائماً فعل في المصدر بدون to.",
  },
  {
    id: "enq-3",
    meaningAr: "شكراً لك على مساعدتك اليوم",
    translit: "تعبير امتنان مهذّب",
    tokens: ["Thank you", "for", "your", "help", "today"],
    speakText: "Thank you for your help today",
    tipAr: "يأتي حرف الجر for بعد Thank you لتوضيح سبب الشكر.",
  },
  {
    id: "enq-4",
    meaningAr: "كان ذلك التحول في القصة مذهلاً حقاً",
    translit: "تعليق على حلقة مشوّقة",
    tokens: ["That", "plot twist", "was", "really", "amazing"],
    speakText: "That plot twist was really amazing",
    tipAr: "Plot twist مصطلح شائع يعني انقلاب الأحداث بشكل مفاجئ.",
  },
  {
    id: "enq-5",
    meaningAr: "هل يمكنك إعادة ذلك من فضلك؟",
    translit: "سؤال مهذّب عند عدم السماع",
    tokens: ["Could you", "please", "repeat", "that", "again?"],
    speakText: "Could you please repeat that again?",
    tipAr: "Could you أكثر تهذيباً من Can you عند طلب شيء من الآخرين.",
  },
];

const JP_DUELS: DuelQuestion[] = [
  {
    id: "jpv-1",
    category: "قواعد الجسيمات",
    prompt: "أي أداة توضع لتحديد موضوع الجملة وتُلفظ (wa) بدل (ha)؟",
    target: "私 __ 学生です",
    speakText: "わたしはがくせいです",
    options: ["は (wa)", "の (no)", "を (wo)", "に (ni)"],
    correctIdx: 0,
    explanation: "الجسيم は يُكتب ha لكنه يُنطق wa دائماً عندما يعمل كأداة للموضوع.",
    discovery: "は (wa) — أداة تحديد الموضوع",
  },
  {
    id: "jpv-2",
    category: "محادثة الأنمي",
    prompt: "ماذا تقول لشخص تقابله للمرة الأولى في اليابان؟",
    target: "はじめまして",
    speakText: "はじめまして",
    options: [
      "さようなら (وداعاً)",
      "はじめまして (تشرّفت بلقائك)",
      "ごめんなさい (آسف)",
      "いただきます (قبل الأكل)",
    ],
    correctIdx: 1,
    explanation: "تُقال はじめまして (Hajimemashite) في بداية التعارف الأول فقط.",
    discovery: "はじめまして — تشرفت بلقائك أول مرة",
  },
  {
    id: "jpv-3",
    category: "قواعد الملكية",
    prompt: "كيف تقول «كتابي» باليابانية بربط (أنا 私) مع (كتاب 本)؟",
    target: "私 __ 本",
    speakText: "わたしのほん",
    options: ["私 が 本", "私 を 本", "私 の 本", "私 で 本"],
    correctIdx: 2,
    explanation: "الجسيم の (no) يربط اسمين للدلالة على الملكية أو الانتماء.",
    discovery: "の (no) — أداة الملكية والربط",
  },
  {
    id: "jpv-4",
    category: "فهم المسموع",
    prompt: "اضغط للاستماع ثم اختر معنى الجملة الصحيحة:",
    target: "わかりません",
    speakText: "わかりません",
    options: ["أوافقك تماماً", "لا أفهم", "أين المحطة؟", "الأمر سهل جداً"],
    correctIdx: 1,
    explanation: "Wakarimasu تعني «أفهم»، ونفيها المهذب Wakarimasen يعني «لا أفهم».",
    discovery: "わかりません — لا أفهم (صيغة مهذبة)",
  },
  {
    id: "jpv-5",
    category: "عبارات يومية",
    prompt: "ما الجملة التي تقال عند العودة إلى المنزل أو غرفة الدردشة؟",
    target: "ただいま",
    speakText: "ただいま",
    options: [
      "ただいま (لقد عدت)",
      "おやすみ (تصبح على خير)",
      "しつれいします (عن إذنك)",
      "がんばれ (ابذل جهدك)",
    ],
    correctIdx: 0,
    explanation:
      "يقول العائد ただいま (Tadaima) ويرد عليه الباقون بـ おかえり (Okaeri = أهلاً بعودتك).",
    discovery: "ただいま / おかえり — تحية العودة الشهيرة",
  },
  {
    id: "jpv-6",
    category: "أدب الاستفهام",
    prompt: "ما الحرف الذي يوضع في نهاية الجملة اليابانية لتحويلها إلى سؤال؟",
    target: "お元気ですか",
    speakText: "おげんきですか",
    options: ["よ (yo)", "ね (ne)", "か (ka)", "な (na)"],
    correctIdx: 2,
    explanation: "إضافة か (ka) في نهاية الجملة المهذبة يقوم مقام علامة الاستفهام.",
    discovery: "か (ka) — علامة الاستفهام في آخر الجملة",
  },
];

const EN_DUELS: DuelQuestion[] = [
  {
    id: "env-1",
    category: "الأزمنة",
    prompt: "اختر التصريف الصحيح للمضارع البسيط مع الضمير المفرد (She):",
    target: "She ... anime every night.",
    speakText: "She watches anime every night",
    options: ["watch", "watches", "watching", "watched"],
    correctIdx: 1,
    explanation: "نضيف -es للأفعال المنتهية بـ ch/sh/s/x مع الفاعل المفرد الغائب (He/She/It).",
    discovery: "Watches — إضافة es مع المفرد الغائب",
  },
  {
    id: "env-2",
    category: "الأفعال المساعدة",
    prompt: "أكمل جملة المضارع المستمر بشكل صحيح:",
    target: "I ... watching the new episode right now.",
    speakText: "I am watching the new episode right now",
    options: ["is", "are", "am", "were"],
    correctIdx: 2,
    explanation: "الضمير I يرتبط دائماً بـ am في المضارع المستمر للدلالة على حدث جارٍ الآن.",
    discovery: "I am + V-ing — المضارع المستمر",
  },
  {
    id: "env-3",
    category: "مصطلحات الأنمي",
    prompt: "ما معنى عبارة 'Filler episode' بين محبي الأنمي؟",
    target: "Filler episode",
    speakText: "Filler episode",
    options: [
      "حلقة حاسمة في القصة",
      "حلقة جانبية غير مقتبسة من المانغا",
      "الحلقة الأخيرة",
      "عرض تشويقي قصير",
    ],
    correctIdx: 1,
    explanation: "حلقات Filler تُضاف لإعطاء المانغا وقتاً للتقدم دون تغيير مسار القصة الرئيسي.",
    discovery: "Filler — الحلقات الجانبية خارج مسار المانغا",
  },
  {
    id: "env-4",
    category: "حروف الجر",
    prompt: "اختر حرف الجر المناسب مع كلمة 'excited':",
    target: "I am so excited ... the finale!",
    speakText: "I am so excited about the finale",
    options: ["excited on", "excited about", "excited at", "excited of"],
    correctIdx: 1,
    explanation: "نستخدم excited about للتعبير عن الحماس تجاه حدث أو شيء قادم.",
    discovery: "Excited about — متحمس لـ...",
  },
  {
    id: "env-5",
    category: "المقارنة",
    prompt: "أي جملة مقارنة مكتوبة بشكل سليم نحوياً؟",
    target: "Season 2 is ... than Season 1.",
    speakText: "Season two is better than season one",
    options: ["more good", "gooder", "better", "best"],
    correctIdx: 2,
    explanation: "الصفة good غير منتظمة؛ صيغة المقارنة منها better وصيغة التفضيل best.",
    discovery: "Good → Better → Best",
  },
  {
    id: "env-6",
    category: "التعابير الاصطلاحية",
    prompt: "ماذا تعني عبارة 'Piece of cake' في المحادثة اليومية؟",
    target: "This quiz is a piece of cake!",
    speakText: "This quiz is a piece of cake",
    options: ["أمر في غاية السهولة", "شيء لذيذ جداً", "مشكلة معقدة", "وقت الاستراحة"],
    correctIdx: 0,
    explanation: "تعبير مجازي شائع يعني أن المهمة سهلة للغاية ولا تحتاج مجهوداً شاقاً.",
    discovery: "Piece of cake — سهل للغاية",
  },
];

function shuffleList<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function scrambleTokens(tokens: string[]): number[] {
  const idxs = tokens.map((_, i) => i);
  if (idxs.length <= 1) return idxs;
  let shuffled = shuffleList(idxs);
  // Ensure the scrambled order differs from the solved order
  if (shuffled.every((v, i) => v === idxs[i])) {
    shuffled = [...shuffled.slice(1), shuffled[0]];
  }
  return shuffled;
}

function readBestScore(roomId: "jp" | "en", mode: GameMode): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(`ogd:lang:game:best:${roomId}:${mode}`);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    // Ignore restricted storage environments
    return 0;
  }
}

function writeBestScore(roomId: "jp" | "en", mode: GameMode, score: number): boolean {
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
    // Ignore storage write errors
  }
  return isNew;
}

export default function LanguageQuizModal({
  roomId,
  onClose,
}: {
  roomId: "jp" | "en" | "ar";
  color?: string;
  colorAlt?: string;
  inkColor?: string;
  onClose: () => void;
}) {
  const [activeMode, setActiveMode] = useState<GameMode | null>(null);
  const [soundOn, setSoundOn] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      return window.localStorage.getItem(PREF_SOUND_KEY) !== "false";
    } catch {
      // Fallback to enabled sound
      return true;
    }
  });

  // Shared game HUD state
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [discoveries, setDiscoveries] = useState<DiscoveryItem[]>([]);
  const [bests, setBests] = useState<Record<GameMode, number>>(() => ({
    kana_dash: roomId === "jp" || roomId === "en" ? readBestScore(roomId, "kana_dash") : 0,
    quote_builder: roomId === "jp" || roomId === "en" ? readBestScore(roomId, "quote_builder") : 0,
    vocab_duel: roomId === "jp" || roomId === "en" ? readBestScore(roomId, "vocab_duel") : 0,
  }));

  // Mode 1: Dash state
  const [dashDeck, setDashDeck] = useState<DashQuestion[]>([]);
  const [dashIdx, setDashIdx] = useState(0);
  const [dashTimeLeft, setDashTimeLeft] = useState(DASH_DURATION_SEC);
  const [dashFlash, setDashFlash] = useState<number | null>(null);
  const dashTimeoutRef = useRef<number | null>(null);

  // Mode 2: Quote Builder state
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [bankOrder, setBankOrder] = useState<number[]>([]);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [showQuoteHint, setShowQuoteHint] = useState(false);
  const [quoteVerdict, setQuoteVerdict] = useState<"correct" | "wrong" | null>(null);

  // Mode 3: Vocab Duel state
  const [duelIdx, setDuelIdx] = useState(0);
  const [duelSelected, setDuelSelected] = useState<number | null>(null);

  useScrollLock(roomId === "jp" || roomId === "en");

  const isSupportedRoom = roomId === "jp" || roomId === "en";
  const lang: SpeakLang = roomId === "jp" ? "ja-JP" : "en-US";
  const quoteRounds = useMemo(() => (roomId === "jp" ? JP_QUOTES : EN_QUOTES), [roomId]);
  const duelQuestions = useMemo(() => (roomId === "jp" ? JP_DUELS : EN_DUELS), [roomId]);

  const maybeSpeak = useCallback(
    (text: string) => {
      if (!soundOn || !text) return;
      speak(text, lang);
    },
    [soundOn, lang],
  );

  const toggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(PREF_SOUND_KEY, String(next));
      } catch {
        // Ignore storage write errors
      }
      if (!next && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      return next;
    });
  };

  const refreshBests = useCallback(() => {
    if (roomId !== "jp" && roomId !== "en") return;
    setBests({
      kana_dash: readBestScore(roomId, "kana_dash"),
      quote_builder: readBestScore(roomId, "quote_builder"),
      vocab_duel: readBestScore(roomId, "vocab_duel"),
    });
  }, [roomId]);

  const finishGame = useCallback(
    (mode: GameMode, finalScore: number) => {
      if (roomId !== "jp" && roomId !== "en") return;
      if (dashTimeoutRef.current !== null) {
        window.clearTimeout(dashTimeoutRef.current);
        dashTimeoutRef.current = null;
      }
      const record = writeBestScore(roomId, mode, finalScore);
      setIsNewRecord(record);
      refreshBests();
      setFinished(true);
    },
    [roomId, refreshBests],
  );

  const startMode = useCallback(
    (mode: GameMode) => {
      if (dashTimeoutRef.current !== null) {
        window.clearTimeout(dashTimeoutRef.current);
        dashTimeoutRef.current = null;
      }
      setActiveMode(mode);
      setScore(0);
      setStreak(0);
      setMaxStreak(0);
      setCorrectCount(0);
      setAnsweredCount(0);
      setFinished(false);
      setIsNewRecord(false);
      setDiscoveries([]);

      if (mode === "kana_dash") {
        const cards = shuffleList(roomId === "jp" ? JP_DASH_CARDS : EN_DASH_CARDS);
        setDashDeck(cards);
        setDashIdx(0);
        setDashTimeLeft(DASH_DURATION_SEC);
        setDashFlash(null);
        if (cards[0]) {
          maybeSpeak(cards[0].speakText);
        }
      } else if (mode === "quote_builder") {
        setQuoteIdx(0);
        setPickedIndices([]);
        setShowQuoteHint(false);
        setQuoteVerdict(null);
        setBankOrder(scrambleTokens(quoteRounds[0].tokens));
      } else {
        setDuelIdx(0);
        setDuelSelected(null);
      }
    },
    [roomId, quoteRounds, maybeSpeak],
  );

  // Clean up pending timeouts and support Escape key closing
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (dashTimeoutRef.current !== null) {
        window.clearTimeout(dashTimeoutRef.current);
      }
    };
  }, [onClose]);

  // Countdown timer for Mode 1 (Kana / Speed Dash)
  useEffect(() => {
    if (activeMode !== "kana_dash" || finished || !isSupportedRoom) return;
    if (dashTimeLeft <= 0) {
      finishGame("kana_dash", score);
      return;
    }
    const timer = window.setTimeout(() => {
      setDashTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [activeMode, finished, isSupportedRoom, dashTimeLeft, finishGame, score]);

  useEffect(() => {
    refreshBests();
  }, [refreshBests]);

  if (!isSupportedRoom) return null;

  const currentDash = dashDeck[dashIdx % Math.max(1, dashDeck.length)];
  const currentQuote = quoteRounds[quoteIdx];
  const currentDuel = duelQuestions[duelIdx];

  const handleDashAnswer = (optIdx: number) => {
    if (dashFlash !== null || finished || !currentDash) return;
    setDashFlash(optIdx);

    const isCorrect = optIdx === currentDash.correctIdx;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const gained = isCorrect ? 15 + Math.min(25, streak * 5) : 0;
    const nextScore = score + gained;

    setScore(nextScore);
    setStreak(nextStreak);
    setMaxStreak((m) => Math.max(m, nextStreak));
    setAnsweredCount((c) => c + 1);
    if (isCorrect) setCorrectCount((c) => c + 1);

    setDiscoveries((prev) => {
      if (prev.some((d) => d.native === currentDash.target)) return prev;
      return [
        ...prev,
        {
          native: currentDash.target,
          sub: currentDash.options[currentDash.correctIdx],
          meaning: currentDash.meaningAr,
          correct: isCorrect,
        },
      ];
    });

    dashTimeoutRef.current = window.setTimeout(() => {
      setDashFlash(null);
      const nextIdx = dashIdx + 1;
      setDashIdx(nextIdx);
      const nextCard = dashDeck[nextIdx % Math.max(1, dashDeck.length)];
      if (nextCard) maybeSpeak(nextCard.speakText);
    }, 380);
  };

  const handlePickToken = (tokenIdx: number) => {
    if (quoteVerdict !== null) return;
    if (pickedIndices.includes(tokenIdx)) return;
    setPickedIndices((prev) => [...prev, tokenIdx]);
  };

  const handleRemoveToken = (slotIdx: number) => {
    if (quoteVerdict !== null) return;
    setPickedIndices((prev) => prev.filter((_, idx) => idx !== slotIdx));
  };

  const handleCheckQuote = () => {
    if (!currentQuote || quoteVerdict !== null) return;
    if (pickedIndices.length !== currentQuote.tokens.length) return;

    const assembled = pickedIndices.map((i) => currentQuote.tokens[i]).join(" ");
    const targetSentence = currentQuote.tokens.join(" ");
    const isCorrect = assembled === targetSentence;

    const nextStreak = isCorrect ? streak + 1 : 0;
    const gained = isCorrect ? 30 + Math.min(20, streak * 5) : 0;

    setQuoteVerdict(isCorrect ? "correct" : "wrong");
    setScore((s) => s + gained);
    setStreak(nextStreak);
    setMaxStreak((m) => Math.max(m, nextStreak));
    setAnsweredCount((c) => c + 1);
    if (isCorrect) setCorrectCount((c) => c + 1);

    maybeSpeak(currentQuote.speakText);

    setDiscoveries((prev) => [
      ...prev,
      {
        native: currentQuote.speakText,
        sub: currentQuote.translit,
        meaning: currentQuote.meaningAr,
        correct: isCorrect,
      },
    ]);
  };

  const handleNextQuote = () => {
    const nextIdx = quoteIdx + 1;
    if (nextIdx >= quoteRounds.length) {
      finishGame("quote_builder", score);
      return;
    }
    setQuoteIdx(nextIdx);
    setPickedIndices([]);
    setShowQuoteHint(false);
    setQuoteVerdict(null);
    setBankOrder(scrambleTokens(quoteRounds[nextIdx].tokens));
  };

  const handleDuelSelect = (optIdx: number) => {
    if (duelSelected !== null || !currentDuel) return;
    setDuelSelected(optIdx);

    const isCorrect = optIdx === currentDuel.correctIdx;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const gained = isCorrect ? 20 + Math.min(20, streak * 5) : 0;

    setScore((s) => s + gained);
    setStreak(nextStreak);
    setMaxStreak((m) => Math.max(m, nextStreak));
    setAnsweredCount((c) => c + 1);
    if (isCorrect) setCorrectCount((c) => c + 1);

    maybeSpeak(currentDuel.speakText);

    setDiscoveries((prev) => [
      ...prev,
      {
        native: currentDuel.discovery,
        sub: currentDuel.category,
        meaning: currentDuel.explanation,
        correct: isCorrect,
      },
    ]);
  };

  const handleNextDuel = () => {
    const nextIdx = duelIdx + 1;
    if (nextIdx >= duelQuestions.length) {
      finishGame("vocab_duel", score);
      return;
    }
    setDuelIdx(nextIdx);
    setDuelSelected(null);
  };

  const modeMeta: Record<
    GameMode,
    { title: string; subtitle: string; badge: string; icon: typeof Zap }
  > = {
    kana_dash: {
      title: roomId === "jp" ? "تحدي الكانا والنطق السريع" : "تحدي السرعة الصوتية والمفردات",
      subtitle:
        roomId === "jp"
          ? "سباق 45 ثانية لمطابقة حروف الهيراغانا والكاتاكانا وعبارات الأنمي مع السماع الفوري."
          : "سباق 45 ثانية لاختبار الصوتيات، الكلمات السريعة، ومصطلحات الأنمي.",
      badge: "45 ثانية • سرعة",
      icon: Zap,
    },
    quote_builder: {
      title: "بناء جمل الأنمي واليوميات",
      subtitle: "رتّب الكلمات المبعثرة لبناء جملة طبيعية صحيحة واكشف القاعدة اللغوية خلفها.",
      badge: `${quoteRounds.length} جمل • تركيب`,
      icon: Layers,
    },
    vocab_duel: {
      title: "مبارزة المفردات والقواعد",
      subtitle: "جولات ذكية تجمع الجسيمات والقواعد الأساسية مع كلمات جديدة قابلة للاستماع.",
      badge: `${duelQuestions.length} جولات • إتقان`,
      icon: BookOpen,
    },
  };

  const accuracyPct = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  const modalNode = (
    <div className="lr-quiz-backdrop" onClick={onClose}>
      <div
        className={`lr-quiz-modal room-theme-${roomId}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={roomId === "jp" ? "ساحة ألعاب اللغة اليابانية" : "ساحة ألعاب اللغة الإنجليزية"}
      >
        <div className="lr-quiz-head">
          <div className="lr-quiz-head-start">
            {activeMode && (
              <button
                type="button"
                className="lr-quiz-icon-btn"
                onClick={() => {
                  if (dashTimeoutRef.current !== null) {
                    window.clearTimeout(dashTimeoutRef.current);
                    dashTimeoutRef.current = null;
                  }
                  setActiveMode(null);
                  setFinished(false);
                }}
                aria-label="العودة لقائمة الألعاب"
                title="تغيير اللعبة"
              >
                <ChevronRight size={18} />
              </button>
            )}
            <div className="lr-quiz-title">
              <Sparkles size={18} aria-hidden="true" />
              <span>
                {activeMode
                  ? modeMeta[activeMode].title
                  : roomId === "jp"
                    ? "ساحة ألعاب اليابانية"
                    : "ساحة ألعاب الإنجليزية"}
              </span>
            </div>
          </div>

          <div className="lr-quiz-head-actions">
            <button
              type="button"
              className={`lr-quiz-icon-btn ${soundOn ? "active" : ""}`}
              onClick={toggleSound}
              aria-label={soundOn ? "كتم النطق الصوتي" : "تفعيل النطق الصوتي"}
              title={soundOn ? "النطق التلقائي مفعّل" : "النطق التلقائي مكتوم"}
            >
              {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </button>
            <button type="button" className="lr-quiz-icon-btn" onClick={onClose} aria-label="إغلاق">
              <X size={17} />
            </button>
          </div>
        </div>

        {/* LOBBY: 3-Mode Selector */}
        {!activeMode && (
          <div className="lr-arena-lobby">
            <p className="lr-arena-intro">
              اختر أسلوب التحدي المناسب لك الآن؛ كل لعبة تمنحك نقاطاً إضافية وتساعدك على حفظ النطق
              واكتشاف كلمات جديدة.
            </p>

            <div className="lr-arena-grid">
              {(["kana_dash", "quote_builder", "vocab_duel"] as GameMode[]).map((modeKey) => {
                const info = modeMeta[modeKey];
                const Icon = info.icon;
                const modeBest = bests[modeKey];
                return (
                  <button
                    key={modeKey}
                    type="button"
                    className="lr-arena-card"
                    onClick={() => startMode(modeKey)}
                  >
                    <div className="lr-arena-card-top">
                      <span className="lr-arena-icon" aria-hidden="true">
                        <Icon size={20} />
                      </span>
                      <span className="lr-arena-badge">{info.badge}</span>
                    </div>
                    <div className="lr-arena-card-title">{info.title}</div>
                    <p className="lr-arena-card-sub">{info.subtitle}</p>
                    <div className="lr-arena-card-foot">
                      <span className="lr-arena-best">
                        <Trophy size={13} aria-hidden="true" />
                        <span>الأفضل: {modeBest}</span>
                      </span>
                      <span className="lr-arena-play">العب الآن</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* RESULTS SCREEN */}
        {activeMode && finished && (
          <div className="lr-quiz-result">
            <div className="lr-result-hero">
              <Award size={46} className="lr-quiz-trophy" aria-hidden="true" />
              {isNewRecord && <span className="lr-new-record-badge">رقم قياسي جديد!</span>}
              <h3>أحسنت! انتهت الجولة</h3>
              <p>{modeMeta[activeMode].title}</p>
            </div>

            <div className="lr-result-stats">
              <div className="lr-stat-box">
                <span className="lr-stat-label">النقاط</span>
                <strong className="lr-stat-val lr-stat-val-accent">{score}</strong>
              </div>
              <div className="lr-stat-box">
                <span className="lr-stat-label">الدقة</span>
                <strong className="lr-stat-val">{accuracyPct}%</strong>
              </div>
              <div className="lr-stat-box">
                <span className="lr-stat-label">أطول سلسلة</span>
                <strong className="lr-stat-val">x{maxStreak}</strong>
              </div>
            </div>

            {discoveries.length > 0 && (
              <div className="lr-discoveries">
                <div className="lr-discoveries-head">
                  <BookOpen size={15} className="lr-icon-ink" aria-hidden="true" />
                  <span>مراجعة سريعة ({discoveries.length}) — اضغط للاستماع</span>
                </div>
                <div className="lr-discoveries-list">
                  {discoveries.slice(0, 8).map((item, idx) => (
                    <button
                      key={`${item.native}-${idx}`}
                      type="button"
                      className={`lr-discovery-row ${item.correct ? "ok" : "miss"}`}
                      onClick={() => speak(item.native, lang)}
                    >
                      <div className="lr-discovery-main">
                        <span className="lr-discovery-native">{item.native}</span>
                        <span className="lr-discovery-meaning">{item.meaning}</span>
                      </div>
                      <Volume2 size={15} className="lr-icon-ink" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="lr-result-actions">
              <button
                type="button"
                className="lr-quiz-restart"
                onClick={() => startMode(activeMode)}
              >
                <RotateCcw size={16} aria-hidden="true" />
                <span>إعادة نفس اللعبة</span>
              </button>
              <button
                type="button"
                className="lr-quiz-secondary"
                onClick={() => {
                  setActiveMode(null);
                  setFinished(false);
                }}
              >
                <span>اختيار لعبة أخرى</span>
              </button>
            </div>
          </div>
        )}

        {/* MODE 1: KANA / SPEED DASH */}
        {activeMode === "kana_dash" && !finished && currentDash && (
          <div className="lr-quiz-body">
            <div className="lr-hud-bar">
              <span className={`lr-hud-pill ${dashTimeLeft <= 10 ? "danger" : ""}`}>
                <Clock size={14} aria-hidden="true" />
                <span>{dashTimeLeft}ث</span>
              </span>
              <span className="lr-hud-pill">
                <Trophy size={14} className="lr-icon-ink" aria-hidden="true" />
                <span>{score} نقطة</span>
              </span>
              {streak >= 2 && (
                <span className="lr-hud-pill streak">
                  <Flame size={14} aria-hidden="true" />
                  <span>سلسلة x{streak}</span>
                </span>
              )}
            </div>

            <progress
              className="lr-timer-progress"
              max={DASH_DURATION_SEC}
              value={dashTimeLeft}
              data-urgent={dashTimeLeft <= 10 ? "true" : "false"}
              aria-label="الوقت المتبقي"
            />

            <div className="lr-quiz-prompt">
              <span className="lr-prompt-chip">{currentDash.badge}</span>
              <p>{currentDash.prompt}</p>
              <button
                type="button"
                className="lr-quiz-target lr-quiz-target-xl"
                onClick={() => speak(currentDash.speakText, lang)}
                title="اضغط لسماع النطق"
              >
                <span>{currentDash.target}</span>
                <Volume2 size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="lr-dash-options">
              {currentDash.options.map((opt, i) => {
                let stateCls = "";
                if (dashFlash !== null) {
                  if (i === currentDash.correctIdx) stateCls = "correct";
                  else if (i === dashFlash) stateCls = "wrong";
                }
                return (
                  <button
                    key={`${currentDash.id}-${i}`}
                    type="button"
                    className={`lr-quiz-option ${stateCls}`}
                    onClick={() => handleDashAnswer(i)}
                    disabled={dashFlash !== null}
                  >
                    <span>{opt}</span>
                    {dashFlash !== null && i === currentDash.correctIdx && (
                      <CheckCircle2 size={16} className="lr-opt-icon" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* MODE 2: QUOTE BUILDER */}
        {activeMode === "quote_builder" && !finished && currentQuote && (
          <div className="lr-quiz-body">
            <div className="lr-hud-bar">
              <span className="lr-hud-pill">
                <span>
                  الجملة {quoteIdx + 1} من {quoteRounds.length}
                </span>
              </span>
              <span className="lr-hud-pill">
                <Trophy size={14} className="lr-icon-ink" aria-hidden="true" />
                <span>{score} نقطة</span>
              </span>
              {streak >= 2 && (
                <span className="lr-hud-pill streak">
                  <Flame size={14} aria-hidden="true" />
                  <span>x{streak}</span>
                </span>
              )}
            </div>

            <div className="lr-quiz-prompt">
              <span className="lr-prompt-chip">رتّب الجملة الصحيحة</span>
              <p>{currentQuote.meaningAr}</p>
              <div className="lr-quote-tools">
                <button
                  type="button"
                  className="lr-mini-btn"
                  onClick={() => setShowQuoteHint((h) => !h)}
                >
                  <Lightbulb size={14} />
                  <span>{showQuoteHint ? "إخفاء التلميح" : "تلميح النطق"}</span>
                </button>
                <button
                  type="button"
                  className="lr-mini-btn"
                  onClick={() => speak(currentQuote.speakText, lang)}
                >
                  <Volume2 size={14} />
                  <span>استمع للجملة</span>
                </button>
              </div>
              {showQuoteHint && <div className="lr-quote-hint">{currentQuote.translit}</div>}
            </div>

            {/* Answer assembly tray in native LTR order */}
            <div
              className={`lr-quote-tray ${quoteVerdict || ""}`}
              dir="ltr"
              lang={roomId === "jp" ? "ja" : "en"}
            >
              {pickedIndices.length === 0 ? (
                <span className="lr-quote-placeholder">
                  اضغط على الكلمات بالأسفل لتكوين الجملة...
                </span>
              ) : (
                pickedIndices.map((tokenIdx, slotIdx) => (
                  <button
                    key={`slot-${tokenIdx}-${slotIdx}`}
                    type="button"
                    className="lr-token-chip placed"
                    onClick={() => handleRemoveToken(slotIdx)}
                    disabled={quoteVerdict !== null}
                  >
                    {currentQuote.tokens[tokenIdx]}
                  </button>
                ))
              )}
            </div>

            {/* Scrambled bank tokens */}
            <div className="lr-quote-bank" dir="ltr" lang={roomId === "jp" ? "ja" : "en"}>
              {bankOrder.map((tokenIdx) => {
                const used = pickedIndices.includes(tokenIdx);
                return (
                  <button
                    key={`bank-${tokenIdx}`}
                    type="button"
                    className={`lr-token-chip ${used ? "used" : ""}`}
                    onClick={() => handlePickToken(tokenIdx)}
                    disabled={used || quoteVerdict !== null}
                  >
                    {currentQuote.tokens[tokenIdx]}
                  </button>
                );
              })}
            </div>

            {quoteVerdict === null ? (
              <div className="lr-quote-actions">
                <button
                  type="button"
                  className="lr-quiz-secondary"
                  onClick={() => setPickedIndices([])}
                  disabled={pickedIndices.length === 0}
                >
                  مسح الاختيار
                </button>
                <button
                  type="button"
                  className="lr-quiz-next"
                  onClick={handleCheckQuote}
                  disabled={pickedIndices.length !== currentQuote.tokens.length}
                >
                  تحقق من الجملة
                </button>
              </div>
            ) : (
              <div className="lr-quiz-feedback">
                <div className={`lr-quote-answer-box ${quoteVerdict}`} dir="ltr">
                  {currentQuote.speakText}
                </div>
                <div className="lr-quiz-explain">
                  <HelpCircle size={15} className="lr-icon-shrink" aria-hidden="true" />
                  <span>{currentQuote.tipAr}</span>
                </div>
                <button type="button" className="lr-quiz-next" onClick={handleNextQuote}>
                  {quoteIdx + 1 < quoteRounds.length ? "الجملة التالية" : "عرض النتيجة النهائية"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* MODE 3: VOCAB & GRAMMAR DUEL */}
        {activeMode === "vocab_duel" && !finished && currentDuel && (
          <div className="lr-quiz-body">
            <div className="lr-hud-bar">
              <span className="lr-hud-pill">
                <span>
                  الجولة {duelIdx + 1} من {duelQuestions.length}
                </span>
              </span>
              <span className="lr-hud-pill">
                <Trophy size={14} className="lr-icon-ink" aria-hidden="true" />
                <span>{score} نقطة</span>
              </span>
              {streak >= 2 && (
                <span className="lr-hud-pill streak">
                  <Flame size={14} aria-hidden="true" />
                  <span>x{streak}</span>
                </span>
              )}
            </div>

            <div className="lr-quiz-prompt">
              <span className="lr-prompt-chip">{currentDuel.category}</span>
              <p>{currentDuel.prompt}</p>
              <button
                type="button"
                className="lr-quiz-target"
                onClick={() => speak(currentDuel.speakText, lang)}
                title="استمع للنطق"
              >
                <span>{currentDuel.target}</span>
                <Volume2 size={15} aria-hidden="true" />
              </button>
            </div>

            <div className="lr-quiz-options">
              {currentDuel.options.map((opt, i) => {
                let stateCls = "";
                if (duelSelected !== null) {
                  if (i === currentDuel.correctIdx) stateCls = "correct";
                  else if (i === duelSelected) stateCls = "wrong";
                }
                return (
                  <button
                    key={`${currentDuel.id}-${i}`}
                    type="button"
                    className={`lr-quiz-option ${stateCls}`}
                    onClick={() => handleDuelSelect(i)}
                    disabled={duelSelected !== null}
                  >
                    <span>{opt}</span>
                    {duelSelected !== null && i === currentDuel.correctIdx && (
                      <CheckCircle2 size={16} className="lr-opt-icon" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            {duelSelected !== null && (
              <div className="lr-quiz-feedback">
                <div className="lr-quiz-explain">
                  <HelpCircle size={15} className="lr-icon-shrink" aria-hidden="true" />
                  <span>{currentDuel.explanation}</span>
                </div>
                <button type="button" className="lr-quiz-next" onClick={handleNextDuel}>
                  {duelIdx + 1 < duelQuestions.length ? "الجولة التالية" : "عرض النتيجة النهائية"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(modalNode, document.body);
}
