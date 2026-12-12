import { useEffect, useMemo, useState } from "react";
import { Check, Film, Flame, Heart, Lightbulb, RotateCcw, X } from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";
import "./games-room.css";

const BEST_SCORE_KEY = "otaka:games:best";

type Quote = {
  text: string;
  character: string;
  anime: string;
  hints: string[];
};

const QUOTES: Quote[] = [
  {
    text: "سأصبح ملك القراصنة!",
    character: "مونكي دي لوفي",
    anime: "One Piece",
    hints: [
      "قائد قراصنة قبعة القش",
      "أكل فاكهة الشيطان المطاطية",
      "يرتدي قبعة قش شهيرة",
      "حلمه أن يصبح ملك القراصنة",
    ],
  },
  {
    text: "صدّق نفسك… ليس أنا الذي أؤمن بك، بل أنت الذي يجب أن يؤمن بنفسه!",
    character: "كاكاشي هاتاكي",
    anime: "Naruto",
    hints: ["يغطي عينه اليسرى", "معلّم الفريق السابع", "شعره فضي", "لقبه: ناسخ النينجا"],
  },
  {
    text: "لن أتخلى عن كلمتي أبداً، فهذا طريقي كنينجا!",
    character: "ناروتو أوزوماكي",
    anime: "Naruto",
    hints: ["يفضّل الرامن", "يحمل وحش الذيول التسعة", "يتيم من قرية الورق", "يحلم بأن يصبح هوكاجي"],
  },
  {
    text: "إذا قدّر لك أن تلمس السماء، فلا تخف من الطيران.",
    character: "غوكو",
    anime: "Dragon Ball",
    hints: [
      "من كوكب السايان",
      "يجيد الكاميهاميها",
      "يبحث دائماً عن أقوى الخصوم",
      "امتلك ذيلاً في طفولته",
    ],
  },
  {
    text: "العالم قاسٍ… ولكنه جميل أيضاً.",
    character: "ميكاسا أكرمان",
    anime: "Attack on Titan",
    hints: ["ترتدي وشاحاً أحمر دائماً", "من عائلة أكرمان", "تحمي إيرن دائماً", "من أقوى الجنود"],
  },
  {
    text: "إن لم تخاطر بشيء، فلن تغيّر شيئاً.",
    character: "أرمين أرليرت",
    anime: "Attack on Titan",
    hints: ["شعره أشقر قصير", "مخطط عبقري", "صديق إيرن وميكاسا", "يحلم برؤية البحر"],
  },
  {
    text: "التخلي… أسوأ من الموت.",
    character: "روي موستانغ",
    anime: "Fullmetal Alchemist",
    hints: ["خيميائي اللهب", "عقيد في الجيش", "يرتدي قفازات خاصة", "يطمح ليصبح قائداً"],
  },
  {
    text: "الإنسان لا يستطيع الحصول على شيء دون التضحية بشيء بنفس القيمة.",
    character: "إدوارد إلريك",
    anime: "Fullmetal Alchemist",
    hints: ["يفقد ذراعه ورجله", "خيميائي دولة", "ينزعج من وصفه بالقصير", "يبحث عن حجر الفلاسفة"],
  },
  {
    text: "أنا سأصبح إله العالم الجديد.",
    character: "لايت ياغامي",
    anime: "Death Note",
    hints: ["طالب متفوق", "يمتلك دفتراً قاتلاً", "لقبه Kira", "خصمه المحقق L"],
  },
  {
    text: "الحلوى تساعدني على التفكير.",
    character: "L",
    anime: "Death Note",
    hints: ["يجلس بطريقة غريبة", "محقق عبقري", "يفضّل الحلويات", "يخفي هويته الحقيقية"],
  },
  {
    text: "لكمة واحدة… تكفي.",
    character: "سايتاما",
    anime: "One Punch Man",
    hints: ["أصلع الرأس", "بطل هاوٍ", "لا يجد تحدياً حقيقياً", "تدريبه اليومي 100 تمرين"],
  },
  {
    text: "إن كنت ستقتل شيطاناً، فاقطع رأسه!",
    character: "تانجيرو كامادو",
    anime: "Demon Slayer",
    hints: ["حاسة شم حادة", "يرتدي قرطاً بنقش الشمس", "قاتل شياطين", "يحمي أخته الشيطانة"],
  },
  {
    text: "لا يهم كم تسقط، المهم أن تنهض دائماً.",
    character: "روك لي",
    anime: "Naruto",
    hints: [
      "لا يستطيع استخدام النينجيتسو",
      "خبير في التايجيتسو",
      "شعره أسود قصير",
      "تلميذ غاي سينسي",
    ],
  },
  {
    text: "الأعز عندي أن أموت وأنا أدافع عمّن أحب.",
    character: "زورو",
    anime: "One Piece",
    hints: ["يقاتل بثلاثة سيوف", "يفقد الاتجاهات بسهولة", "شعره أخضر", "يحلم بأن يصبح أعظم مبارز"],
  },
  {
    text: "قلبي يخفق… إذاً أنا حيّ، وسأقاتل!",
    character: "إيرن ياغر",
    anime: "Attack on Titan",
    hints: [
      "يكره العمالقة بشدة",
      "يمتلك قوة تحول خاصة",
      "يحمل مفتاحاً معلقاً",
      "بطل العمل الرئيسي",
    ],
  },
  {
    text: "الصداقة هي أعظم قوة في العالم.",
    character: "غون فريكس",
    anime: "Hunter x Hunter",
    hints: ["شعره أخضر شائك", "يبحث عن والده", "صياد مبتدئ موهوب", "أعز أصدقائه كيلوا"],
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

function buildRound(excludeText?: string) {
  const pool = QUOTES.filter((q) => q.text !== excludeText);
  const answer = pool[Math.floor(Math.random() * pool.length)];
  const distractorPool: Quote[] = [];
  const seen = new Set<string>([answer.character]);
  for (const q of shuffle(QUOTES)) {
    if (seen.has(q.character)) continue;
    seen.add(q.character);
    distractorPool.push(q);
    if (distractorPool.length >= 3) break;
  }
  const options = shuffle([answer, ...distractorPool]);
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

export default function WhoSaidItGame({ onClose }: { onClose: () => void }) {
  useScrollLock(true);
  const [round, setRound] = useState(() => buildRound());
  const [revealed, setRevealed] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [total, setTotal] = useState(0);
  const [over, setOver] = useState(false);

  const { answer, options } = round;
  const solved = picked === answer.character;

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

  function pick(name: string) {
    if (picked || over) return;
    setPicked(name);
    setTotal((t) => t + 1);
    if (name === answer.character) {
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
    setRound(buildRound(answer.text));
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

  return (
    <div
      className="gcg-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="من قال هذا؟"
      onClick={onClose}
    >
      <div className="gcg-modal" onClick={(e) => e.stopPropagation()}>
        <div className="gcg-top">
          <button type="button" className="gcg-close" onClick={onClose} aria-label="إغلاق">
            <X size={16} />
          </button>
          <div className="gcg-title">من قال هذا؟</div>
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
            <p>أجبت على {total} اقتباس في هذه الجلسة</p>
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
            <div className="gcg-quote-card">
              <span className="gcg-quote-mark" aria-hidden="true">
                ”
              </span>
              <p className="gcg-quote-text">{answer.text}</p>
              <span className="gcg-quote-mark end" aria-hidden="true">
                “
              </span>
            </div>

            <p className="gcg-help">
              {picked
                ? solved
                  ? `صحيح — قائل الاقتباس: ${answer.character} (${answer.anime})`
                  : `الإجابة الصحيحة: ${answer.character} (${answer.anime})`
                : revealed < HINTS_TO_SHOW
                  ? "اضغط على «تلميح إضافي» عند الحاجة، وكلما قلّت التلميحات ارتفع رصيدك"
                  : "استنفدت التلميحات، اختر الإجابة الآن"}
            </p>

            <ul className="gcg-hints">
              {answer.hints.slice(0, revealed).map((h, i) => (
                <li key={i}>
                  <Lightbulb size={15} aria-hidden="true" /> <span>{h}</span>
                </li>
              ))}
              {picked && (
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
                const isCorrect = picked && o.character === answer.character;
                const isWrongPick = picked === o.character && o.character !== answer.character;
                return (
                  <button
                    key={o.character}
                    type="button"
                    className={`gr-option-btn ${isCorrect ? "correct" : ""} ${isWrongPick ? "wrong" : ""}`}
                    onClick={() => pick(o.character)}
                    disabled={!!picked}
                  >
                    <span className="gr-option-letter">{OPTION_LETTERS[i]}</span>
                    <span className="gcg-opt-label">{o.character}</span>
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
                  الاقتباس التالي
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
