import { useEffect, useMemo, useState } from "react";
import { Check, Film, Flame, Heart, Lightbulb, RotateCcw, X } from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";
import { fetchCharacterByName } from "@/lib/anilist";
import "./games-room.css";

const BEST_SCORE_KEY = "otaka:games:best";

type Character = {
  name: string;
  search: string; // AniList search key
  initial: string;
  anime: string;
  hints: string[];
};

const CHARACTERS: Character[] = [
  {
    name: "مونكي دي لوفي",
    search: "Monkey D. Luffy",
    initial: "L",
    anime: "One Piece",
    hints: [
      "يرتدي قبعة قش شهيرة",
      "قائد مجموعة قراصنة",
      "أكل فاكهة مطاطية",
      "يحلم أن يصبح ملك القراصنة",
    ],
  },
  {
    name: "ناروتو أوزوماكي",
    search: "Naruto Uzumaki",
    initial: "N",
    anime: "Naruto",
    hints: ["يتيم من قرية الورق", "يحمل وحش الذيول التسعة", "يفضّل الرامن", "يحلم بأن يصبح هوكاجي"],
  },
  {
    name: "غوكو",
    search: "Son Goku",
    initial: "G",
    anime: "Dragon Ball",
    hints: [
      "يمتلك ذيلاً في طفولته",
      "يبحث دائماً عن خصم أقوى",
      "يجيد تقنية الكاميهاميها",
      "من كوكب السايان",
    ],
  },
  {
    name: "ليفاي أكرمان",
    search: "Levi Ackerman",
    initial: "A",
    anime: "Attack on Titan",
    hints: [
      "أقصر أبطال العمل",
      "أقوى جندي بشري",
      "قائد الفرقة الاستطلاعية",
      "شديد الحرص على النظافة",
    ],
  },
  {
    name: "نيزوكو كامادو",
    search: "Nezuko Kamado",
    initial: "N",
    anime: "Demon Slayer",
    hints: [
      "تضع قطعة خيزران في فمها",
      "أخت البطل الصغرى",
      "شيطانة لا تأكل البشر",
      "تستعيد قوتها بالنوم",
    ],
  },
  {
    name: "إيتشيغو كوروساكي",
    search: "Ichigo Kurosaki",
    initial: "I",
    anime: "Bleach",
    hints: ["شعره برتقالي طبيعي", "شينيغامي بديل", "يحمل سيفاً ضخماً", "يرى الأرواح منذ الطفولة"],
  },
  {
    name: "سايتاما",
    search: "Saitama",
    initial: "S",
    anime: "One Punch Man",
    hints: [
      "أصلع الرأس",
      "ينهي خصومه بلكمة واحدة",
      "بطل هاوٍ",
      "تدريبه اليومي 100 تمرين وجري 10 كم",
    ],
  },
  {
    name: "إدوارد إلريك",
    search: "Edward Elric",
    initial: "E",
    anime: "Fullmetal Alchemist",
    hints: ["يفقد ذراعه ورجله", "خيميائي دولة", "يسعى لاسترجاع جسد أخيه", "ينزعج من وصفه بالقصير"],
  },
  {
    name: "لايت ياغامي",
    search: "Light Yagami",
    initial: "K",
    anime: "Death Note",
    hints: ["طالب متفوق", "يمتلك دفتراً قاتلاً", "يلقب بـ Kira", "خصمه المحقق L"],
  },
  {
    name: "غون فريكس",
    search: "Gon Freecss",
    initial: "G",
    anime: "Hunter x Hunter",
    hints: ["شعره أخضر شائك", "يبحث عن والده", "صياد مبتدئ موهوب", "أعز أصدقائه كيلوا"],
  },
  {
    name: "تانجيرو كامادو",
    search: "Tanjiro Kamado",
    initial: "T",
    anime: "Demon Slayer",
    hints: ["يمتلك حاسة شم حادة", "يرتدي قرطاً بنقش الشمس", "قاتل شياطين", "يحمي أخته الشيطانة"],
  },
  {
    name: "زورو",
    search: "Roronoa Zoro",
    initial: "Z",
    anime: "One Piece",
    hints: ["يقاتل بثلاثة سيوف", "يفقد الاتجاهات بسهولة", "شعره أخضر", "يحلم بأن يصبح أعظم مبارز"],
  },
];

const OPTION_LETTERS = ["أ", "ب", "ج", "د"];
const HINTS_TO_SHOW = 4;

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildRound(exclude?: string) {
  const pool = CHARACTERS.filter((c) => c.name !== exclude);
  const answer = pool[Math.floor(Math.random() * pool.length)];
  const distractors = shuffle(CHARACTERS.filter((c) => c.name !== answer.name)).slice(0, 3);
  const options = shuffle([answer, ...distractors]);
  return { answer, options };
}

function saveBestScore(score: number) {
  try {
    const prev = Number(window.localStorage.getItem(BEST_SCORE_KEY) || "0");
    if (score > prev) window.localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // ignore storage limits
  }
}

