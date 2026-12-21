import { useEffect, useMemo, useState } from "react";
import { Check, Film, Flame, Heart, Lightbulb, RotateCcw, X } from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";
import { fetchCharacterByName } from "@/lib/anilist";
import { interpolate, useI18n } from "@/lib/i18n";
import { recordGameResult } from "@/lib/game-records";
import "./games-room.css";

type Character = {
  name: string;
  nameEn: string;
  search: string; // AniList search key
  initial: string;
  anime: string;
  hints: string[];
  hintsEn: string[];
};

const CHARACTERS: Character[] = [
  {
    name: "مونكي دي لوفي",
    nameEn: "Monkey D. Luffy",
    search: "Monkey D. Luffy",
    initial: "L",
    anime: "One Piece",
    hints: [
      "يرتدي قبعة قش شهيرة",
      "قائد مجموعة قراصنة",
      "أكل فاكهة مطاطية",
      "يحلم أن يصبح ملك القراصنة",
    ],
    hintsEn: [
      "Wears an iconic straw hat",
      "Captain of a pirate crew",
      "Ate a rubber Devil Fruit",
      "Dreams of becoming the Pirate King",
    ],
  },
  {
    name: "ناروتو أوزوماكي",
    nameEn: "Naruto Uzumaki",
    search: "Naruto Uzumaki",
    initial: "N",
    anime: "Naruto",
    hints: ["يتيم من قرية الورق", "يحمل وحش الذيول التسعة", "يفضّل الرامن", "يحلم بأن يصبح هوكاجي"],
    hintsEn: [
      "Orphan from the Hidden Leaf Village",
      "Seals the Nine-Tailed Fox inside",
      "Loves eating Ichiraku ramen",
      "Dreams of becoming Hokage",
    ],
  },
  {
    name: "غوكو",
    nameEn: "Son Goku",
    search: "Son Goku",
    initial: "G",
    anime: "Dragon Ball",
    hints: [
      "يمتلك ذيلاً في طفولته",
      "يبحث دائماً عن خصم أقوى",
      "يجيد تقنية الكاميهاميها",
      "من كوكب السايان",
    ],
    hintsEn: [
      "Had a monkey tail as a child",
      "Always seeks a stronger opponent",
      "Masters the Kamehameha wave",
      "A warrior born on Planet Vegeta (Saiyan)",
    ],
  },
  {
    name: "ليفاي أكرمان",
    nameEn: "Levi Ackerman",
    search: "Levi Ackerman",
    initial: "A",
    anime: "Attack on Titan",
    hints: [
      "أقصر أبطال العمل",
      "أقوى جندي بشري",
      "قائد الفرقة الاستطلاعية",
      "شديد الحرص على النظافة",
    ],
    hintsEn: [
      "Noticeably short in stature",
      "Known as humanity's strongest soldier",
      "Scout Regiment squad captain",
      "Obsessed with keeping everything spotless",
    ],
  },
  {
    name: "نيزوكو كامادو",
    nameEn: "Nezuko Kamado",
    search: "Nezuko Kamado",
    initial: "N",
    anime: "Demon Slayer",
    hints: [
      "تضع قطعة خيزران في فمها",
      "أخت البطل الصغرى",
      "شيطانة لا تأكل البشر",
      "تستعيد قوتها بالنوم",
    ],
    hintsEn: [
      "Wears a bamboo muzzle over her mouth",
      "The protagonist's younger sister",
      "A demon who refuses to harm humans",
      "Recovers her strength through sleep",
    ],
  },
  {
    name: "إيتشيغو كوروساكي",
    nameEn: "Ichigo Kurosaki",
    search: "Ichigo Kurosaki",
    initial: "I",
    anime: "Bleach",
    hints: ["شعره برتقالي طبيعي", "شينيغامي بديل", "يحمل سيفاً ضخماً", "يرى الأرواح منذ الطفولة"],
    hintsEn: [
      "Naturally spiky orange hair",
      "Works as a Substitute Soul Reaper",
      "Wields an oversized Zanpakuto blade",
      "Could see spirits since childhood",
    ],
  },
  {
    name: "سايتاما",
    nameEn: "Saitama",
    search: "Saitama",
    initial: "S",
    anime: "One Punch Man",
    hints: [
      "أصلع الرأس",
      "ينهي خصومه بلكمة واحدة",
      "بطل هاوٍ",
      "تدريبه اليومي 100 تمرين وجري 10 كم",
    ],
    hintsEn: [
      "Completely bald head",
      "Defeats any foe with a single punch",
      "Starts out as a hero for fun",
      "Daily routine: 100 push-ups, sit-ups, squats & 10km run",
    ],
  },
  {
    name: "إدوارد إلريك",
    nameEn: "Edward Elric",
    search: "Edward Elric",
    initial: "E",
    anime: "Fullmetal Alchemist",
    hints: ["يفقد ذراعه ورجله", "خيميائي دولة", "يسعى لاسترجاع جسد أخيه", "ينزعج من وصفه بالقصير"],
    hintsEn: [
      "Has an automail right arm and left leg",
      "Youngest State Alchemist",
      "Quests to restore his brother's body",
      "Flies into a rage when called short",
    ],
  },
  {
    name: "لايت ياغامي",
    nameEn: "Light Yagami",
    search: "Light Yagami",
    initial: "K",
    anime: "Death Note",
    hints: ["طالب متفوق", "يمتلك دفتراً قاتلاً", "يلقب بـ Kira", "خصمه المحقق L"],
    hintsEn: [
      "Top-scoring honor student",
      "Picks up a supernatural notebook",
      "Known worldwide as Kira",
      "Locked in a mind battle with detective L",
    ],
  },
  {
    name: "غون فريكس",
    nameEn: "Gon Freecss",
    search: "Gon Freecss",
    initial: "G",
    anime: "Hunter x Hunter",
    hints: ["شعره أخضر شائك", "يبحث عن والده", "صياد مبتدئ موهوب", "أعز أصدقائه كيلوا"],
    hintsEn: [
      "Spiky black-and-green hair",
      "Sets out to find his missing father",
      "Prodigy rookie Hunter with keen senses",
      "Best friends with Killua Zoldyck",
    ],
  },
  {
    name: "تانجيرو كامادو",
    nameEn: "Tanjiro Kamado",
    search: "Tanjiro Kamado",
    initial: "T",
    anime: "Demon Slayer",
    hints: ["يمتلك حاسة شم حادة", "يرتدي قرطاً بنقش الشمس", "قاتل شياطين", "يحمي أخته الشيطانة"],
    hintsEn: [
      "Possesses an extraordinarily sharp sense of smell",
      "Wears hanafuda sun-patterned earrings",
      "Member of the Demon Slayer Corps",
      "Fights to cure his demon sister",
    ],
  },
  {
    name: "زورو",
    nameEn: "Roronoa Zoro",
    search: "Roronoa Zoro",
    initial: "Z",
    anime: "One Piece",
    hints: ["يقاتل بثلاثة سيوف", "يفقد الاتجاهات بسهولة", "شعره أخضر", "يحلم بأن يصبح أعظم مبارز"],
    hintsEn: [
      "Fights using Three-Sword Style",
      "Has zero sense of direction",
      "Known for his green hair and bandana",
      "Vows to become the world's greatest swordsman",
    ],
  },
  {
    name: "ساتورو غوجو",
    nameEn: "Satoru Gojo",
    search: "Satoru Gojo",
    initial: "S",
    anime: "Jujutsu Kaisen",
    hints: [
      "يغطي عينيه بعصابة سوداء",
      "أقوى ساحر جوجوتسو",
      "شعره أبيض وعيونه زرقاء",
      "أستاذ يوجي إيتادوري",
    ],
    hintsEn: [
      "Wears a black blindfold over his eyes",
      "Known as the strongest Jujutsu sorcerer",
      "White spiky hair and bright blue Six Eyes",
      "Mentor to Yuji Itadori",
    ],
  },
  {
    name: "كيلوا زولديك",
    nameEn: "Killua Zoldyck",
    search: "Killua Zoldyck",
    initial: "K",
    anime: "Hunter x Hunter",
    hints: [
      "من عائلة قتلة مأجورين",
      "شعره فضي وعيناه زرقاوان",
      "يستخدم النين الكهربائي",
      "أعز أصدقاء غون",
    ],
    hintsEn: [
      "Heir to an infamous assassin family",
      "Silver hair and razor-sharp reflexes",
      "Channels electricity through his Nen",
      "Gon's best friend and companion",
    ],
  },
  {
    name: "كاكاشي هاتاكي",
    nameEn: "Kakashi Hatake",
    search: "Kakashi Hatake",
    initial: "K",
    anime: "Naruto",
    hints: [
      "يرتدي قناعاً يغطي نصف وجهه",
      "شعره فضي مرفوع",
      "معلّم الفريق السابع",
      "يُعرف بناسخ النينجا",
    ],
    hintsEn: [
      "Always wears a mask covering his lower face",
      "Gravity-defying silver hair",
      "Captain and sensei of Team 7",
      "Famous worldwide as the Copy Ninja",
    ],
  },
  {
    name: "ساسوكي أوتشيها",
    nameEn: "Sasuke Uchiha",
    search: "Sasuke Uchiha",
    initial: "S",
    anime: "Naruto",
    hints: [
      "الناجي من عشيرة عريقة",
      "يمتلك عيون الشارينغان",
      "يتقن تقنية التشيدوري",
      "منافس ناروتو الرئيسي",
    ],
    hintsEn: [
      "One of the last survivors of his clan",
      "Awakens the crimson Sharingan eyes",
      "Wields lightning-blade Chidori",
      "Naruto's lifelong rival and friend",
    ],
  },
  {
    name: "أرمين أرليرت",
    nameEn: "Armin Arlert",
    search: "Armin Arlert",
    initial: "A",
    anime: "Attack on Titan",
    hints: [
      "شعره أشقر قصير",
      "أذكى مخطط في مجموعته",
      "صديق إيرن وميكاسا",
      "حلم برؤية المحيط منذ طفولته",
    ],
    hintsEn: [
      "Short blond hair and bright eyes",
      "Brings brilliant tactical plans to the Scouts",
      "Childhood friend of Eren and Mikasa",
      "Dreamed of seeing the ocean",
    ],
  },
  {
    name: "فيوليت إيفرغاردن",
    nameEn: "Violet Evergarden",
    search: "Violet Evergarden",
    initial: "V",
    anime: "Violet Evergarden",
    hints: [
      "تعمل كدمية ذكريات آلية",
      "ذراعاها معدنيتان",
      "تكتب الرسائل للناس",
      "تبحث عن معنى «أحبك»",
    ],
    hintsEn: [
      "Works as an Auto Memory Doll",
      "Has articulated metallic prosthetic arms",
      "Translates emotions into heartfelt letters",
      "Searches for the true meaning of 'I love you'",
    ],
  },
  {
    name: "أنيا فورجر",
    nameEn: "Anya Forger",
    search: "Anya Forger",
    initial: "A",
    anime: "Spy x Family",
    hints: [
      "طفلة تقرأ أفكار الآخرين",
      "شعرها وردي وتضع قرنين مخروطيين",
      "تعشق الفول السوداني",
      "تعيش مع جاسوس وقاتلة",
    ],
    hintsEn: [
      "Telepathic girl who can read minds",
      "Pink hair with horn-like hairpins",
      "Absolutely loves peanuts and spy cartoons",
      "Adopted daughter of a spy and an assassin",
    ],
  },
  {
    name: "ليلوش لامبيروج",
    nameEn: "Lelouch Lamperouge",
    search: "Lelouch Lamperouge",
    initial: "L",
    anime: "Code Geass",
    hints: [
      "طالب عبقري في الشطرنج",
      "يمتلك قوة الغياس في عينه",
      "يقود التمرد تحت قناع زيرو",
      "أمير منبوذ من بريطانيا",
    ],
    hintsEn: [
      "Master chess tactician at Ashford Academy",
      "Commands absolute obedience with the Geass",
      "Leads the Black Knights masked as Zero",
      "An exiled imperial prince",
    ],
  },
  {
    name: "أوكابي رينتارو",
    nameEn: "Rintarou Okabe",
    search: "Rintarou Okabe",
    initial: "O",
    anime: "Steins;Gate",
    hints: [
      "يرتدي معطف مختبر أبيض",
      "يدّعي أنه عالم مجنون",
      "يرسل رسائل عبر الزمن",
      "مؤسس مختبر الأدوات المستقبلية",
    ],
    hintsEn: [
      "Always wears a white lab coat",
      "Calls himself the mad scientist Hououin Kyouma",
      "Discovers time-altering D-Mail experiments",
      "Founder of the Future Gadget Lab in Akihabara",
    ],
  },
  {
    name: "ميكاسا أكرمان",
    nameEn: "Mikasa Ackerman",
    search: "Mikasa Ackerman",
    initial: "M",
    anime: "Attack on Titan",
    hints: [
      "ترتدي وشاحاً أحمر دائماً",
      "من أقوى مقاتلي فيلق الاستطلاع",
      "تحمي إيرن بكل قوتها",
      "شعرها أسود قصير",
    ],
    hintsEn: [
      "Treasures a signature red scarf",
      "Top graduate of the 104th Cadet Corps",
      "Protects Eren fiercely on every mission",
      "Bears the formidable Ackerman lineage",
    ],
  },
  {
    name: "دينجي",
    nameEn: "Denji",
    search: "Denji",
    initial: "D",
    anime: "Chainsaw Man",
    hints: [
      "يمتلك حبلاً في صدره",
      "صديقه شيطان صغير يشبه الكلب",
      "شعره أشقر فوضوي",
      "يتحول إلى منشار آلي",
    ],
    hintsEn: [
      "Pulls a starter cord embedded in his chest",
      "Bonded with the small devil Pochita",
      "Messy blond hair and sharp grin",
      "Transforms arms and head into chainsaws",
    ],
  },
  {
    name: "شويو هيناتا",
    nameEn: "Shoyo Hinata",
    search: "Shoyo Hinata",
    initial: "H",
    anime: "Haikyuu!!",
    hints: [
      "شعره برتقالي قصير",
      "يلعب الكرة الطائرة",
      "يقفز عالياً رغم قصر قامته",
      "يحلم بلقب العملاق الصغير",
    ],
    hintsEn: [
      "Bright orange hair and boundless energy",
      "Middle blocker for Karasuno High volleyball",
      "Compensates for height with a huge vertical jump",
      "Inspired by the legendary 'Little Giant'",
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
  seenSearches: ReadonlySet<string>,
  lastSearch?: string,
): {
  answer: Character;
  options: Character[];
  resetSeen: boolean;
} {
  let pool = CHARACTERS.filter((c) => !seenSearches.has(c.search));
  let resetSeen = false;
  if (pool.length === 0) {
    resetSeen = true;
    pool = CHARACTERS.filter((c) => c.search !== lastSearch);
  }
  const answer = pool[Math.floor(Math.random() * pool.length)];
  const distractors = shuffle(CHARACTERS.filter((c) => c.search !== answer.search)).slice(0, 3);
  const options = shuffle([answer, ...distractors]);
  return { answer, options, resetSeen };
}

function saveBestScore(score: number) {
  recordGameResult("g7", score);
}

export default function GuessCharacterGame({ onClose }: { onClose: () => void }) {
  useScrollLock(true);
  const { dict, locale } = useI18n();
  const mg = dict.rooms.miniGames;
  const gc = mg.guessChar;

  const [round, setRound] = useState(() => buildRound(new Set()));
  const [seenSearches, setSeenSearches] = useState<string[]>(() => []);
  const [revealed, setRevealed] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [total, setTotal] = useState(0);
  const [over, setOver] = useState(false);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [imgLoading, setImgLoading] = useState(true);

  const { answer, options } = round;
  const solved = picked === answer.search;
  const optionLetters = locale === "en" ? ["A", "B", "C", "D"] : ["أ", "ب", "ج", "د"];
  const charName = (c: Character) => (locale === "en" ? c.nameEn : c.name);
  const answerName = charName(answer);
  const answerHints = locale === "en" ? answer.hintsEn : answer.hints;

  const pointsForRound = useMemo(() => Math.max(1, HINTS_TO_SHOW - revealed + 1) * 10, [revealed]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    setImgLoading(true);
    setImgUrl(null);
    fetchCharacterByName(answer.search)
      .then((c) => {
        if (cancelled) return;
        setImgUrl(c?.image?.large || null);
        setImgLoading(false);
      })
      .catch(() => {
        if (!cancelled) setImgLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [answer.search]);

  function revealHint() {
    if (picked || revealed >= HINTS_TO_SHOW) return;
    setRevealed((r) => r + 1);
  }

  function pick(searchId: string) {
    if (picked || over) return;
    setPicked(searchId);
    setTotal((t) => t + 1);
    if (searchId === answer.search) {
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
    const updatedSeen = new Set([...seenSearches, answer.search]);
    const nextRound = buildRound(updatedSeen, answer.search);
    setSeenSearches(nextRound.resetSeen ? [answer.search] : Array.from(updatedSeen));
    setRound(nextRound);
    setRevealed(0);
    setPicked(null);
  }

  function restart() {
    setSeenSearches([]);
    setRound(buildRound(new Set()));
    setRevealed(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setLives(3);
    setTotal(0);
    setOver(false);
  }

  const revealStep = picked ? "revealed" : String(Math.min(revealed, HINTS_TO_SHOW));

  return (
    <div
      className="gcg-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={gc.dialogAria}
      onClick={onClose}
    >
      <div className="gcg-modal" onClick={(e) => e.stopPropagation()}>
        <div className="gcg-top">
          <button type="button" className="gcg-close" onClick={onClose} aria-label={mg.closeAria}>
            <X size={16} />
          </button>
          <div className="gcg-title">{gc.title}</div>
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
            <p>{interpolate(gc.answeredSummary, { total })}</p>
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
            <button
              type="button"
              className={`gcg-portrait ${picked ? "revealed" : ""}`}
              data-step={revealStep}
              onClick={revealHint}
              aria-disabled={Boolean(picked)}
              aria-label={picked ? answerName : gc.revealHintAria}
              title={picked ? "" : gc.revealHintTitle}
            >
              {imgLoading && <div className="gcg-portrait-skel">{gc.loadingImg}</div>}
              {!imgLoading && !imgUrl && (
                <div
                  className={`gcg-portrait-fallback ${picked ? "revealed" : ""}`}
                  data-hints={revealed}
                >
                  <svg
                    className="gcg-fallback-svg"
                    viewBox="0 0 180 220"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      cx="90"
                      cy="96"
                      r="64"
                      className="gcg-svg-ring"
                      strokeWidth="1.5"
                      strokeDasharray="6 5"
                    />
                    <circle cx="90" cy="96" r="44" className="gcg-svg-ring-inner" strokeWidth="1" />
                    <circle cx="90" cy="78" r="24" className="gcg-svg-silhouette" />
                    <path
                      d="M44 166C44 134 64 114 90 114C116 114 136 134 136 166V188H44V166Z"
                      className="gcg-svg-silhouette"
                    />
                  </svg>
                  <span className="gcg-fallback-badge">
                    {picked ? answer.initial : locale === "en" ? "?" : "؟"}
                  </span>
                  {picked && <span className="gcg-fallback-series">{answer.anime}</span>}
                </div>
              )}
              {imgUrl && (
                <img
                  className="gcg-portrait-img"
                  src={imgUrl}
                  alt={picked ? answerName : gc.hiddenCharAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgUrl(null)}
                />
              )}
              {!picked && imgUrl && <div className="gcg-portrait-overlay" aria-hidden="true" />}
            </button>
            <p className="gcg-help">
              {picked
                ? solved
                  ? gc.correctMsg
                  : interpolate(gc.correctAnswerIs, { name: answerName })
                : revealed < HINTS_TO_SHOW
                  ? gc.tapImgHint
                  : gc.outOfHints}
            </p>

            <ul className="gcg-hints">
              {answerHints.slice(0, revealed).map((h, i) => (
                <li key={i}>
                  <Lightbulb size={15} aria-hidden="true" /> <span>{h}</span>
                </li>
              ))}
              {picked && !solved && (
                <li className="gcg-hint-anime">
                  <Film size={15} aria-hidden="true" />{" "}
                  <span>
                    {gc.workLabel} <b>{answer.anime}</b>
                  </span>
                </li>
              )}
            </ul>

            <div className="gr-options gcg-options">
              {options.map((o, i) => {
                const isCorrect = picked && o.search === answer.search;
                const isWrongPick = picked === o.search && o.search !== answer.search;
                return (
                  <button
                    key={o.search}
                    type="button"
                    className={`gr-option-btn ${isCorrect ? "correct" : ""} ${isWrongPick ? "wrong" : ""}`}
                    onClick={() => pick(o.search)}
                    disabled={!!picked}
                  >
                    <span className="gr-option-letter">{optionLetters[i]}</span>
                    <span className="gcg-opt-label">{charName(o)}</span>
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
                  {gc.nextQuestion}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
