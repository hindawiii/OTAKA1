import type { PitchContourSpec } from "./jp-pitch";

export interface ShadowingLine {
  id: string;
  speaker: "A" | "B";
  speakerNameAr: string;
  speakerNameEn: string;
  jp: string;
  romaji: string;
  ar: string;
  en: string;
  focusWord: string;
  focusPitch: PitchContourSpec;
}

export interface ShadowingScene {
  id: string;
  jpTitle: string;
  titleAr: string;
  titleEn: string;
  contextAr: string;
  contextEn: string;
  lines: readonly ShadowingLine[];
}

export const JP_SHADOWING_SCENES: readonly ShadowingScene[] = [
  {
    id: "intro",
    jpTitle: "はじめまして",
    titleAr: "التعارف الأول",
    titleEn: "First Introduction",
    contextAr: "حوار مهذب بين طالبَين عند التعارف في النادي المدرسي.",
    contextEn: "A polite introduction between two students at the school club.",
    lines: [
      {
        id: "jp:sh:intro:1",
        speaker: "A",
        speakerNameAr: "أكيرا",
        speakerNameEn: "Akira",
        jp: "はじめまして。わたしはアキラです。",
        romaji: "Hajimemashite. Watashi wa Akira desu.",
        ar: "تشرّفت بلقائك. أنا أكيرا.",
        en: "Nice to meet you. I am Akira.",
        focusWord: "はじめまして",
        focusPitch: { reading: "はじめまして", dropAfterMora: 4 },
      },
      {
        id: "jp:sh:intro:2",
        speaker: "B",
        speakerNameAr: "سورا",
        speakerNameEn: "Sora",
        jp: "はじめまして、ソラです。がくせいですか。",
        romaji: "Hajimemashite, Sora desu. Gakusei desu ka.",
        ar: "تشرفت بك، أنا سورا. هل أنت طالب؟",
        en: "Nice to meet you, I am Sora. Are you a student?",
        focusWord: "がくせい",
        focusPitch: { reading: "がくせい", dropAfterMora: 0 },
      },
      {
        id: "jp:sh:intro:3",
        speaker: "A",
        speakerNameAr: "أكيرا",
        speakerNameEn: "Akira",
        jp: "はい、にほんごをべんきょうしています。",
        romaji: "Hai, nihongo o benkyō shite imasu.",
        ar: "نعم، أنا أدرس اللغة اليابانية.",
        en: "Yes, I am studying Japanese.",
        focusWord: "にほんご",
        focusPitch: { reading: "にほんご", dropAfterMora: 0 },
      },
      {
        id: "jp:sh:intro:4",
        speaker: "B",
        speakerNameAr: "سورا",
        speakerNameEn: "Sora",
        jp: "すごいですね。よろしくおねがいします。",
        romaji: "Sugoi desu ne. Yoroshiku onegaishimasu.",
        ar: "هذا رائع! يسعدني التعاون معك.",
        en: "That is great! Please treat me kindly.",
        focusWord: "すごい",
        focusPitch: { reading: "すごい", dropAfterMora: 2 },
      },
    ],
  },
  {
    id: "cafe",
    jpTitle: "カフェで注文",
    titleAr: "الطلب في المقهى",
    titleEn: "Ordering at a Café",
    contextAr: "طلب مشروب بلباقة وتحديد إن كنت ستشربه داخل المقهى.",
    contextEn: "Ordering a drink politely and answering dine-in questions.",
    lines: [
      {
        id: "jp:sh:cafe:1",
        speaker: "A",
        speakerNameAr: "الموظفة",
        speakerNameEn: "Staff",
        jp: "いらっしゃいませ。ごちゅうもんは？",
        romaji: "Irasshaimase. Gochūmon wa?",
        ar: "أهلاً وسهلاً! ماذا تودّ أن تطلب؟",
        en: "Welcome! What would you like to order?",
        focusWord: "ちゅうもん",
        focusPitch: { reading: "ちゅうもん", dropAfterMora: 0 },
      },
      {
        id: "jp:sh:cafe:2",
        speaker: "B",
        speakerNameAr: "الزبون",
        speakerNameEn: "Guest",
        jp: "まっちゃラテをひとつおねがいします。",
        romaji: "Matcha rate o hitotsu onegaishimasu.",
        ar: "ماتشا لاتيه واحد من فضلك.",
        en: "One matcha latte, please.",
        focusWord: "ひとつ",
        focusPitch: { reading: "ひとつ", dropAfterMora: 2 },
      },
      {
        id: "jp:sh:cafe:3",
        speaker: "A",
        speakerNameAr: "الموظفة",
        speakerNameEn: "Staff",
        jp: "こちらでおのみになりますか。",
        romaji: "Kochira de onomi ni narimasu ka.",
        ar: "هل ستتناوله هنا في المقهى؟",
        en: "Will you have it here?",
        focusWord: "こちら",
        focusPitch: { reading: "こちら", dropAfterMora: 0 },
      },
      {
        id: "jp:sh:cafe:4",
        speaker: "B",
        speakerNameAr: "الزبون",
        speakerNameEn: "Guest",
        jp: "はい、ここでいただきます。ありがとう。",
        romaji: "Hai, koko de itadakimasu. Arigatō.",
        ar: "نعم، هنا من فضلك. شكراً لك.",
        en: "Yes, here please. Thank you.",
        focusWord: "ありがとう",
        focusPitch: { reading: "ありがとう", dropAfterMora: 2 },
      },
    ],
  },
  {
    id: "station",
    jpTitle: "駅への道",
    titleAr: "السؤال عن المحطة",
    titleEn: "Asking Directions",
    contextAr: "طلب الإرشاد إلى محطة القطار وفهم الاتجاهات الأساسية.",
    contextEn: "Asking politely for directions to the nearest train station.",
    lines: [
      {
        id: "jp:sh:station:1",
        speaker: "A",
        speakerNameAr: "رين",
        speakerNameEn: "Ren",
        jp: "すみません、えきはどこですか。",
        romaji: "Sumimasen, eki wa doko desu ka.",
        ar: "عذراً، أين محطة القطار؟",
        en: "Excuse me, where is the station?",
        focusWord: "えき",
        focusPitch: { reading: "えき", dropAfterMora: 1 },
      },
      {
        id: "jp:sh:station:2",
        speaker: "B",
        speakerNameAr: "المارّ",
        speakerNameEn: "Local",
        jp: "まっすぐいって、みぎにまがってください。",
        romaji: "Massugu itte, migi ni magatte kudasai.",
        ar: "امشِ للأمام مباشرة ثم انعطف يميناً.",
        en: "Go straight and turn right.",
        focusWord: "みぎ",
        focusPitch: { reading: "みぎ", dropAfterMora: 0 },
      },
      {
        id: "jp:sh:station:3",
        speaker: "A",
        speakerNameAr: "رين",
        speakerNameEn: "Ren",
        jp: "としょかんのまえにありますか。",
        romaji: "Toshokan no mae ni arimasu ka.",
        ar: "هل هي أمام المكتبة؟",
        en: "Is it in front of the library?",
        focusWord: "としょかん",
        focusPitch: { reading: "としょかん", dropAfterMora: 2 },
      },
      {
        id: "jp:sh:station:4",
        speaker: "B",
        speakerNameAr: "المارّ",
        speakerNameEn: "Local",
        jp: "はい、あるいてごふんぐらいですよ。",
        romaji: "Hai, aruite go-fun gurai desu yo.",
        ar: "نعم، تبعد حوالي خمس دقائق مشياً.",
        en: "Yes, it is about a five-minute walk.",
        focusWord: "ごふん",
        focusPitch: { reading: "ごふん", dropAfterMora: 1 },
      },
    ],
  },
  {
    id: "anime_talk",
    jpTitle: "アニメの話",
    titleAr: "حديث عن الأنمي",
    titleEn: "Talking About Anime",
    contextAr: "محادثة ودّية حول التوصيات ومشاهدة الأنمي.",
    contextEn: "A friendly chat about watching and recommending anime.",
    lines: [
      {
        id: "jp:sh:anime:1",
        speaker: "A",
        speakerNameAr: "هيكاري",
        speakerNameEn: "Hikari",
        jp: "どんなアニメがいちばんすきですか。",
        romaji: "Donna anime ga ichiban suki desu ka.",
        ar: "أي نوع أنمي تحب أكثر؟",
        en: "What kind of anime do you like most?",
        focusWord: "すき",
        focusPitch: { reading: "すき", dropAfterMora: 2 },
      },
      {
        id: "jp:sh:anime:2",
        speaker: "B",
        speakerNameAr: "يوتا",
        speakerNameEn: "Yuta",
        jp: "たのしいぼうけんのアニメがすきです。",
        romaji: "Tanoshii bōken no anime ga suki desu.",
        ar: "أحب أنميات المغامرات الممتعة.",
        en: "I like fun adventure anime.",
        focusWord: "たのしい",
        focusPitch: { reading: "たのしい", dropAfterMora: 3 },
      },
      {
        id: "jp:sh:anime:3",
        speaker: "A",
        speakerNameAr: "هيكاري",
        speakerNameEn: "Hikari",
        jp: "なるほど！こんしゅういっしょにみましょう。",
        romaji: "Naruhodo! Konshū issho ni mimashō.",
        ar: "فهمت! لنشاهد معاً هذا الأسبوع.",
        en: "I see! Let's watch together this week.",
        focusWord: "なるほど",
        focusPitch: { reading: "なるほど", dropAfterMora: 0 },
      },
      {
        id: "jp:sh:anime:4",
        speaker: "B",
        speakerNameAr: "يوتا",
        speakerNameEn: "Yuta",
        jp: "いいね！あきらめないでがんばろう。",
        romaji: "Ii ne! Akiramenaide ganbarō.",
        ar: "فكرة رائعة! لنبذل جهدنا دون استسلام.",
        en: "Sounds great! Let's give it our best.",
        focusWord: "いい",
        focusPitch: { reading: "いい", dropAfterMora: 1 },
      },
    ],
  },
];

export function getAllShadowingLineIds(): string[] {
  return JP_SHADOWING_SCENES.flatMap((s) => s.lines.map((l) => l.id));
}
