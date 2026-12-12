import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Compass, BookOpen, ShieldCheck, Users } from "lucide-react";
import { GAMES } from "./game-catalog";

type Props = { tab: number; color?: string; colorAlt?: string; inkColor?: string };

const GUIDE = [
  {
    title: "ما الذي يقدمه تطبيق OTAKA؟",
    text: "منصة عربية تجمع غرف تعلّم اللغات (اليابانية، الإنجليزية، والعربية الفصحى)، ودروس الرسم، ومتابعة الأنمي والمانجا، والألعاب التفاعلية.",
  },
  {
    title: "كيف تبدأ داخل الساحة؟",
    text: "تعرّف على المسار المناسب من اختبار تحديد المسار هنا، ثم ادخل إلى غرفة اللغة أو الرسم لمتابعة الدروس وتجربة النطق المباشر.",
  },
  {
    title: "قائمة المتابعة الشخصية",
    text: "يمكنك تسجيل ما تشاهده أو تقرؤه في قسم الأنمي ومتابعة تقدم الحلقات تلقائياً من داخل ملفك الشخصي.",
  },
  {
    title: "الرسائل والمجموعات",
    text: "افتح قسم الرسائل للتواصل الفوري مع الأعضاء أو إنشاء مجموعات دراسة ونقاش خاصة.",
  },
];

const QUIZ = [
  {
    q: "ما هدفك الأول في OTAKA؟",
    opts: [
      { label: "تعلّم اليابانية وقراءتها", track: "jp" },
      { label: "تحسين مهارات الرسم", track: "drawing" },
      { label: "متابعة الأنمي والمانجا", track: "anime" },
      { label: "الألعاب والاختبارات", track: "games" },
    ],
  },
  {
    q: "ما مستواك الحالي في اليابانية؟",
    opts: [
      { label: "مبتدئ من الصفر", track: "jp" },
      { label: "أعرف الهيراغانا فقط", track: "jp" },
      { label: "أركز على المفردات والمحادثة", track: "en" },
      { label: "لست مهتماً بتعلّم اللغة الآن", track: "anime" },
    ],
  },
] as const;

const TRACK_INFO: Record<
  string,
  { title: string; desc: string; kind: "room" | "section"; target: string }
> = {
  jp: {
    title: "غرفة تعلّم اليابانية",
    desc: "ابدأ بجدول الهيراغانا والكاتاكانا واستمع للنطق مباشرة، ثم جرّب الجمل اليومية.",
    kind: "room",
    target: "jp",
  },
  en: {
    title: "غرفة تعلّم الإنجليزية",
    desc: "طوّر رصيدك من الجمل اليومية وقواعد المحادثة الأساسية.",
    kind: "room",
    target: "en",
  },
  drawing: {
    title: "غرفة تعلّم الرسم",
    desc: "ابدأ بدروس رسم الوجه والعيون وشارك في التحديات الأسبوعية.",
    kind: "room",
    target: "drawing",
  },
  anime: {
    title: "قسم الأنمي والمانجا",
    desc: "تصفّح جدول الحلقات القادمة والأعمال الرائجة ورتّب قائمة متابعتك.",
    kind: "section",
    target: "anime",
  },
  games: {
    title: "قسم الألعاب",
    desc: "اختبر معرفتك باللغات اليابانية والإنجليزية وشخصيات واقتباسات الأنمي في جولات تفاعلية.",
    kind: "section",
    target: "games",
  },
};

const RULES = [
  {
    n: "1",
    title: "الاحترام المتبادل",
    text: "التعامل بلباقة مع جميع الأعضاء باختلاف مستوياتهم واهتماماتهم.",
  },
  {
    n: "2",
    title: "تنبيه الحرق (سبويلر)",
    text: "اذكر عنوان العمل واكتب تنبيه [حرق] قبل مناقشة أي أحداث مهمة.",
  },
  {
    n: "3",
    title: "محتوى مناسب للجميع",
    text: "الحفاظ على محتوى آمن ولائق في جميع الغرف العامة والمحادثات.",
  },
  {
    n: "4",
    title: "تخصيص الغرف",
    text: "الالتزام بموضوع كل غرفة تعليمية لتسهيل المراجعة والفهم على بقية الأعضاء.",
  },
];

