import { useEffect, useMemo, useState } from "react";
import { Check, Film, Flame, Heart, Lightbulb, RotateCcw, X } from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";
import { interpolate, useI18n } from "@/lib/i18n";
import { recordGameResult } from "@/lib/game-records";
import "./games-room.css";

type Quote = {
  id: string;
  text: string;
  textEn: string;
  character: string;
  characterEn: string;
  anime: string;
  hints: string[];
  hintsEn: string[];
};

const QUOTES: Quote[] = [
  {
    id: "q-luffy",
    text: "سأصبح ملك القراصنة!",
    textEn: "I'm going to become the King of the Pirates!",
    character: "مونكي دي لوفي",
    characterEn: "Monkey D. Luffy",
    anime: "One Piece",
    hints: [
      "قائد قراصنة قبعة القش",
      "أكل فاكهة الشيطان المطاطية",
      "يرتدي قبعة قش شهيرة",
      "حلمه أن يصبح ملك القراصنة",
    ],
    hintsEn: [
      "Captain of the Straw Hat Pirates",
      "Ate the rubber Devil Fruit",
      "Wears an iconic straw hat",
      "Dreams of finding the One Piece",
    ],
  },
  {
    id: "q-kakashi",
    text: "صدّق نفسك… ليس أنا الذي أؤمن بك، بل أنت الذي يجب أن يؤمن بنفسه!",
    textEn: "Believe in yourself… it's not me who believes in you, you must believe in yourself!",
    character: "كاكاشي هاتاكي",
    characterEn: "Kakashi Hatake",
    anime: "Naruto",
    hints: ["يغطي عينه اليسرى", "معلّم الفريق السابع", "شعره فضي", "لقبه: ناسخ النينجا"],
    hintsEn: [
      "Covers his left Sharingan eye",
      "Sensei of Team 7",
      "Has spiky silver hair",
      "Known as the Copy Ninja",
    ],
  },
  {
    id: "q-naruto",
    text: "لن أتخلى عن كلمتي أبداً، فهذا طريقي كنينجا!",
    textEn: "I never go back on my word — that's my nindou, my ninja way!",
    character: "ناروتو أوزوماكي",
    characterEn: "Naruto Uzumaki",
    anime: "Naruto",
    hints: ["يفضّل الرامن", "يحمل وحش الذيول التسعة", "يتيم من قرية الورق", "يحلم بأن يصبح هوكاجي"],
    hintsEn: [
      "Loves Ichiraku ramen",
      "Seals the Nine-Tailed Fox",
      "Orphan from the Hidden Leaf Village",
      "Dreams of becoming Hokage",
    ],
  },
  {
    id: "q-goku",
    text: "إذا قدّر لك أن تلمس السماء، فلا تخف من الطيران.",
    textEn: "If you're meant to touch the sky, never be afraid to fly.",
    character: "غوكو",
    characterEn: "Son Goku",
    anime: "Dragon Ball",
    hints: [
      "من كوكب السايان",
      "يجيد الكاميهاميها",
      "يبحث دائماً عن أقوى الخصوم",
      "امتلك ذيلاً في طفولته",
    ],
    hintsEn: [
      "A Saiyan raised on Earth",
      "Masters the Kamehameha wave",
      "Always seeks stronger opponents",
      "Had a monkey tail as a kid",
    ],
  },
  {
    id: "q-mikasa",
    text: "العالم قاسٍ… ولكنه جميل أيضاً.",
    textEn: "This world is cruel… and yet, it is also very beautiful.",
    character: "ميكاسا أكرمان",
    characterEn: "Mikasa Ackerman",
    anime: "Attack on Titan",
    hints: ["ترتدي وشاحاً أحمر دائماً", "من عائلة أكرمان", "تحمي إيرن دائماً", "من أقوى الجنود"],
    hintsEn: [
      "Always wears a treasured red scarf",
      "Shares the Ackerman bloodline",
      "Fiercely protects Eren",
      "One of the Scout Regiment's top fighters",
    ],
  },
  {
    id: "q-armin",
    text: "إن لم تخاطر بشيء، فلن تغيّر شيئاً.",
    textEn: "Someone who can't sacrifice anything can never change anything.",
    character: "أرمين أرليرت",
    characterEn: "Armin Arlert",
    anime: "Attack on Titan",
    hints: ["شعره أشقر قصير", "مخطط عبقري", "صديق إيرن وميكاسا", "يحلم برؤية البحر"],
    hintsEn: [
      "Short blond hair",
      "Brilliant tactician and strategist",
      "Childhood friend of Eren and Mikasa",
      "Dreamed of seeing the ocean",
    ],
  },
  {
    id: "q-mustang",
    text: "التخلي… أسوأ من الموت.",
    textEn: "Giving up… is worse than death.",
    character: "روي موستانغ",
    characterEn: "Roy Mustang",
    anime: "Fullmetal Alchemist",
    hints: ["خيميائي اللهب", "عقيد في الجيش", "يرتدي قفازات خاصة", "يطمح ليصبح قائداً"],
    hintsEn: [
      "Known as the Flame Alchemist",
      "Holds the rank of Colonel",
      "Wears ignition-cloth gloves",
      "Aims to lead the nation to reform",
    ],
  },
  {
    id: "q-edward",
    text: "الإنسان لا يستطيع الحصول على شيء دون التضحية بشيء بنفس القيمة.",
    textEn: "Humankind cannot gain anything without first giving something in return.",
    character: "إدوارد إلريك",
    characterEn: "Edward Elric",
    anime: "Fullmetal Alchemist",
    hints: ["يفقد ذراعه ورجله", "خيميائي دولة", "ينزعج من وصفه بالقصير", "يبحث عن حجر الفلاسفة"],
    hintsEn: [
      "Lost an arm and a leg to human transmutation",
      "Known as the Fullmetal Alchemist",
      "Hates being called short",
      "Searches for the Philosopher's Stone",
    ],
  },
  {
    id: "q-light",
    text: "أنا سأصبح إله العالم الجديد.",
    textEn: "I will become the god of the new world!",
    character: "لايت ياغامي",
    characterEn: "Light Yagami",
    anime: "Death Note",
    hints: ["طالب متفوق", "يمتلك دفتراً قاتلاً", "لقبه Kira", "خصمه المحقق L"],
    hintsEn: [
      "Top honor student in Japan",
      "Wields a supernatural notebook",
      "Known globally as Kira",
      "Rival of detective L",
    ],
  },
  {
    id: "q-l",
    text: "الحلوى تساعدني على التفكير.",
    textEn: "Sweets help me think.",
    character: "L",
    characterEn: "L",
    anime: "Death Note",
    hints: ["يجلس بطريقة غريبة", "محقق عبقري", "يفضّل الحلويات", "يخفي هويته الحقيقية"],
    hintsEn: [
      "Sits crouched barefoot in his chair",
      "The world's greatest detective",
      "Constantly eats cakes and sugar",
      "Keeps his true face and name hidden",
    ],
  },
  {
    id: "q-saitama",
    text: "لكمة واحدة… تكفي.",
    textEn: "One punch… is all it takes.",
    character: "سايتاما",
    characterEn: "Saitama",
    anime: "One Punch Man",
    hints: ["أصلع الرأس", "بطل هاوٍ", "لا يجد تحدياً حقيقياً", "تدريبه اليومي 100 تمرين"],
    hintsEn: [
      "Shiny bald head",
      "Starts out as a hero for fun",
      "Bored from lacking a real challenge",
      "Followed an intense daily workout routine",
    ],
  },
  {
    id: "q-tanjiro",
    text: "إن كنت ستقتل شيطاناً، فاقطع رأسه!",
    textEn: "If you're going to slay a demon, aim straight for the neck!",
    character: "تانجيرو كامادو",
    characterEn: "Tanjiro Kamado",
    anime: "Demon Slayer",
    hints: ["حاسة شم حادة", "يرتدي قرطاً بنقش الشمس", "قاتل شياطين", "يحمي أخته الشيطانة"],
    hintsEn: [
      "Sharp sense of smell",
      "Wears sun-patterned earrings",
      "Demon Slayer Corps swordsman",
      "Protects his sister Nezuko",
    ],
  },
  {
    id: "q-lee",
    text: "لا يهم كم تسقط، المهم أن تنهض دائماً.",
    textEn: "No matter how many times you fall, what matters is getting back up!",
    character: "روك لي",
    characterEn: "Rock Lee",
    anime: "Naruto",
    hints: [
      "لا يستطيع استخدام النينجيتسو",
      "خبير في التايجيتسو",
      "شعره أسود قصير",
      "تلميذ غاي سينسي",
    ],
    hintsEn: [
      "Cannot use ninjutsu or genjutsu",
      "Pure Taijutsu martial arts specialist",
      "Bowl-cut dark hair and thick eyebrows",
      "Devoted student of Might Guy",
    ],
  },
  {
    id: "q-zoro",
    text: "الأعز عندي أن أموت وأنا أدافع عمّن أحب.",
    textEn: "I'd rather die defending the ones I care about.",
    character: "زورو",
    characterEn: "Roronoa Zoro",
    anime: "One Piece",
    hints: ["يقاتل بثلاثة سيوف", "يفقد الاتجاهات بسهولة", "شعره أخضر", "يحلم بأن يصبح أعظم مبارز"],
    hintsEn: [
      "Fights with three katanas",
      "Always gets hopelessly lost",
      "Signature green hair",
      "Vows to be the world's greatest swordsman",
    ],
  },
  {
    id: "q-eren",
    text: "قلبي يخفق… إذاً أنا حيّ، وسأقاتل!",
    textEn: "My heart is still beating… I'm alive, so I'll keep fighting!",
    character: "إيرن ياغر",
    characterEn: "Eren Yeager",
    anime: "Attack on Titan",
    hints: [
      "يكره العمالقة بشدة",
      "يمتلك قوة تحول خاصة",
      "يحمل مفتاحاً معلقاً",
      "بطل العمل الرئيسي",
    ],
    hintsEn: [
      "Swears to eradicate every Titan",
      "Holds a special shifting power",
      "Carries a cellar key around his neck",
      "Main protagonist of the series",
    ],
  },
  {
    id: "q-gon",
    text: "الصداقة هي أعظم قوة في العالم.",
    textEn: "True friendship is the greatest strength in the world.",
    character: "غون فريكس",
    characterEn: "Gon Freecss",
    anime: "Hunter x Hunter",
    hints: ["شعره أخضر شائك", "يبحث عن والده", "صياد مبتدئ موهوب", "أعز أصدقائه كيلوا"],
    hintsEn: [
      "Spiky green hair",
      "Searches for his father Ging",
      "Talented young Hunter",
      "Best friends with Killua",
    ],
  },
  {
    id: "q-gojo",
    text: "طوال السماوات والأرض، أنا وحدي المكرّم.",
    textEn: "Throughout Heaven and Earth, I alone am the honored one.",
    character: "ساتورو غوجو",
    characterEn: "Satoru Gojo",
    anime: "Jujutsu Kaisen",
    hints: ["يرتدي عصابة عينين سوداء", "أقوى ساحر جوجوتسو", "يمتلك عيون الست الزرقاء", "شعره أبيض"],
    hintsEn: [
      "Wears a blindfold over bright blue eyes",
      "Known as the strongest Jujutsu sorcerer",
      "Masters Limitless & Six Eyes",
      "White spiky hair",
    ],
  },
  {
    id: "q-lelouch",
    text: "إن لم يتحرك الملك، فلن يتبعه أتباعه.",
    textEn: "If the king doesn't lead, how can he expect his subordinates to follow?",
    character: "ليلوش لامبيروج",
    characterEn: "Lelouch Lamperouge",
    anime: "Code Geass",
    hints: ["بارع في الشطرنج", "يمتلك عين الغياس", "يقود الفرسان السود", "يعرف باسم زيرو"],
    hintsEn: [
      "Master chess strategist",
      "Commands people with the Geass",
      "Leader of the Black Knights",
      "Wears the masked identity of Zero",
    ],
  },
  {
    id: "q-okabe",
    text: "الكون له بداية بلا نهاية… إنّها إرادة بوابة شتاينز!",
    textEn: "The universe has a beginning, but no end — that is the choice of Steins Gate!",
    character: "رينتارو أوكابي",
    characterEn: "Rintarou Okabe",
    anime: "Steins;Gate",
    hints: [
      "يرتدي معطف مختبر",
      "ينادي نفسه عالم مجنون",
      "يجرب إرسال رسائل عبر الزمن",
      "مقره في أكيهابارا",
    ],
    hintsEn: [
      "Wears a white lab coat everywhere",
      "Calls himself Hououin Kyouma",
      "Experiments with D-Mail time messages",
      "Runs a small gadget lab in Akihabara",
    ],
  },
  {
    id: "q-killua",
    text: "غون… أنت النور، وأحياناً يكون ضوؤك ساطعاً جداً.",
    textEn: "Gon, you are light… sometimes you shine so brightly I must look away.",
    character: "كيلوا زولديك",
    characterEn: "Killua Zoldyck",
    anime: "Hunter x Hunter",
    hints: ["من عائلة قتلة مأجورين", "يستخدم طاقة الكهرباء", "شعره فضي", "أعز صديق لغون"],
    hintsEn: [
      "Born into a famous assassin clan",
      "Transmutes his aura into lightning",
      "Silver hair and swift hands",
      "Best friend of Gon Freecss",
    ],
  },
  {
    id: "q-spike",
    text: "مهما حدث… ما حدث قد حدث.",
    textEn: "Whatever happens, happens.",
    character: "سبايك سبيغل",
    characterEn: "Spike Spiegel",
    anime: "Cowboy Bebop",
    hints: ["صائد جوائز فضائي", "يقود سفينة بيبوب", "يتقن أسلوب الجيت كون دو", "شعره داكن كثيف"],
    hintsEn: [
      "Space bounty hunter",
      "Lives aboard the ship Bebop",
      "Fights using Jeet Kune Do",
      "Known for his laid-back motto and hair",
    ],
  },
  {
    id: "q-hinata",
    text: "طالما أنني في الملعب، فالمباراة لم تنتهِ بعد!",
    textEn: "As long as I'm on the court, the match isn't over yet!",
    character: "شويو هيناتا",
    characterEn: "Shoyo Hinata",
    anime: "Haikyuu!!",
    hints: ["لاعب كرة طائرة", "شعره برتقالي", "يقفز عالياً رغم قصره", "نادي كاراسونو"],
    hintsEn: [
      "High school volleyball player",
      "Bright orange hair",
      "Astonishing jump height",
      "Plays for Karasuno High",
    ],
  },
  {
    id: "q-reigen",
    text: "عندما تسوء الأمور… لا بأس بأن تهرب!",
    textEn: "When things get rough, it's totally okay to run away!",
    character: "أراتاكا ريغن",
    characterEn: "Arataka Reigen",
    anime: "Mob Psycho 100",
    hints: ["يدعي أنه وسيط روحي", "يرتدي بدلة رمادية", "معلم ومستشار موب", "سلاحه الملح والتفاوض"],
    hintsEn: [
      "Self-proclaimed spirit medium",
      "Always wears a sharp gray suit",
      "Mob's boss and unexpected mentor",
      "Relies on table salt and street smarts",
    ],
  },
  {
    id: "q-violet",
    text: "أريد أن أعرف ما معنى كلمة «أحبك».",
    textEn: "I want to know what 'I love you' means.",
    character: "فيوليت إيفرغاردن",
    characterEn: "Violet Evergarden",
    anime: "Violet Evergarden",
    hints: [
      "تكتب رسائل الناس",
      "ذراعاها صناعيتان",
      "تعمل في مكتب البريد",
      "شعرها أشقر وبروش زمردي",
    ],
    hintsEn: [
      "Writes letters as an Auto Memory Doll",
      "Uses mechanical prosthetic arms",
      "Works at the CH Postal Company",
      "Wears an emerald brooch",
    ],
  },
  {
    id: "q-itachi",
    text: "الناس يعيشون أسرى لما يعرفونه ويسمّونه «الواقع».",
    textEn: "People live their lives bound by what they accept as correct and true.",
    character: "إيتاتشي أوتشيها",
    characterEn: "Itachi Uchiha",
    anime: "Naruto",
    hints: [
      "أخو ساسوكي الأكبر",
      "عضو في منظمة الأكاتسوكي",
      "مرتبط بالغربان والوهم",
      "ضحى من أجل السلام بصمت",
    ],
    hintsEn: [
      "Sasuke's older brother",
      "Joined the Akatsuki cloak organization",
      "Associated with crows and Tsukuyomi",
      "Protected his village from the shadows",
    ],
  },
  {
    id: "q-anya",
    text: "ووكو ووكو! مغامرة مثيرة!",
    textEn: "Waku waku! This is so exciting!",
    character: "أنيا فورجر",
    characterEn: "Anya Forger",
    anime: "Spy x Family",
    hints: ["تقرأ أفكار الناس", "تعشق الفول السوداني", "شعرها وردي", "طالبة في أكاديمية إيدن"],
    hintsEn: [
      "Secretly a mind reader",
      "Obsessed with peanuts",
      "Pink hair with cone accessories",
      "Attends Eden Academy",
    ],
  },
];

