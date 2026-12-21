import type { Locale } from "@/lib/i18n/types";
import type { LearnRoomId, RoomCurriculumTotals } from "@/lib/language-progress";
import type { SpeakLang } from "@/lib/speak";
import { applyEnglishCurriculum } from "./language-curriculum-en";
import {
  HIRAGANA_DAKUTEN_25,
  HIRAGANA_YOON_33,
  KATAKANA_DAKUTEN_25,
  KATAKANA_YOON_33,
} from "./jp-units";

export interface CurriculumCharItem {
  id: string;
  ch: string;
  romaji: string;
  speakText?: string;
  sub?: string;
  badge?: string;
}

export interface CurriculumGroup<T> {
  id: string;
  label: string;
  subtitle: string;
  items: T[];
}

export interface CurriculumSentenceItem {
  id: string;
  native: string;
  translit?: string;
  meaning: string;
}

export interface CurriculumDialogueItem {
  who: string;
  native: string;
  meaning: string;
}

export interface CurriculumGrammarItem {
  id: string;
  title: string;
  explain: string;
  example: string;
  translit?: string;
  meaning: string;
}

export interface RoomCurriculum {
  lang: SpeakLang;
  standardLabel: string;
  scriptGroups: CurriculumGroup<CurriculumCharItem>[];
  sentenceGroups: CurriculumGroup<CurriculumSentenceItem>[];
  dialogues: CurriculumDialogueItem[];
  grammarGroups: CurriculumGroup<CurriculumGrammarItem>[];
}

const HIRAGANA_ITEMS: CurriculumCharItem[] = [
  ["あ", "a"],
  ["い", "i"],
  ["う", "u"],
  ["え", "e"],
  ["お", "o"],
  ["か", "ka"],
  ["き", "ki"],
  ["く", "ku"],
  ["け", "ke"],
  ["こ", "ko"],
  ["さ", "sa"],
  ["し", "shi", "شاذة"],
  ["す", "su"],
  ["せ", "se"],
  ["そ", "so"],
  ["た", "ta"],
  ["ち", "chi", "شاذة"],
  ["つ", "tsu", "شاذة"],
  ["て", "te"],
  ["と", "to"],
  ["な", "na"],
  ["に", "ni"],
  ["ぬ", "nu"],
  ["ね", "ne"],
  ["の", "no"],
  ["は", "ha"],
  ["ひ", "hi"],
  ["ふ", "fu", "شاذة"],
  ["へ", "he"],
  ["ほ", "ho"],
  ["ま", "ma"],
  ["み", "mi"],
  ["む", "mu"],
  ["め", "me"],
  ["も", "mo"],
  ["や", "ya"],
  ["ゆ", "yu"],
  ["よ", "yo"],
  ["ら", "ra"],
  ["り", "ri"],
  ["る", "ru"],
  ["れ", "re"],
  ["ろ", "ro"],
  ["わ", "wa"],
  ["を", "wo / o", "أداة"],
  ["ん", "n", "ساكن"],
].map(([ch, romaji, badge], idx) => ({
  id: `jp:h:${idx}`,
  ch,
  romaji,
  speakText: ch,
  badge,
}));

const KATAKANA_ITEMS: CurriculumCharItem[] = [
  ["ア", "a", "あ"],
  ["イ", "i", "い"],
  ["ウ", "u", "う"],
  ["エ", "e", "え"],
  ["オ", "o", "お"],
  ["カ", "ka", "か"],
  ["キ", "ki", "き"],
  ["ク", "ku", "く"],
  ["ケ", "ke", "け"],
  ["コ", "ko", "こ"],
  ["サ", "sa", "さ"],
  ["シ", "shi", "し"],
  ["ス", "su", "す"],
  ["セ", "se", "せ"],
  ["ソ", "so", "そ"],
  ["タ", "ta", "た"],
  ["チ", "chi", "ち"],
  ["ツ", "tsu", "つ"],
  ["テ", "te", "て"],
  ["ト", "to", "と"],
  ["ナ", "na", "な"],
  ["ニ", "ni", "に"],
  ["ヌ", "nu", "ぬ"],
  ["ネ", "ne", "ね"],
  ["ノ", "no", "の"],
  ["ハ", "ha", "は"],
  ["ヒ", "hi", "ひ"],
  ["フ", "fu", "ふ"],
  ["ヘ", "he", "へ"],
  ["ホ", "ho", "ほ"],
  ["マ", "ma", "ま"],
  ["ミ", "mi", "み"],
  ["ム", "mu", "む"],
  ["メ", "me", "め"],
  ["モ", "mo", "も"],
  ["ヤ", "ya", "や"],
  ["ユ", "yu", "ゆ"],
  ["ヨ", "yo", "よ"],
  ["ラ", "ra", "ら"],
  ["リ", "ri", "り"],
  ["ル", "ru", "る"],
  ["レ", "re", "れ"],
  ["ロ", "ro", "ろ"],
  ["ワ", "wa", "わ"],
  ["ヲ", "wo", "を"],
  ["ン", "n", "ん"],
].map(([ch, romaji, speakText], idx) => ({
  id: `jp:k:${idx}`,
  ch,
  romaji,
  speakText,
  sub: speakText,
}));