export default function GuessCharacterGame({ onClose }: { onClose: () => void }) {
  useScrollLock(true);
  const [round, setRound] = useState(() => buildRound());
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
  const solved = picked === answer.name;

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

  function pick(name: string) {
    if (picked || over) return;
    setPicked(name);
    setTotal((t) => t + 1);
    if (name === answer.name) {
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
    setRound(buildRound(answer.name));
    setRevealed(0);
    setPicked(null);
  }

  function restart() {
    setRound(buildRound());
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
      aria-label="خمن الشخصية"
      onClick={onClose}
    >
      <div className="gcg-modal" onClick={(e) => e.stopPropagation()}>
        <div className="gcg-top">
          <button type="button" className="gcg-close" onClick={onClose} aria-label="إغلاق">
            <X size={16} />
          </button>
          <div className="gcg-title">خمن الشخصية</div>
          <div className="gcg-lives" aria-label={`المحاولات المتبقية ${lives}`}>
            {Array.from({ length: 3 }).map((_, i) => (
              <Heart key={i} size={18} className={`gcg-heart ${i < lives ? "on" : "off"}`} />
            ))}
          </div>
        </div>

        <div className="gcg-stats tabular-nums">
          <div className="gcg-stat">
            <span>النقاط</span>
            <b>{score}</b>
          </div>
          <div className="gcg-stat">
            <span>التتابع</span>
            <b className="gcg-streak-val">
              <Flame size={14} aria-hidden="true" /> {streak}
            </b>
          </div>
          <div className="gcg-stat">
            <span>الجولات</span>
            <b>{total}</b>
          </div>
          <div className="gcg-stat">
            <span>قيمة الجولة</span>
            <b>+{pointsForRound}</b>
          </div>
        </div>

        {over ? (
          <div className="gcg-over">
            <h2>انتهت الجولة</h2>
            <div className="gr-score-circle">
              <div className="gr-score-value tabular-nums">{score}</div>
            </div>
            <p>أجبت على {total} جولة في هذه الجلسة</p>
            <div className="gr-actions">
              <button type="button" className="gr-action primary gcg-inline-btn" onClick={restart}>
                <RotateCcw size={16} aria-hidden="true" />
                <span>العب مجدداً</span>
              </button>
              <button type="button" className="gr-action secondary" onClick={onClose}>
                إغلاق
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
              aria-label={picked ? answer.name : "اضغط لكشف تلميح جديد"}
              title={picked ? "" : "اضغط لكشف تلميح"}
            >
              {imgLoading && <div className="gcg-portrait-skel">جارٍ التحميل...</div>}
              {!imgLoading && !imgUrl && (
                <div className="gcg-portrait-fallback">{picked ? answer.initial : "؟"}</div>
              )}
              {imgUrl && (
                <img
                  className="gcg-portrait-img"
                  src={imgUrl}
                  alt={picked ? answer.name : "شخصية مخفية"}
                  referrerPolicy="no-referrer"
                  onError={() => setImgUrl(null)}
                />
              )}
              {!picked && imgUrl && <div className="gcg-portrait-overlay" aria-hidden="true" />}
            </button>
            <p className="gcg-help">
              {picked
                ? solved
                  ? "إجابة صحيحة"
                  : `الإجابة الصحيحة: ${answer.name}`
                : revealed < HINTS_TO_SHOW
                  ? "اضغط على الصورة لكشف تلميح جديد، مع نقصان النقاط مقابل كل تلميح"
                  : "استنفدت التلميحات، اختر الشخصية الآن"}
            </p>

            <ul className="gcg-hints">
              {answer.hints.slice(0, revealed).map((h, i) => (
                <li key={i}>
                  <Lightbulb size={15} aria-hidden="true" /> <span>{h}</span>
                </li>
              ))}
              {picked && !solved && (
                <li className="gcg-hint-anime">
                  <Film size={15} aria-hidden="true" />{" "}
                  <span>
                    العمل: <b>{answer.anime}</b>
                  </span>
                </li>
              )}
            </ul>

            <div className="gr-options gcg-options">
              {options.map((o, i) => {
                const isCorrect = picked && o.name === answer.name;
                const isWrongPick = picked === o.name && o.name !== answer.name;
                return (
                  <button
                    key={o.name}
                    type="button"
                    className={`gr-option-btn ${isCorrect ? "correct" : ""} ${isWrongPick ? "wrong" : ""}`}
                    onClick={() => pick(o.name)}
                    disabled={!!picked}
                  >
                    <span className="gr-option-letter">{OPTION_LETTERS[i]}</span>
                    <span className="gcg-opt-label">{o.name}</span>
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
                  <span>تلميح إضافي ({HINTS_TO_SHOW - revealed} متبقٍ)</span>
                </button>
              )}
              {picked && (
                <button type="button" className="gr-action primary" onClick={next}>
                  السؤال التالي
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
