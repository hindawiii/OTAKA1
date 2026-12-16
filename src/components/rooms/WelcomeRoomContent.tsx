import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Compass, BookOpen, ShieldCheck, Users } from "lucide-react";
import { GAMES } from "./game-catalog";
import { interpolate, useI18n } from "@/lib/i18n";

type Props = { tab: number; color?: string; colorAlt?: string; inkColor?: string };

const TRACK_ROUTES: Record<
  "jp" | "en" | "drawing" | "anime" | "games",
  { kind: "room" | "section"; target: string }
> = {
  jp: { kind: "room", target: "jp" },
  en: { kind: "room", target: "en" },
  drawing: { kind: "room", target: "drawing" },
  anime: { kind: "section", target: "anime" },
  games: { kind: "section", target: "games" },
};

export default function WelcomeRoomContent({ tab }: Props) {
  const { dict } = useI18n();
  const wr = dict.rooms.welcomeRoom;

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showResult, setShowResult] = useState(false);

  const recommendedKey = (answers[0] || answers[1] || "jp") as keyof typeof TRACK_ROUTES;
  const routeTarget = TRACK_ROUTES[recommendedKey] || TRACK_ROUTES.jp;
  const rec = wr.tracks[recommendedKey] || wr.tracks.jp;

  if (tab === 0) {
    return (
      <section className="lr-section room-theme-welcome">
        <h3 className="lr-title">{wr.guideTitle}</h3>
        <div className="wr-guide">
          {wr.guide.map((g, i) => (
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
        <h3 className="lr-title">{wr.quizTitle}</h3>
        <div className="wr-quiz">
          {wr.quiz.map((q, i) => (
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
            {wr.showRecBtn}
          </button>

          {showResult && (
            <div className="wr-guide-card wr-guide-highlight">
              <div className="wr-guide-icon" aria-hidden="true">
                <BookOpen size={20} />
              </div>
              <div className="wr-guide-body">
                <h4>{interpolate(wr.recPrefix, { title: rec.title })}</h4>
                <p className="wr-guide-desc">{rec.desc}</p>
                {routeTarget.kind === "room" ? (
                  <Link
                    to="/room/$id"
                    params={{ id: routeTarget.target }}
                    className="ogr-back-btn wr-result-link"
                  >
                    {wr.goToRoom}
                  </Link>
                ) : (
                  <Link
                    to="/dashboard"
                    search={{ section: routeTarget.target as "anime" | "games" }}
                    className="ogr-back-btn wr-result-link"
                  >
                    {wr.openSection}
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
        <h3 className="lr-title">{wr.rulesTitle}</h3>
        <div className="wr-rules">
          {wr.rules.map((r, i) => (
            <div key={i} className="wr-rule">
              <div className="wr-rule-num">{i + 1}</div>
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
      <h3 className="lr-title">{wr.introTitle}</h3>
      <div className="wr-intro">
        <div className="wr-intro-card">
          <div className="wr-intro-head">
            <Users size={18} className="wr-intro-icon" aria-hidden="true" />
            <h4>{wr.introCardTitle}</h4>
          </div>
          <ul>
            {wr.introItems.map((it, j) => (
              <li key={j}>{interpolate(it, { count: GAMES.length })}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