const JP_DAKUTEN_ITEMS: CurriculumCharItem[] = [
  ...HIRAGANA_DAKUTEN_25.map(([ch, romaji], idx) => ({
    id: `jp:d:${idx}`,
    ch,
    romaji,
    speakText: ch,
  })),
  ...HIRAGANA_YOON_33.map(([ch, romaji], idx) => ({
    id: `jp:d:${HIRAGANA_DAKUTEN_25.length + idx}`,
    ch,
    romaji,
    speakText: ch,
    badge: "مركّب",
  })),
];

const JP_KATAKANA_COMPOUND_ITEMS: CurriculumCharItem[] = [
  ...KATAKANA_DAKUTEN_25.map(([ch, romaji, speakText], idx) => ({
    id: `jp:kc:${idx}`,
    ch,
    romaji,
    speakText,
    sub: speakText,
  })),
  ...KATAKANA_YOON_33.map(([ch, romaji, speakText], idx) => ({
    id: `jp:kc:${KATAKANA_DAKUTEN_25.length + idx}`,
    ch,
    romaji,
    speakText,
    sub: speakText,
    badge: "مركّب",
  })),
];

const JP_NUMBER_ITEMS: CurriculumCharItem[] = [
  ["一", "ichi", "いち", "1"],
  ["二", "ni", "に", "2"],
  ["三", "san", "さん", "3"],
  ["四", "yon / shi", "よん", "4"],
  ["五", "go", "ご", "5"],
  ["六", "roku", "ろく", "6"],
  ["七", "nana / shichi", "なな", "7"],
  ["八", "hachi", "はち", "8"],
  ["九", "kyuu", "きゅう", "9"],
  ["十", "juu", "じゅう", "10"],
  ["百", "hyaku", "ひゃく", "100"],
  ["千", "sen", "せん", "1000"],
].map(([ch, romaji, speakText, badge], idx) => ({
  id: `jp:n:${idx}`,
  ch,
  romaji,
  speakText,
  sub: speakText,
  badge,
}));

const EN_ALPHABET_ITEMS: CurriculumCharItem[] = [
  ["A", "/eɪ/", "Apple", "Apple · تفاحة"],
  ["B", "/biː/", "Book", "Book · كتاب"],
  ["C", "/siː/", "Cat", "Cat · قط"],
  ["D", "/diː/", "Door", "Door · باب"],
  ["E", "/iː/", "Eye", "Eye · عين"],
  ["F", "/ef/", "Fire", "Fire · نار"],
  ["G", "/dʒiː/", "Game", "Game · لعبة"],
  ["H", "/eɪtʃ/", "Hero", "Hero · بطل"],
  ["I", "/aɪ/", "Idea", "Idea · فكرة"],
  ["J", "/dʒeɪ/", "Jump", "Jump · قفز"],
  ["K", "/keɪ/", "Key", "Key · مفتاح"],
  ["L", "/el/", "Light", "Light · ضوء"],
  ["M", "/em/", "Moon", "Moon · قمر"],
  ["N", "/en/", "Name", "Name · اسم"],
  ["O", "/oʊ/", "Open", "Open · مفتوح"],
  ["P", "/piː/", "Pen", "Pen · قلم"],
  ["Q", "/kjuː/", "Queen", "Queen · ملكة"],
  ["R", "/ɑːr/", "Rain", "Rain · مطر"],
  ["S", "/es/", "Star", "Star · نجم"],
  ["T", "/tiː/", "Time", "Time · وقت"],
  ["U", "/juː/", "Use", "Use · يستخدم"],
  ["V", "/viː/", "Voice", "Voice · صوت"],
  ["W", "/ˈdʌb.əl.juː/", "World", "World · عالم"],
  ["X", "/eks/", "Box", "Box · صندوق"],
  ["Y", "/waɪ/", "Year", "Year · سنة"],
  ["Z", "/ziː/", "Zero", "Zero · صفر"],
].map(([ch, romaji, speakWord, sub], idx) => ({
  id: `en:a:${idx}`,
  ch,
  romaji,
  speakText: `${ch}. ${speakWord}`,
  sub,
}));

const EN_PHONICS_ITEMS: CurriculumCharItem[] = [
  ["sh", "/ʃ/", "Shadow", "Shadow · ظل"],
  ["ch", "/tʃ/", "Chapter", "Chapter · فصل"],
  ["th", "/θ/", "Think", "Think · يفكّر"],
  ["th", "/ð/", "This", "This · هذا"],
  ["ph", "/f/", "Phone", "Phone · هاتف"],
  ["wh", "/w/", "Where", "Where · أين"],
  ["ee", "/iː/", "Sleep", "Sleep · ينام"],
  ["oo", "/uː/", "Moon", "Moon · قمر"],
  ["ai", "/eɪ/", "Rain", "Rain · مطر"],
  ["tion", "/ʃən/", "Action", "Action · حركة"],
  ["ing", "/ɪŋ/", "Reading", "Reading · قراءة"],
  ["kn", "/n/", "Knight", "Knight · فارس"],
].map(([ch, romaji, speakWord, sub], idx) => ({
  id: `en:p:${idx}`,
  ch,
  romaji,
  speakText: speakWord,
  sub,
}));