const HINTS_TO_SHOW = 4;

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildRound(
  seenIds: ReadonlySet<string>,
  lastId?: string,
): {
  answer: Quote;
  options: Quote[];
  resetSeen: boolean;
} {
  let pool = QUOTES.filter((q) => !seenIds.has(q.id));
  let resetSeen = false;
  if (pool.length === 0) {
    resetSeen = true;
    pool = QUOTES.filter((q) => q.id !== lastId);
  }
  const answer = pool[Math.floor(Math.random() * pool.length)];
  const distractorPool: Quote[] = [];
  const seen = new Set<string>([answer.characterEn]);
  for (const q of shuffle(QUOTES)) {
    if (seen.has(q.characterEn)) continue;
    seen.add(q.characterEn);
    distractorPool.push(q);
    if (distractorPool.length >= 3) break;
  }
  const options = shuffle([answer, ...distractorPool]);
  return { answer, options, resetSeen };
}

function saveBestScore(score: number) {
  recordGameResult("g10", score);
}

export default function WhoSaidItGame({ onClose }: { onClose: () => void }) {
  useScrollLock(true);
  const { dict, locale } = useI18n();
  const mg = dict.rooms.miniGames;
  const ws = mg.whoSaidIt;

  const [round, setRound] = useState(() => buildRound(new Set()));
  const [seenIds, setSeenIds] = useState<string[]>(() => []);
  const [revealed, setRevealed] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [total, setTotal] = useState(0);
  const [over, setOver] = useState(false);

  const { answer, options } = round;
  const solved = picked === answer.id;
  const optionLetters = locale === "en" ? ["A", "B", "C", "D"] : ["أ", "ب", "ج", "د"];
  const charLabel = (q: Quote) => (locale === "en" ? q.characterEn : q.character);
  const quoteText = locale === "en" ? answer.textEn : answer.text;
  const answerCharacter = charLabel(answer);
  const answerHints = locale === "en" ? answer.hintsEn : answer.hints;

  const pointsForRound = useMemo(() => Math.max(1, HINTS_TO_SHOW - revealed + 1) * 10, [revealed]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function revealHint() {
    if (picked || revealed >= HINTS_TO_SHOW) return;
    setRevealed((r) => r + 1);
  }

  function pick(quoteId: string) {
    if (picked || over) return;
    setPicked(quoteId);
    setTotal((t) => t + 1);
    if (quoteId === answer.id) {
      setScore((s) => {
        const nextScore = s + pointsForRound;
        saveBestScore(nextScore);
        return nextScore;
      });
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
      setLives((l) => {
        const nl = l - 1;
        if (nl <= 0) setOver(true);
        return nl;
      });
    }
  }

  function next() {
    if (over) return;
    const updatedSeen = new Set([...seenIds, answer.id]);
    const nextRound = buildRound(updatedSeen, answer.id);
    setSeenIds(nextRound.resetSeen ? [answer.id] : Array.from(updatedSeen));
    setRound(nextRound);
    setRevealed(0);
    setPicked(null);
  }

  function restart() {
    setSeenIds([]);
    setRound(buildRound(new Set()));
    setRevealed(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setLives(3);
    setTotal(0);
    setOver(false);
  }

  return (
    <div
      className="gcg-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={ws.dialogAria}
      onClick={onClose}
    >
      <div className="gcg-modal" onClick={(e) => e.stopPropagation()}>
        <div className="gcg-top">
          <button type="button" className="gcg-close" onClick={onClose} aria-label={mg.closeAria}>
            <X size={16} />
          </button>
          <div className="gcg-title">{ws.title}</div>
          <div className="gcg-lives" aria-label={interpolate(mg.livesRemainingAria, { lives })}>
            {Array.from({ length: 3 }).map((_, i) => (
              <Heart key={i} size={18} className={`gcg-heart ${i < lives ? "on" : "off"}`} />
            ))}
          </div>
        </div>

        <div className="gcg-stats tabular-nums">
          <div className="gcg-stat">
            <span>{mg.scoreLabel}</span>
            <b>{score}</b>
          </div>
          <div className="gcg-stat">
            <span>{mg.streakLabel}</span>
            <b className="gcg-streak-val">
              <Flame size={14} aria-hidden="true" /> {streak}
            </b>
          </div>
          <div className="gcg-stat">
            <span>{mg.roundsLabel}</span>
            <b>{total}</b>
          </div>
          <div className="gcg-stat">
            <span>{mg.roundValueLabel}</span>
            <b>+{pointsForRound}</b>
          </div>
        </div>

        {over ? (
          <div className="gcg-over">
            <h2>{mg.gameOverTitle}</h2>
            <div className="gr-score-circle">
              <div className="gr-score-value tabular-nums">{score}</div>
            </div>
            <p>{interpolate(ws.answeredSummary, { total })}</p>
            <div className="gr-actions">
              <button type="button" className="gr-action primary gcg-inline-btn" onClick={restart}>
                <RotateCcw size={16} aria-hidden="true" />
                <span>{mg.playAgain}</span>
              </button>
              <button type="button" className="gr-action secondary" onClick={onClose}>
                {mg.closeBtn}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="gcg-quote-card">
              <span className="gcg-quote-mark" aria-hidden="true">
                ”
              </span>
              <p className="gcg-quote-text">{quoteText}</p>
              <span className="gcg-quote-mark end" aria-hidden="true">
                “
              </span>
            </div>

            <p className="gcg-help">
              {picked
                ? solved
                  ? interpolate(ws.correctAnswerPrefix, {
                      character: answerCharacter,
                      anime: answer.anime,
                    })
                  : interpolate(ws.revealAnswerPrefix, {
                      character: answerCharacter,
                      anime: answer.anime,
                    })
                : revealed < HINTS_TO_SHOW
                  ? ws.tapHintHelp
                  : ws.outOfHints}
            </p>

            <ul className="gcg-hints">
              {answerHints.slice(0, revealed).map((h, i) => (
                <li key={i}>
                  <Lightbulb size={15} aria-hidden="true" /> <span>{h}</span>
                </li>
              ))}
              {picked && (
                <li className="gcg-hint-anime">
                  <Film size={15} aria-hidden="true" />{" "}
                  <span>
                    {ws.workLabel} <b>{answer.anime}</b>
                  </span>
                </li>
              )}
            </ul>

            <div className="gr-options gcg-options">
              {options.map((o, i) => {
                const isCorrect = picked && o.id === answer.id;
                const isWrongPick = picked === o.id && o.id !== answer.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    className={`gr-option-btn ${isCorrect ? "correct" : ""} ${isWrongPick ? "wrong" : ""}`}
                    onClick={() => pick(o.id)}
                    disabled={!!picked}
                  >
                    <span className="gr-option-letter">{optionLetters[i]}</span>
                    <span className="gcg-opt-label">{charLabel(o)}</span>
                    {isCorrect && <Check size={16} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            <div className="gcg-actions">
              {!picked && revealed < HINTS_TO_SHOW && (
                <button
                  type="button"
                  className="gr-action secondary gcg-inline-btn"
                  onClick={revealHint}
                >
                  <Lightbulb size={16} aria-hidden="true" />
                  <span>{interpolate(mg.extraHintBtn, { left: HINTS_TO_SHOW - revealed })}</span>
                </button>
              )}
              {picked && (
                <button type="button" className="gr-action primary" onClick={next}>
                  {ws.nextQuote}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