const INTRO = [
  {
    title: "محتوى OTAKA الفعلي",
    items: [
      "5 غرف تفاعلية (اليابانية، الإنجليزية، العربية، الاستقبال، الرسم)",
      "دليل رسمي لمشاهدة الأنمي وقراءة المانجا وتوقيت الحلقات عبر AniList",
      `${GAMES.length} ألعاب تفاعلية للغات وشخصيات واقتباسات الأنمي`,
      "قائمة متابعة محلية مرتبطة بالملف الشخصي",
    ],
  },
];

export default function WelcomeRoomContent({ tab }: Props) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showResult, setShowResult] = useState(false);

  const recommendedKey = answers[0] || answers[1] || "jp";
  const rec = TRACK_INFO[recommendedKey] || TRACK_INFO.jp;

  if (tab === 0) {
    return (
      <section className="lr-section room-theme-welcome">
        <h3 className="lr-title">دليل البداية</h3>
        <div className="wr-guide">
          {GUIDE.map((g, i) => (
            <div key={i} className="wr-guide-card">
              <div className="wr-guide-icon" aria-hidden="true">
                <Compass size={20} />
              </div>
              <div>
                <h4>{g.title}</h4>
                <p>{g.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (tab === 1) {
    return (
      <section className="lr-section room-theme-welcome">
        <h3 className="lr-title">تحديد المسار الأنسب لك</h3>
        <div className="wr-quiz">
          {QUIZ.map((q, i) => (
            <div key={i} className="wr-quiz-card">
              <div className="wr-quiz-q">
                {i + 1}. {q.q}
              </div>
              <div className="wr-quiz-opts">
                {q.opts.map((o) => {
                  const selected = answers[i] === o.track;
                  return (
                    <button
                      key={o.label}
                      type="button"
                      className={`wr-quiz-opt ${selected ? "selected" : ""}`}
                      aria-pressed={selected}
                      onClick={() => {
                        setAnswers((prev) => ({ ...prev, [i]: o.track }));
                        setShowResult(false);
                      }}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <button type="button" className="wr-quiz-submit" onClick={() => setShowResult(true)}>
            عرض التوصية المناسبة
          </button>

          {showResult && (
            <div className="wr-guide-card wr-guide-highlight">
              <div className="wr-guide-icon" aria-hidden="true">
                <BookOpen size={20} />
              </div>
              <div className="wr-guide-body">
                <h4>ننصح بالبدء في: {rec.title}</h4>
                <p className="wr-guide-desc">{rec.desc}</p>
                {rec.kind === "room" ? (
                  <Link
                    to="/room/$id"
                    params={{ id: rec.target }}
                    className="ogr-back-btn wr-result-link"
                  >
                    الانتقال إلى الغرفة
                  </Link>
                ) : (
                  <Link
                    to="/dashboard"
                    search={{ section: rec.target as "anime" | "games" }}
                    className="ogr-back-btn wr-result-link"
                  >
                    فتح القسم الآن
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  if (tab === 2) {
    return (
      <section className="lr-section room-theme-welcome">
        <h3 className="lr-title">قواعد الساحة</h3>
        <div className="wr-rules">
          {RULES.map((r, i) => (
            <div key={i} className="wr-rule">
              <div className="wr-rule-num">{r.n}</div>
              <div>
                <h4>
                  <ShieldCheck size={14} className="wr-rule-icon" aria-hidden="true" />
                  <span>{r.title}</span>
                </h4>
                <p>{r.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="lr-section room-theme-welcome">
      <h3 className="lr-title">نظرة عامة على الساحة</h3>
      <div className="wr-intro">
        {INTRO.map((b, i) => (
          <div key={i} className="wr-intro-card">
            <div className="wr-intro-head">
              <Users size={18} className="wr-intro-icon" aria-hidden="true" />
              <h4>{b.title}</h4>
            </div>
            <ul>
              {b.items.map((it, j) => (
                <li key={j}>{it}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