const EN_NUMBER_ITEMS: CurriculumCharItem[] = [
  ["1", "One", "One", "أول"],
  ["2", "Two", "Two", "اثنان"],
  ["3", "Three", "Three", "ثلاثة"],
  ["4", "Four", "Four", "أربعة"],
  ["5", "Five", "Five", "خمسة"],
  ["10", "Ten", "Ten", "عشرة"],
  ["20", "Twenty", "Twenty", "عشرون"],
  ["50", "Fifty", "Fifty", "خمسون"],
  ["100", "Hundred", "One hundred", "مئة"],
  ["1st", "First", "First", "الأول"],
  ["2nd", "Second", "Second", "الثاني"],
  ["3rd", "Third", "Third", "الثالث"],
].map(([ch, romaji, speakText, sub], idx) => ({
  id: `en:n:${idx}`,
  ch,
  romaji,
  speakText,
  sub,
}));

const AR_LETTER_ITEMS: CurriculumCharItem[] = [
  ["ا", "ألف", "ا ـا"],
  ["ب", "باء", "بـ ـبـ ـب"],
  ["ت", "تاء", "تـ ـتـ ـت"],
  ["ث", "ثاء", "ثـ ـثـ ـث"],
  ["ج", "جيم", "جـ ـجـ ـج"],
  ["ح", "حاء", "حـ ـحـ ـح"],
  ["خ", "خاء", "خـ ـخـ ـخ"],
  ["د", "دال", "د ـد"],
  ["ذ", "ذال", "ذ ـذ"],
  ["ر", "راء", "ر ـر"],
  ["ز", "زاي", "ز ـز"],
  ["س", "سين", "سـ ـسـ ـس"],
  ["ش", "شين", "شـ ـشـ ـش"],
  ["ص", "صاد", "صـ ـصـ ـص"],
  ["ض", "ضاد", "ضـ ـضـ ـض"],
  ["ط", "طاء", "طـ ـطـ ـط"],
  ["ظ", "ظاء", "ظـ ـظـ ـظ"],
  ["ع", "عين", "عـ ـعـ ـع"],
  ["غ", "غين", "غـ ـغـ ـغ"],
  ["ف", "فاء", "فـ ـفـ ـف"],
  ["ق", "قاف", "قـ ـقـ ـق"],
  ["ك", "كاف", "كـ ـكـ ـك"],
  ["ل", "لام", "لـ ـلـ ـل"],
  ["م", "ميم", "مـ ـمـ ـم"],
  ["ن", "نون", "نـ ـنـ ـن"],
  ["ه", "هاء", "هـ ـهـ ـه"],
  ["و", "واو", "و ـو"],
  ["ي", "ياء", "يـ ـيـ ـي"],
].map(([ch, romaji, sub], idx) => ({
  id: `ar:l:${idx}`,
  ch,
  romaji,
  speakText: romaji,
  sub,
}));

const AR_TASHKEEL_ITEMS: CurriculumCharItem[] = [
  ["بَ", "فتحة (ا قصيرة)", "بَيت", "مثال: بَيت"],
  ["بُ", "ضمة (و قصيرة)", "بُستان", "مثال: بُستان"],
  ["بِ", "كسرة (ي قصيرة)", "بِنت", "مثال: بِنت"],
  ["بْ", "سكون (وقف)", "مَكتَبْ", "مثال: مَكتَبْ"],
  ["باً", "تنوين فتح", "كِتاباً", "مثال: كِتاباً"],
  ["بٌ", "تنوين ضم", "كِتابٌ", "مثال: كِتابٌ"],
  ["بٍ", "تنوين كسر", "كِتابٍ", "مثال: كِتابٍ"],
  ["بّ", "شدّة (تضعيف)", "رَبّي", "مثال: رَبّي"],
  ["با", "مدّ بالألف", "بَاب", "مثال: بَاب"],
  ["بو", "مدّ بالواو", "نُور", "مثال: نُور"],
  ["بي", "مدّ بالياء", "كَبِير", "مثال: كَبِير"],
  ["آ", "ألف ممدودة", "آمال", "مثال: آمال"],
].map(([ch, romaji, speakText, sub], idx) => ({
  id: `ar:t:${idx}`,
  ch,
  romaji,
  speakText,
  sub,
}));

const AR_NUMBER_ITEMS: CurriculumCharItem[] = [
  ["١", "واحد", "واحد"],
  ["٢", "اثنان", "اثنان"],
  ["٣", "ثلاثة", "ثلاثة"],
  ["٤", "أربعة", "أربعة"],
  ["٥", "خمسة", "خمسة"],
  ["٦", "ستة", "ستة"],
  ["٧", "سبعة", "سبعة"],
  ["٨", "ثمانية", "ثمانية"],
  ["٩", "تسعة", "تسعة"],
  ["١٠", "عشرة", "عشرة"],
  ["١٠٠", "مئة", "مئة"],
  ["١٠٠٠", "ألف", "ألف"],
].map(([ch, romaji, speakText], idx) => ({
  id: `ar:n:${idx}`,
  ch,
  romaji,
  speakText,
}));

