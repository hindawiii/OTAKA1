/**
 * Curated OpenMoji (CC BY-SA 4.0, https://openmoji.org) local SVG visual cues
 * bundled in `public/assets/openmoji/<HEX>.svg` so vocabulary cards load with
 * zero runtime CDN calls and zero cross-OS emoji font inconsistency.
 */

export interface OpenMojiCueSpec {
  code: string;
  src: string;
  altEn: string;
  altAr: string;
}

function cue(code: string, altEn: string, altAr: string): OpenMojiCueSpec {
  return {
    code,
    src: `/assets/openmoji/${code}.svg`,
    altEn,
    altAr,
  };
}

export const JP_VISUAL_CUE_BY_ITEM_ID: Record<string, OpenMojiCueSpec> = {
  // Food & produce
  "jp:u:fp:3": cue("1F34E", "Apple", "تفاحة"),
  "jp:u:fp:4": cue("1F34A", "Mandarin orange", "يوسفي"),
  "jp:u:fp:5": cue("1F34C", "Banana", "موز"),
  "jp:u:fp:6": cue("1F353", "Strawberry", "فراولة"),
  "jp:u:fp:7": cue("1F347", "Grapes", "عنب"),
  "jp:u:fp:8": cue("1F349", "Watermelon", "بطيخ"),
  "jp:u:fp:10": cue("1F955", "Carrot", "جزر"),
  "jp:u:fp:12": cue("1F345", "Tomato", "طماطم"),

  // Dishes, drinks & dining
  "jp:u:fd:1": cue("1F35A", "Cooked rice", "أرز"),
  "jp:u:fd:2": cue("1F35E", "Bread", "خبز"),
  "jp:u:fd:3": cue("1F95A", "Egg", "بيضة"),
  "jp:u:fd:5": cue("1F433", "Fish", "سمك"),
  "jp:u:fd:6": cue("1F363", "Sushi", "سوشي"),
  "jp:u:fd:7": cue("1F35C", "Ramen noodles", "رامن"),
  "jp:u:fd:11": cue("1F359", "Onigiri rice ball", "أونيغيري"),
  "jp:u:fd:12": cue("1F371", "Bento box", "صندوق بنتو"),
  "jp:u:fd:13": cue("1F35B", "Curry rice", "كاري"),
  "jp:u:fdr:2": cue("1F375", "Green tea", "شاي أخضر"),
  "jp:u:fdr:4": cue("2615", "Coffee", "قهوة"),
  "jp:u:fdr:5": cue("1F95B", "Milk", "حليب"),
  "jp:u:fdr:10": cue("1F370", "Cake", "كعكة"),
  "jp:u:fdn:7": cue("1F962", "Chopsticks", "عيدان الأكل"),

  // Weather, climate & nature
  "jp:u:wd:2": cue("2600", "Sunny sky", "طقس مشمس"),
  "jp:u:wd:3": cue("2601", "Cloudy sky", "غائم"),
  "jp:u:wd:4": cue("1F327", "Rain", "مطر"),
  "jp:u:wd:5": cue("2744", "Snow", "ثلج"),
  "jp:u:wd:8": cue("2601", "Cloud", "سحابة"),
  "jp:u:wd:9": cue("26A1", "Thunder", "برق ورعد"),
  "jp:u:wd:11": cue("2602", "Umbrella", "مظلة"),
  "jp:u:wc:11": cue("2600", "Sun", "الشمس"),
  "jp:u:wc:12": cue("1F308", "Rainbow", "قوس قزح"),
  "jp:u:nl:2": cue("1F30A", "Ocean wave", "البحر"),
  "jp:u:nl:4": cue("1F337", "Flower", "زهرة"),
  "jp:u:nl:5": cue("1F338", "Cherry blossom", "زهر الساكورا"),
  "jp:u:nl:11": cue("2B50", "Star", "نجمة"),

  // Kanji core visual anchors
  "jp:u:kj:1": cue("2600", "Sun kanji", "كانجي الشمس"),
  "jp:u:kj:2": cue("1F319", "Moon kanji", "كانجي القمر"),
  "jp:u:kj:3": cue("1F525", "Fire kanji", "كانجي النار"),
  "jp:u:kj:4": cue("1F30A", "Water kanji", "كانجي الماء"),
  "jp:u:kj:5": cue("1F333", "Tree kanji", "كانجي الشجرة"),
  "jp:u:kj:6": cue("1F4B0", "Gold and money kanji", "كانجي الذهب والمال"),
  "jp:u:kj:10": cue("26F0", "Mountain kanji", "كانجي الجبل"),
  "jp:u:knp:11": cue("1F3EB", "School kanji", "كانجي المدرسة"),

  // Wildlife & plants
  "jp:u:wl:2": cue("1F415", "Dog", "كلب"),
  "jp:u:wl:3": cue("1F408", "Cat", "قط"),
  "jp:u:wl:4": cue("1F426", "Bird", "طائر"),
  "jp:u:wl:5": cue("1F407", "Rabbit", "أرنب"),
  "jp:u:wl:7": cue("1F434", "Horse", "حصان"),
  "jp:u:ws:1": cue("1F43B", "Bear", "دب"),
  "jp:u:ws:2": cue("1F98A", "Fox", "ثعلب"),
  "jp:u:ws:7": cue("1F433", "Whale", "حوت"),
  "jp:u:ws:8": cue("1F42C", "Dolphin", "دولفين"),
  "jp:u:ws:10": cue("1F419", "Octopus", "أخطبوط"),
  "jp:u:ws:11": cue("1F422", "Turtle", "سلحفاة"),
  "jp:u:ws:12": cue("1F98B", "Butterfly", "فراشة"),
  "jp:u:wf:10": cue("1F33B", "Sunflower", "دوار الشمس"),
  "jp:u:wf:11": cue("1F339", "Rose", "وردة"),
  "jp:u:wf:12": cue("1F337", "Tulip", "زهرة التوليب"),

  // Places, home & travel
  "jp:u:pl:1": cue("1F3EB", "School", "مدرسة"),
  "jp:u:pl:2": cue("1F3E0", "House", "منزل"),
  "jp:u:pl:3": cue("1F683", "Train station", "محطة القطار"),
  "jp:u:pl:4": cue("1F3E5", "Hospital", "مستشفى"),
  "jp:u:tr:1": cue("1F683", "Train", "قطار"),
  "jp:u:tr:4": cue("1F68C", "Bus", "حافلة"),
  "jp:u:tr:6": cue("1F6B2", "Bicycle", "دراجة"),
  "jp:u:tr:7": cue("2708", "Airplane", "طائرة"),
  "jp:u:tr:8": cue("2708", "Airport", "مطار"),
  "jp:u:tr:9": cue("1F3AB", "Ticket", "تذكرة"),
  "jp:u:ht:2": cue("1F3E8", "Hotel", "فندق"),
  "jp:u:ht:6": cue("1F5FA", "Map", "خريطة"),
  "jp:u:hk:5": cue("1F4FA", "Television", "تلفاز"),
  "jp:u:hk:12": cue("1F511", "Key", "مفتاح"),
  "jp:u:hc:5": cue("1F552", "Clock", "ساعة"),

  // Clothes, tech, sports & culture
  "jp:u:cw:2": cue("1F455", "Shirt", "قميص"),
  "jp:u:cw:3": cue("1F455", "T-shirt", "تيشيرت"),
  "jp:u:cw:7": cue("1F45F", "Shoes", "حذاء"),
  "jp:u:cw:10": cue("1F453", "Glasses", "نظارات"),
  "jp:u:pc:1": cue("1F4B0", "Money", "نقود"),
  "jp:u:td:1": cue("1F4BB", "Personal computer", "حاسوب"),
  "jp:u:td:2": cue("1F4F1", "Smartphone", "هاتف ذكي"),
  "jp:u:td:12": cue("1F3A7", "Earphones", "سماعات"),
  "jp:u:tc:1": cue("1F697", "Car", "سيارة"),
  "jp:u:sh:1": cue("26BE", "Baseball", "كرة القاعدة"),
  "jp:u:sh:2": cue("26BD", "Soccer", "كرة القدم"),
  "jp:u:cf:2": cue("1F386", "Fireworks", "ألعاب نارية"),
  "jp:u:cf:3": cue("1F338", "Cherry-blossom viewing", "مشاهدة الساكورا"),
  "jp:u:cf:4": cue("26E9", "Shinto shrine", "ضريح شنتو"),
  "jp:u:cf:6": cue("1F458", "Kimono", "كيمونو"),
  "jp:u:cf:12": cue("26E9", "Torii gate", "بوابة توري"),
  "jp:u:cy:4": cue("1F409", "Dragon", "تنين"),
  "jp:u:cy:12": cue("1F3EF", "Japanese castle", "قلعة يابانية"),
  "jp:u:ca:3": cue("1F3AC", "Movie", "فيلم"),
};

export function getVisualCueForItem(itemId: string): OpenMojiCueSpec | null {
  return JP_VISUAL_CUE_BY_ITEM_ID[itemId] ?? null;
}
