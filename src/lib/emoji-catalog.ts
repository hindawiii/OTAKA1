import type { Locale } from "./i18n/types";

export type EmojiEntry = {
  char: string;
  tags: string;
};

export type EmojiCategory = {
  id: string;
  label: string;
  labelEn: string;
  icon: string;
  items: EmojiEntry[];
};

export const EMOJI_CATEGORIES: EmojiCategory[] = [
  {
    id: "faces",
    label: "الوجوه",
    labelEn: "Faces",
    icon: "😊",
    items: [
      { char: "😀", tags: "سعيد ابتسامة فرح smile happy" },
      { char: "😃", tags: "فرح مبتسم glad" },
      { char: "😄", tags: "سعادة ضحكة laugh" },
      { char: "😁", tags: "حماس ابتسامة عريضة grin" },
      { char: "😆", tags: "ضحك haha" },
      { char: "😅", tags: "حرج ضحك توتر sweat" },
      { char: "😂", tags: "ضحك دموع نكتة lol" },
      { char: "🤣", tags: "ضحك هستيري rofl" },
      { char: "😊", tags: "لطيف خجل ابتسامة blush" },
      { char: "😇", tags: "بريء ملاك angel" },
      { char: "🙂", tags: "هادئ عادي ok" },
      { char: "😉", tags: "غمزة مزاح wink" },
      { char: "😌", tags: "راحة طمأنينة calm" },
      { char: "😍", tags: "حب إعجاب قلوب love" },
      { char: "🥰", tags: "مودة حنان adore" },
      { char: "😘", tags: "قبلة حب kiss" },
      { char: "😋", tags: "لذيذ طعام yum" },
      { char: "😜", tags: "مشاكس مرح playful" },
      { char: "🤪", tags: "مجنون مرح silly" },
      { char: "🤩", tags: "انبهار نجم رائع star wow" },
      { char: "🥳", tags: "حفلة عيد مبروك party" },
      { char: "😏", tags: "مكر ثقة smirk" },
      { char: "😎", tags: "فخامة نظارة كول cool" },
      { char: "🤓", tags: "ذكي دراسة أوتاكو nerd" },
      { char: "🤔", tags: "تفكير سؤال حيرة think" },
      { char: "🤫", tags: "سر هدوء صمت shh" },
      { char: "🤭", tags: "خجل ضحكة خفيفة oops" },
      { char: "😮", tags: "صدمة مفاجأة wow" },
      { char: "😲", tags: "ذهول دهشة shocked" },
      { char: "😳", tags: "خجل إحراج flushed" },
      { char: "🥺", tags: "ترجي لطافة براءة please" },
      { char: "😢", tags: "حزن دمعة زعل sad" },
      { char: "😭", tags: "بكاء حزن شديد مؤثر cry" },
      { char: "😤", tags: "غضب تحدي إصرار hmph" },
      { char: "😠", tags: "غاضب زعلان angry" },
      { char: "🤯", tags: "انفجار ذهن صدمة mindblown" },
      { char: "😴", tags: "نوم تعب نعاس sleep" },
      { char: "😵", tags: "دوار إرهاق dizzy" },
      { char: "🫠", tags: "ذوبان إحراج melt" },
      { char: "🫡", tags: "تحية احترام احترافي salute" },
    ],
  },
  {
    id: "hearts",
    label: "المشاعر",
    labelEn: "Moods",
    icon: "❤️",
    items: [
      { char: "❤️", tags: "قلب أحمر حب عشق heart love" },
      { char: "🩷", tags: "قلب وردي لطيف pink" },
      { char: "🧡", tags: "قلب برتقالي دافئ orange" },
      { char: "💛", tags: "قلب أصفر صداقة شمس yellow" },
      { char: "💚", tags: "قلب أخضر أمل green" },
      { char: "🩵", tags: "قلب سماوي هادئ cyan" },
      { char: "💙", tags: "قلب أزرق ثقة blue" },
      { char: "💜", tags: "قلب بنفسجي فخامة purple" },
      { char: "🖤", tags: "قلب أسود فخم black" },
      { char: "🤍", tags: "قلب أبيض نقاء white" },
      { char: "💖", tags: "قلب لامع سعادة sparkle" },
      { char: "💗", tags: "قلب نابض شوق pulse" },
      { char: "💓", tags: "نبض قلب حب beat" },
      { char: "💞", tags: "قلوب متبادلة حب" },
      { char: "💕", tags: "قلبان مودة two" },
      { char: "💘", tags: "سهم حب إعجاب cupid" },
      { char: "💝", tags: "هدية قلب مفاجأة gift" },
      { char: "❤️‍🔥", tags: "قلب مشتعل شغف حماس fire" },
      { char: "🫶", tags: "يد قلب دعم محبة hands" },
      { char: "🤝", tags: "مصافحة اتفاق صداقة deal" },
      { char: "🫂", tags: "عناق مواساة دعم hug" },
      { char: "💯", tags: "ممتاز مئة بالمائة كامل 100" },
      { char: "💢", tags: "غضب أنمي انفعال anime" },
      { char: "💥", tags: "انفجار طاقة أكشن boom" },
      { char: "💫", tags: "نجوم دوار بريق star" },
      { char: "💦", tags: "قطرات تعب أنمي sweat" },
      { char: "💨", tags: "سرعة هروب رياح dash" },
      { char: "💤", tags: "نوم استرخاء zzz" },
      { char: "💭", tags: "فكرة حلم تفكير thought" },
      { char: "💬", tags: "رسالة محادثة نص chat" },
      { char: "✨", tags: "بريق لمعان جمال سحر sparkle" },
      { char: "🔥", tags: "نار حماس أسطوري نارى fire lit" },
    ],
  },
  {
    id: "gestures",
    label: "الإيماءات",
    labelEn: "Gestures",
    icon: "👍",
    items: [
      { char: "👍", tags: "لايك موافق ممتاز تمام thumbs up" },
      { char: "👎", tags: "رفض غير موافق dislike" },
      { char: "👌", tags: "مضبوط مثالي تمام ok" },
      { char: "✌️", tags: "نصر سلام فوز peace" },
      { char: "🤞", tags: "أمل حظ تمني luck" },
      { char: "🫰", tags: "قلب يد كوري لطيف snap" },
      { char: "🤟", tags: "حب روك إشارة rock" },
      { char: "🤙", tags: "اتصال تمام شاكا call" },
      { char: "👋", tags: "سلام مرحبا وداع hello bye" },
      { char: "✋", tags: "توقف يد كف stop" },
      { char: "👏", tags: "تصفيق تشجيع برافو clap" },
      { char: "🙌", tags: "احتفال فوز حماس yay" },
      { char: "🙏", tags: "شكرا رجاء دعاء أمين thanks" },
      { char: "💪", tags: "قوة عضلة بطل حماس strong" },
      { char: "👆", tags: "فوق أعلى إشارة up" },
      { char: "👇", tags: "تحت أسفل down" },
      { char: "👈", tags: "يسار إشارة left" },
      { char: "👉", tags: "يمين إشارة right" },
      { char: "✍️", tags: "كتابة تأليف تدوين write" },
      { char: "👀", tags: "عيون متابعة ترقب نظر eyes" },
      { char: "🧠", tags: "ذكاء عبقري عقل brain" },
      { char: "👑", tags: "تاج ملك أسطورة قمة crown" },
    ],
  },
  {
    id: "anime",
    label: "الأنمي",
    labelEn: "Anime",
    icon: "🌸",
    items: [
      { char: "🌸", tags: "ساكورا زهرة ربيع أنمي sakura anime" },
      { char: "🌺", tags: "وردة جمال طبيعة flower" },
      { char: "🌹", tags: "وردة حمراء رومانسية rose" },
      { char: "🌙", tags: "قمر ليل سهر هلال moon" },
      { char: "⭐", tags: "نجمة تقييم تميز star" },
      { char: "🌟", tags: "نجمة ساطعة تألق glow" },
      { char: "⚡", tags: "برق سرعة طاقة صاعقة lightning" },
      { char: "🌊", tags: "موجة بحر هادئ قتال تنفس الماء wave" },
      { char: "❄️", tags: "ثلج برد جليد ice" },
      { char: "🌈", tags: "قوس قزح ألوان أمل rainbow" },
      { char: "☄️", tags: "نيزك مذنب أمنية يور نيم comet" },
      { char: "⛩️", tags: "معبد يابان بوابة توري shrine japan" },
      { char: "🏯", tags: "قلعة يابانية ساموراي castle" },
      { char: "🥷", tags: "نينجا شينوبي ناروتو خفي ninja" },
      { char: "⚔️", tags: "سيف قتال معركة كاتانا سيوف sword" },
      { char: "🛡️", tags: "درع حماية دفاع shield" },
      { char: "🪄", tags: "سحر عصا فانتازيا magic" },
      { char: "🔮", tags: "توقع سحر مستقبل crystal" },
      { char: "🎭", tags: "دراما قناع تمثيل قصة mask" },
      { char: "🦊", tags: "ثعلب كيوبي لطيف fox" },
      { char: "🐱", tags: "قطة نيكو لطيف cat neko" },
      { char: "🐉", tags: "تنين قوة أسطوري dragon" },
      { char: "🦋", tags: "فراشة أمل شينوبو butterfly" },
      { char: "🍣", tags: "سوشي يابان طعام أكل sushi" },
      { char: "🍜", tags: "رامن نودلز ناروتو طعام ramen" },
      { char: "🍡", tags: "دانغو حلوى يابانية dango" },
      { char: "🍙", tags: "أونيجيري أرز ياباني onigiri" },
      { char: "🍵", tags: "ماتشا شاي أخضر ياباني tea" },
      { char: "🧋", tags: "بوبا شاي فقاعات مشروب boba" },
      { char: "🍰", tags: "كيك حلوى احتفال cake" },
    ],
  },
  {
    id: "fun",
    label: "الألعاب",
    labelEn: "Games",
    icon: "🎮",
    items: [
      { char: "🎮", tags: "لعبة جيمر تحكم بلايستيشن game" },
      { char: "🕹️", tags: "أركيد تحكم كلاسيك arcade" },
      { char: "🎯", tags: "هدف دقة إصابة تحدي target" },
      { char: "🏆", tags: "كأس بطولة فوز أول مركز trophy" },
      { char: "🥇", tags: "ميدالية ذهبية فوز أول gold" },
      { char: "🎨", tags: "رسم فن لوحة ألوان art draw" },
      { char: "🎧", tags: "سماعة موسيقى أوست أوبنينغ music" },
      { char: "🎵", tags: "نغمة لحن أغنية أنمي song" },
      { char: "🎬", tags: "فيلم حلقة عرض سينما movie episode" },
      { char: "📸", tags: "كاميرا صورة لقطة photo" },
      { char: "📚", tags: "مانجا كتب رواية دراسة manga book" },
      { char: "📖", tags: "فصل مانجا قراءة chapter" },
      { char: "🎉", tags: "تهنئة مبروك احتفال نجاح congrats" },
      { char: "🎁", tags: "هدية مكافأة صندوق gift" },
      { char: "🚀", tags: "انطلاق صاروخ سرعة قمة rocket" },
      { char: "⏳", tags: "انتظار وقت ساعة رملية wait" },
      { char: "🔔", tags: "تنبيه جرس إشعار جديد bell" },
      { char: "💡", tags: "فكرة إبداع حل ذكي idea" },
      { char: "🔑", tags: "مفتاح سر رمز دعوة key" },
      { char: "💎", tags: "ألماس قيمة فخم جوهرة gem" },
      { char: "✅", tags: "تم صح موافق جاهز done check" },
    ],
  },
];

export function filterEmojiCatalog(query: string): EmojiEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const seen = new Set<string>();
  const matches: EmojiEntry[] = [];
  for (const cat of EMOJI_CATEGORIES) {
    for (const item of cat.items) {
      if (seen.has(item.char)) continue;
      if (item.tags.toLowerCase().includes(q) || item.char === q) {
        seen.add(item.char);
        matches.push(item);
      }
    }
  }
  return matches;
}

export function getEmojiCategoryLabel(cat: EmojiCategory, locale: Locale = "ar"): string {
  return locale === "en" ? cat.labelEn : cat.label;
}