export const LANGUAGE_CURRICULA: Record<LearnRoomId, RoomCurriculum> = {
  jp: {
    lang: "ja-JP",
    standardLabel: "منهج JLPT N5 التأسيسي",
    scriptGroups: [
      {
        id: "hiragana",
        label: "هيراغانا (46)",
        subtitle:
          "النظام الأساسي لكتابة الكلمات اليابانية والأدوات النحوية — اضغط للاستماع والتثبيت",
        items: HIRAGANA_ITEMS,
      },
      {
        id: "katakana",
        label: "كاتاكانا (46)",
        subtitle: "نظام مستقل لكتابة الأسماء الأجنبية والمؤثرات الصوتية في المانغا والأنمي",
        items: KATAKANA_ITEMS,
      },
      {
        id: "dakuten",
        label: "مركّبات الهيراغانا (58)",
        subtitle: "علامات التنقيط (゛/ ゜) شاملة ぢ و づ مع كامل الـ 33 صوتاً مركّباً",
        items: JP_DAKUTEN_ITEMS,
      },
      {
        id: "katakana_compounds",
        label: "مركّبات الكاتاكانا (58)",
        subtitle: "تقسيم متماثل مع الهيراغانا للأسماء الأجنبية ومؤثرات الأنمي",
        items: JP_KATAKANA_COMPOUND_ITEMS,
      },
      {
        id: "numbers",
        label: "الأرقام (١-١٠٠٠)",
        subtitle: "الأرقام الأساسية بالكانجي والهيراغانا مع النطق القياسي",
        items: JP_NUMBER_ITEMS,
      },
    ],
    sentenceGroups: [
      {
        id: "greetings",
        label: "التعارف والتحيات",
        subtitle: "جمل الترحيب والشكر الأساسية في اليابان",
        items: [
          {
            id: "jp:s:1",
            native: "おはようございます",
            translit: "Ohayou gozaimasu",
            meaning: "صباح الخير (صيغة مهذبة)",
          },
          {
            id: "jp:s:2",
            native: "こんにちは",
            translit: "Konnichiwa",
            meaning: "مرحباً / نهارك سعيد",
          },
          { id: "jp:s:3", native: "こんばんは", translit: "Konbanwa", meaning: "مساء الخير" },
          {
            id: "jp:s:4",
            native: "はじめまして",
            translit: "Hajimemashite",
            meaning: "تشرّفت بلقائك (عند أول تعارف)",
          },
          {
            id: "jp:s:5",
            native: "ありがとうございます",
            translit: "Arigatou gozaimasu",
            meaning: "شكراً جزيلاً",
          },
          { id: "jp:s:6", native: "すみません", translit: "Sumimasen", meaning: "عذراً / لو سمحت" },
        ],
      },
      {
        id: "daily",
        label: "اليومية والأنمي",
        subtitle: "تعبيرات واقعية متكررة في الحياة اليومية والأنمي",
        items: [
          {
            id: "jp:s:7",
            native: "私は学生です",
            translit: "Watashi wa gakusei desu",
            meaning: "أنا طالب",
          },
          {
            id: "jp:s:8",
            native: "アニメが大好きです",
            translit: "Anime ga daisuki desu",
            meaning: "أحب الأنمي كثيراً",
          },
          { id: "jp:s:9", native: "ただいま", translit: "Tadaima", meaning: "لقد عدت إلى المنزل" },
          {
            id: "jp:s:10",
            native: "いただきます",
            translit: "Itadakimasu",
            meaning: "شكراً على الطعام (قبل الأكل)",
          },
          {
            id: "jp:s:11",
            native: "がんばってください",
            translit: "Ganbatte kudasai",
            meaning: "ابذل قصارى جهدك / بالتوفيق",
          },
          { id: "jp:s:12", native: "また明日", translit: "Mata ashita", meaning: "أراك غداً" },
        ],
      },
      {
        id: "questions",
        label: "الاستفهام والطلبات",
        subtitle: "أسئلة N5 الضرورية لفهم الكلام وطلب المساعدة",
        items: [
          {
            id: "jp:s:13",
            native: "お元気ですか",
            translit: "Ogenki desu ka",
            meaning: "كيف حالك؟",
          },
          {
            id: "jp:s:14",
            native: "これは何ですか",
            translit: "Kore wa nan desu ka",
            meaning: "ما هذا؟",
          },
          {
            id: "jp:s:15",
            native: "駅はどこですか",
            translit: "Eki wa doko desu ka",
            meaning: "أين محطة القطار؟",
          },
          { id: "jp:s:16", native: "わかりません", translit: "Wakarimasen", meaning: "لا أفهم" },
          {
            id: "jp:s:17",
            native: "もう一度お願いします",
            translit: "Mou ichido onegaishimasu",
            meaning: "مرة أخرى من فضلك",
          },
        ],
      },
    ],
    dialogues: [
      { who: "أ", native: "お名前は何ですか？", meaning: "ما اسمك؟" },
      { who: "ب", native: "私はアキラです。", meaning: "أنا أكيرا." },
      { who: "أ", native: "よろしくお願いします。", meaning: "تشرفت بمعرفتك." },
      { who: "ب", native: "こちらこそ。", meaning: "وأنا كذلك." },
    ],
    grammarGroups: [
      {
        id: "particles",
        label: "الجسيمات (は/が/を/に/で)",
        subtitle: "العمود الفقري لبناء الجملة اليابانية الصحيحة",
        items: [
          {
            id: "jp:g:1",
            title: "は (wa) — جسيم الموضوع",
            explain: "يحدد الموضوع الذي تتحدث عنه الجملة. يُكتب ها (は) ويُنطق دائماً (wa).",
            example: "私は学生です",
            translit: "Watashi wa gakusei desu",
            meaning: "أنا طالب",
          },
          {
            id: "jp:g:2",
            title: "が (ga) — جسيم الفاعل والتركيز",
            explain:
              "يحدد الفاعل أو الشيء المحبوب والمطلوب مع أفعال وأوصاف مثل すき (يحب) و ある (يوجد).",
            example: "日本語が好きです",
            translit: "Nihongo ga suki desu",
            meaning: "أحب اللغة اليابانية",
          },
          {
            id: "jp:g:3",
            title: "を (o) — جسيم المفعول به",
            explain: "يربط الفعل بالمفعول به المباشر الذي يقع عليه الحدث.",
            example: "漫画を読みます",
            translit: "Manga o yomimasu",
            meaning: "أقرأ المانغا",
          },
          {
            id: "jp:g:4",
            title: "に (ni) — الوجهة والزمن المحدد",
            explain: "يُستخدم لتحديد اتجاه الوصول أو الوقت المحدد (ساعة/يوم) أو مكان الوجود.",
            example: "七時に起きます",
            translit: "Shichi-ji ni okimasu",
            meaning: "أستيقظ في الساعة السابعة",
          },
          {
            id: "jp:g:5",
            title: "で (de) — مكان الحدث والوسيلة",
            explain: "يحدد المكان الذي يقع فيه الفعل أو الأداة/الوسيلة المستخدمة.",
            example: "図書館で勉強します",
            translit: "Toshokan de benkyou shimasu",
            meaning: "أدرس في المكتبة",
          },
          {
            id: "jp:g:6",
            title: "の (no) و か (ka) — الملكية والاستفهام",
            explain: "の تربط بين اسمين للملكية، بينما تأتي か في آخر الجملة لتحويلها إلى سؤال.",
            example: "これは私の本ですか",
            translit: "Kore wa watashi no hon desu ka",
            meaning: "هل هذا كتابي؟",
          },
        ],
      },
      {
        id: "pronouns",
        label: "الضمائر والإشارة",
        subtitle: "ضمائر الأشخاص وأسماء الإشارة للمكان والشيء",
        items: [
          {
            id: "jp:g:7",
            title: "الضمائر الشخصية الأساسية",
            explain:
              "私 (watashi = أنا)، あなた (anata = أنت)، 彼 (kare = هو)، 彼女 (kanojo = هي).",
            example: "彼は友達です",
            translit: "Kare wa tomodachi desu",
            meaning: "هو صديقي",
          },
          {
            id: "jp:g:8",
            title: "أسماء الإشارة: これ / それ / あれ",
            explain: "これ للقريب من المتكلم، それ للقريب من المستمع، あれ للبعيد عن كليهما.",
            example: "それは新しい漫画です",
            translit: "Sore wa atarashii manga desu",
            meaning: "تلك مانغا جديدة",
          },
          {
            id: "jp:g:9",
            title: "المكان: ここ / そこ / あそこ",
            explain: "تُستخدم للإشارة إلى المكان (هنا، هناك، هناك بعيداً).",
            example: "ここは静かです",
            translit: "Koko wa shizuka desu",
            meaning: "المكان هنا هادئ",
          },
        ],
      },
      {
        id: "verbs",
        label: "الأفعال والأزمنة",
        subtitle: "تصريفات الحاضر والماضي والنفي بصيغة الاحترام",
        items: [
          {
            id: "jp:g:10",
            title: "الحاضر والمستقبل المهذب (～ます)",
            explain: "تُستخدم صيغة -masu للأحداث المعتادة أو المستقبلية بأسلوب مهذب.",
            example: "毎日日本語を話します",
            translit: "Mainichi nihongo o hanashimasu",
            meaning: "أتحدث اليابانية كل يوم",
          },
          {
            id: "jp:g:11",
            title: "النفي المهذب (～ません)",
            explain: "لتحويل الفعل المهذب إلى النفي نستبدل ます بـ ません.",
            example: "今日は行きません",
            translit: "Kyou wa ikimasen",
            meaning: "لن أذهب اليوم",
          },
          {
            id: "jp:g:12",
            title: "الماضي المهذب (～ました)",
            explain: "للتعبير عن فعل حدث وانتهى في الماضي نستبدل ます بـ ました.",
            example: "昨日アニメを見ました",
            translit: "Kinou anime o mimashita",
            meaning: "شاهدت الأنمي بالأمس",
          },
        ],
      },
    ],
  },

  en: {
    lang: "en-US",
    standardLabel: "منهج CEFR A1-A2 التأسيسي",
    scriptGroups: [
      {
        id: "alphabet",
        label: "الأبجدية (26)",
        subtitle: "الحروف الإنجليزية كاملة مع الرمز الصوتي وكلمة مثال — اضغط للاستماع",
        items: EN_ALPHABET_ITEMS,
      },
      {
        id: "phonics",
        label: "الصوتيات المركّبة",
        subtitle: "التركيبات الصوتية التي يتغيّر نطقها عند اجتماع حرفين أو أكثر",
        items: EN_PHONICS_ITEMS,
      },
      {
        id: "numbers",
        label: "الأرقام والترتيب",
        subtitle: "الأعداد الأساسية والأعداد الترتيبية المستخدمة في التاريخ والوقت",
        items: EN_NUMBER_ITEMS,
      },
    ],
    sentenceGroups: [
      {
        id: "greetings",
        label: "التعارف والتحيات",
        subtitle: "عبارات البدء والترحيب اليومية",
        items: [
          { id: "en:s:1", native: "Nice to meet you.", meaning: "تشرّفت بلقائك." },
          { id: "en:s:2", native: "How are you doing today?", meaning: "كيف حالك اليوم؟" },
          { id: "en:s:3", native: "What is your name?", meaning: "ما اسمك؟" },
          { id: "en:s:4", native: "Where are you from?", meaning: "من أين أنت؟" },
          { id: "en:s:5", native: "Have a wonderful day!", meaning: "أتمنى لك يوماً رائعاً!" },
        ],
      },
      {
        id: "daily",
        label: "المحادثة اليومية",
        subtitle: "عبارات الفهم والطلب والتواصل الواضح",
        items: [
          {
            id: "en:s:6",
            native: "Could you repeat that, please?",
            meaning: "هل يمكنك الإعادة من فضلك؟",
          },
          { id: "en:s:7", native: "I don't understand this word.", meaning: "لا أفهم هذه الكلمة." },
          { id: "en:s:8", native: "What time does it start?", meaning: "في أي ساعة يبدأ؟" },
          {
            id: "en:s:9",
            native: "I am practicing English every day.",
            meaning: "أتدرب على الإنجليزية كل يوم.",
          },
          { id: "en:s:10", native: "See you tomorrow morning!", meaning: "أراك صباح الغد!" },
        ],
      },
      {
        id: "anime",
        label: "السفر والأنمي",
        subtitle: "عبارات لمناقشة الأنمي والرحلات مع الأصدقاء",
        items: [
          {
            id: "en:s:11",
            native: "What's your favorite anime series?",
            meaning: "ما هي سلسلة الأنمي المفضلة لديك؟",
          },
          {
            id: "en:s:12",
            native: "The plot twist was incredible!",
            meaning: "التحول في الحبكة كان مذهلاً!",
          },
          {
            id: "en:s:13",
            native: "I prefer subtitles over dubbing.",
            meaning: "أفضّل الترجمة النصية على الدبلجة.",
          },
          {
            id: "en:s:14",
            native: "Let's read the new chapter together.",
            meaning: "لنقرأ الفصل الجديد معاً.",
          },
          {
            id: "en:s:15",
            native: "Excuse me, how do I get to the station?",
            meaning: "عذراً، كيف أصل إلى المحطة؟",
          },
        ],
      },
    ],
    dialogues: [
      {
        who: "A",
        native: "Hey! Did you watch the new episode?",
        meaning: "هل شاهدت الحلقة الجديدة؟",
      },
      {
        who: "B",
        native: "Yes! The animation was breathtaking.",
        meaning: "نعم! التحريك كان مذهلاً.",
      },
      {
        who: "A",
        native: "I can't wait for next week!",
        meaning: "لا أطيق الانتظار للأسبوع القادم!",
      },
      {
        who: "B",
        native: "Me neither. Let's share our theories.",
        meaning: "ولا أنا. لنشارك نظرياتنا.",
      },
    ],
    grammarGroups: [
      {
        id: "pronouns",
        label: "الضمائر وحروف الجر",
        subtitle: "استخدام الضمائر وأشهر حروف الجر للمكان والزمن",
        items: [
          {
            id: "en:g:1",
            title: "Subject & Object Pronouns — ضمائر الفاعل والمفعول",
            explain:
              "الفاعل: I, You, He, She, It, We, They. المفعول: me, you, him, her, it, us, them.",
            example: "She told him about the movie.",
            meaning: "أخبرتْهُ عن الفيلم.",
          },
          {
            id: "en:g:2",
            title: "Possessive Adjectives — صفات الملكية",
            explain: "تأتي قبل الاسم لتحديد المالك: my, your, his, her, its, our, their.",
            example: "That is my favorite manga volume.",
            meaning: "ذاك هو مجلد المانغا المفضل لدي.",
          },
          {
            id: "en:g:3",
            title: "Prepositions: in / on / at — حروف الجر الأساسية",
            explain: "in للشهور والأماكن المغلقة، on للأيام والأسطح، at للساعات والنقاط المحددة.",
            example: "We meet at 7 PM on Friday in the café.",
            meaning: "نلتقي الساعة السابعة مساءً يوم الجمعة في المقهى.",
          },
        ],
      },
      {
        id: "tenses",
        label: "الأزمنة الأساسية",
        subtitle: "الحاضر البسيط والمستمر والماضي والمستقبل",
        items: [
          {
            id: "en:g:4",
            title: "Present Simple — المضارع البسيط",
            explain: "للعادات والحقائق. نضيف -s أو -es للفعل مع (He / She / It).",
            example: "He watches anime every evening.",
            meaning: "يشاهد الأنمي كل مساء.",
          },
          {
            id: "en:g:5",
            title: "Present Continuous — المضارع المستمر",
            explain: "am / is / are + verb-ing للتعبير عن حدث يقع الآن في هذه اللحظة.",
            example: "I am studying Japanese grammar now.",
            meaning: "أدرس قواعد اليابانية الآن.",
          },
          {
            id: "en:g:6",
            title: "Past Simple & Future — الماضي والمستقبل",
            explain: "الماضي بإضافة -ed (أو تصريف شاذ مثل went/saw)، والمستقبل بـ will + المصدر.",
            example: "I finished the book yesterday, and I will start the sequel tomorrow.",
            meaning: "أنهيت الكتاب بالأمس، وسأبدأ الجزء التالي غداً.",
          },
        ],
      },
      {
        id: "articles",
        label: "التعريف والمقارنة",
        subtitle: "أدوات التعريف والتنكير وصيغ المقارنة",
        items: [
          {
            id: "en:g:7",
            title: "Articles: a / an / the",
            explain: "a قبل صوت ساكن، an قبل صوت علة (a, e, i, o, u)، و the للشيء المحدد المعروف.",
            example: "I bought an old comic. The art is stunning.",
            meaning: "اشتريتُ قصة مصوّرة قديمة. الرسم مذهل.",
          },
          {
            id: "en:g:8",
            title: "Comparatives & Superlatives — المقارنة والتفضيل",
            explain:
              "للصفات القصيرة نضيف -er / -est، وللطويلة more / most (والشاذه: better / best).",
            example: "This arc is much better than the previous one.",
            meaning: "هذا الآرك أفضل بكثير من السابق.",
          },
        ],
      },
    ],
  },

  ar: {
    lang: "ar-SA",
    standardLabel: "التأسيس في اللغة العربية الفصحى",
    scriptGroups: [
      {
        id: "letters",
        label: "الحروف وأشكالها (28)",
        subtitle: "أبجدية العربية الكاملة مع شكل الحرف في أول ووسط وآخر الكلمة",
        items: AR_LETTER_ITEMS,
      },
      {
        id: "tashkeel",
        label: "الحركات والتنوين والشّدة",
        subtitle: "الفتحة والضمة والكسرة والسكون والتنوين والمدود بأمثلة ناطقة",
        items: AR_TASHKEEL_ITEMS,
      },
      {
        id: "numbers",
        label: "الأرقام العربية",
        subtitle: "الأرقام الأساسية ونطقها الفصيح",
        items: AR_NUMBER_ITEMS,
      },
    ],
    sentenceGroups: [
      {
        id: "greetings",
        label: "التحية والترحيب",
        subtitle: "عبارات الترحيب واللباقة في الفصحى",
        items: [
          { id: "ar:s:1", native: "السلام عليكم ورحمة الله وبركاته.", meaning: "التحية الكاملة." },
          { id: "ar:s:2", native: "أهلاً وسهلاً بك في رحاب العربية.", meaning: "ترحيب دافئ." },
          { id: "ar:s:3", native: "تشرّفت بلقائك ومعرفتك.", meaning: "سرور بالتعارف." },
          { id: "ar:s:4", native: "شكراً جزيلاً على حسن تعاونك.", meaning: "امتنان وتقدير." },
          { id: "ar:s:5", native: "إلى اللقاء في موعد قريب.", meaning: "وداع مهذّب." },
        ],
      },
      {
        id: "daily",
        label: "التعابير والحوار",
        subtitle: "تراكيب عملية للتعبير اليومي الواضح",
        items: [
          { id: "ar:s:6", native: "كيف أمضيت يومك اليوم؟", meaning: "سؤال عن الحال واليوم." },
          {
            id: "ar:s:7",
            native: "أحبّ قراءة الكتب والمانغا المترجمة.",
            meaning: "تعبير عن الهواية.",
          },
          { id: "ar:s:8", native: "هل يمكنك توضيح هذه القاعدة من فضلك؟", meaning: "طلب شرح بأدب." },
          {
            id: "ar:s:9",
            native: "أحرص على تعلّم مفردات جديدة كل صباح.",
            meaning: "حديث عن العادة اليومية.",
          },
        ],
      },
      {
        id: "wisdom",
        label: "البلاغة والحكم",
        subtitle: "أمثال وحكم عربية فصيحة تعزّز الثروة اللغوية",
        items: [
          { id: "ar:s:10", native: "العلم نور والجهل ظلام.", meaning: "حكمة في قيمة المعرفة." },
          { id: "ar:s:11", native: "من جدّ وجد، ومن زرع حصد.", meaning: "مثل في أثر الاجتهاد." },
          { id: "ar:s:12", native: "خير الكلام ما قلّ ودلّ.", meaning: "مبدأ البلاغة والإيجاز." },
          {
            id: "ar:s:13",
            native: "اللغة العربية بحر واسع الدُّرَر.",
            meaning: "تشبيه في جمال العربية.",
          },
        ],
      },
    ],
    dialogues: [
      { who: "أ", native: "ما أكثر ما يعجبك في القصص المصوّرة؟", meaning: "سؤال عن الاهتمام." },
      { who: "ب", native: "تجذبني الحبكة المتماسكة وتطور الشخصيات.", meaning: "إجابة مركّزة." },
      { who: "أ", native: "هل تفضّل القراءة بالفصحى أم باليابانية؟", meaning: "متابعة الحوار." },
      {
        who: "ب",
        native: "أستمتع بالفصحى السليمة وأتدرّب على اليابانية أيضاً.",
        meaning: "ختام متوازن.",
      },
    ],
    grammarGroups: [
      {
        id: "pronouns",
        label: "الضمائر وحروف الجر",
        subtitle: "ضمائر الرفع المنفصلة وحروف الجر الأساسية",
        items: [
          {
            id: "ar:g:1",
            title: "ضمائر المتكلم والمخاطب والغائب",
            explain:
              "المتكلم: أنا، نحن. المخاطب: أنتَ، أنتِ، أنتما، أنتم، أنتنّ. الغائب: هو، هي، هما، هم، هنّ.",
            example: "نحنُ نتعلّمُ اللغةَ العربيةَ بشغفٍ.",
            meaning: "ضمير رفع منفصل للمتكلمين بصيغة الجمع.",
          },
          {
            id: "ar:g:2",
            title: "حروف الجر وعملها",
            explain:
              "تجرّ الاسم الذي يليها بالكسرة غالباً: مِن، إلى، عن، على، في، الباء، الكاف، اللام.",
            example: "سافرَ الطالبُ إلى المدينةِ في الصباحِ.",
            meaning: "المدينةِ و الصباحِ اسمان مجروران بحرف الجر.",
          },
        ],
      },
      {
        id: "nominal",
        label: "الجملة الاسمية والنواسخ",
        subtitle: "أركان الجملة الاسمية وتأثير كان وإنّ عليها",
        items: [
          {
            id: "ar:g:3",
            title: "المبتدأ والخبر",
            explain: "الجملة الاسمية تبدأ باسم مرفوع (المبتدأ) ويتمّم المعنى اسم مرفوع (الخبر).",
            example: "الطالبُ مجتهدٌ في دروسِهِ.",
            meaning: "الطالبُ: مبتدأ مرفوع، مجتهدٌ: خبر مرفوع.",
          },
          {
            id: "ar:g:4",
            title: "كان وأخواتها",
            explain:
              "أفعال ناسخة تدخل على الجملة الاسمية فترفع المبتدأ ويُسمى اسمها، وتنصب الخبر ويُسمى خبرها.",
            example: "كان الجوُّ لطيفاً طوالَ اليومِ.",
            meaning: "الجوُّ: اسم كان مرفوع، لطيفاً: خبر كان منصوب.",
          },
          {
            id: "ar:g:5",
            title: "إنّ وأخواتها",
            explain: "حروف ناسخة تنصب المبتدأ ويُسمى اسمها، وترفع الخبر ويُسمى خبرها.",
            example: "إنّ الصبرَ مفتاحُ الفرجِ.",
            meaning: "الصبرَ: اسم إنّ منصوب، مفتاحُ: خبر إنّ مرفوع.",
          },
        ],
      },
      {
        id: "verbal",
        label: "الجملة الفعلية والأزمنة",
        subtitle: "الماضي والمضارع والأمر وأركان الجملة الفعلية",
        items: [
          {
            id: "ar:g:6",
            title: "الفعل الماضي والمضارع والأمر",
            explain: "الماضي يدل على حدث انتهى، والمضارع على حدث مستمر، والأمر على طلب تنفيذ فعل.",
            example: "قرأَ أحمدُ القصةَ ثم يكتبُ ملخصاً.",
            meaning: "قرأَ: فعل ماضٍ، يكتبُ: فعل مضارع مرفوع.",
          },
          {
            id: "ar:g:7",
            title: "الفاعل والمفعول به",
            explain:
              "الفاعل هو من قام بالفعل ويكون مرفوعاً، والمفعول به من وقع عليه الفعل ويكون منصوباً.",
            example: "رسمَ الفنانُ لوحةً بديعةً.",
            meaning: "الفنانُ: فاعل مرفوع بالضمة، لوحةً: مفعول به منصوب.",
          },
        ],
      },
    ],
  },
};

export function getRoomCurriculumTotals(roomId: LearnRoomId): RoomCurriculumTotals {
  const c = LANGUAGE_CURRICULA[roomId];
  const primaryScriptIds = c.scriptGroups[0]?.items.map((item) => item.id) ?? [];
  const secondaryScriptIds = c.scriptGroups
    .slice(1)
    .flatMap((group) => group.items.map((item) => item.id));
  const sentenceIds = c.sentenceGroups.flatMap((group) => group.items.map((item) => item.id));
  const grammarIds = c.grammarGroups.flatMap((group) => group.items.map((item) => item.id));

  return {
    primaryScriptIds,
    secondaryScriptIds,
    sentenceIds,
    grammarIds,
  };
}

export function getLocalizedRoomCurriculum(roomId: LearnRoomId, locale: Locale): RoomCurriculum {
  const base = LANGUAGE_CURRICULA[roomId];
  return locale === "en" ? applyEnglishCurriculum(roomId, base) : base;
}
