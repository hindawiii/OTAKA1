import { useMemo, useState } from "react";
import {
  Activity,
  BookOpen,
  Bot,
  Briefcase,
  Calendar,
  Car,
  ChevronDown,
  ChevronLeft,
  Clock,
  CloudSun,
  Coffee,
  Compass,
  Cpu,
  Feather,
  Globe,
  GraduationCap,
  Hash,
  HeartPulse,
  Home,
  Layers,
  Lock,
  MapPin,
  MessageCircle,
  Mic,
  Palette,
  PawPrint,
  Repeat,
  Shirt,
  ShoppingBag,
  Signpost,
  Smile,
  Sparkles,
  Sprout,
  Train,
  Trophy,
  Tv,
  User,
  Users,
  Utensils,
  Wrench,
} from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";
import type { JpSrsStats } from "@/lib/jp-srs";
import { computeUnitStars } from "@/lib/language-progress";
import {
  HIRAGANA_KATAKANA_UNIT_COUNTS,
  JP_DOMAINS,
  JP_DOMAIN_STATS,
  JP_LEARNING_UNITS,
  getJpDomainIdForUnit,
  getJpDomainText,
  getJpUnitText,
  type JpDomainIconKey,
  type JpDomainId,
  type JpDomainMeta,
  type JpLearningUnit,
  type JpUnitIconKey,
} from "./jp-units";

type DomainFilter = "all" | "n5" | "n4" | "culture";

export interface JpPathHubProps {
  practicedIds: ReadonlySet<string>;
  hiraganaDone: number;
  katakanaDone: number;
  grammarDone: number;
  grammarTotal: number;
  activeUnitId: string;
  srsStats: JpSrsStats;
  onOpenKana: (kind: "hiragana" | "katakana") => void;
  onOpenUnit: (unitId: string) => void;
  onOpenGrammar: () => void;
  onOpenSrs: () => void;
  onOpenAiCoach: () => void;
  onOpenShadowing: () => void;
}

function UnitIcon({ icon }: { icon: JpUnitIconKey }) {
  switch (icon) {
    case "greetings":
      return <MessageCircle size={17} aria-hidden="true" />;
    case "pronouns":
      return <User size={17} aria-hidden="true" />;
    case "numbers":
      return <Hash size={17} aria-hidden="true" />;
    case "colors":
      return <Palette size={17} aria-hidden="true" />;
    case "time":
      return <Clock size={17} aria-hidden="true" />;
    case "days":
      return <Calendar size={17} aria-hidden="true" />;
    case "family":
      return <Users size={17} aria-hidden="true" />;
    case "verbs":
      return <Activity size={17} aria-hidden="true" />;
    case "adjectives":
      return <Feather size={17} aria-hidden="true" />;
    case "feelings":
      return <Smile size={17} aria-hidden="true" />;
    case "food":
      return <Utensils size={17} aria-hidden="true" />;
    case "drink":
      return <Coffee size={17} aria-hidden="true" />;
    case "home":
      return <Home size={17} aria-hidden="true" />;
    case "weather":
      return <CloudSun size={17} aria-hidden="true" />;
    case "clothes":
      return <Shirt size={17} aria-hidden="true" />;
    case "shopping":
      return <ShoppingBag size={17} aria-hidden="true" />;
    case "transit":
      return <Train size={17} aria-hidden="true" />;
    case "signs":
      return <Signpost size={17} aria-hidden="true" />;
    case "places":
      return <MapPin size={17} aria-hidden="true" />;
    case "health":
      return <HeartPulse size={17} aria-hidden="true" />;
    case "school":
      return <GraduationCap size={17} aria-hidden="true" />;
    case "globe":
      return <Globe size={17} aria-hidden="true" />;
    case "work":
      return <Briefcase size={17} aria-hidden="true" />;
    case "sports":
      return <Trophy size={17} aria-hidden="true" />;
    case "tech":
      return <Cpu size={17} aria-hidden="true" />;
    case "tools":
      return <Wrench size={17} aria-hidden="true" />;
    case "car":
      return <Car size={17} aria-hidden="true" />;
    case "wildlife":
      return <PawPrint size={17} aria-hidden="true" />;
    case "plants":
      return <Sprout size={17} aria-hidden="true" />;
    case "kanji":
      return <Layers size={17} aria-hidden="true" />;
    case "culture":
      return <Sparkles size={17} aria-hidden="true" />;
    case "anime":
      return <Tv size={17} aria-hidden="true" />;
  }
}

function DomainIcon({ icon }: { icon: JpDomainIconKey }) {
  switch (icon) {
    case "compass":
      return <Compass size={17} aria-hidden="true" />;
    case "activity":
      return <Activity size={17} aria-hidden="true" />;
    case "mapPin":
      return <MapPin size={17} aria-hidden="true" />;
    case "layers":
      return <Layers size={17} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles size={17} aria-hidden="true" />;
    case "utensils":
      return <Utensils size={17} aria-hidden="true" />;
    case "home":
      return <Home size={17} aria-hidden="true" />;
    case "cloudSun":
      return <CloudSun size={17} aria-hidden="true" />;
    case "shoppingBag":
      return <ShoppingBag size={17} aria-hidden="true" />;
    case "heartPulse":
      return <HeartPulse size={17} aria-hidden="true" />;
    case "graduationCap":
      return <GraduationCap size={17} aria-hidden="true" />;
    case "pawPrint":
      return <PawPrint size={17} aria-hidden="true" />;
    case "briefcase":
      return <Briefcase size={17} aria-hidden="true" />;
    case "cpu":
      return <Cpu size={17} aria-hidden="true" />;
  }
}

function MasteryStars({ filled, label }: { filled: 0 | 1 | 2 | 3; label: string }) {
  return (
    <span className="jpr-mastery-bars" aria-label={label}>
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          className={`jpr-mastery-bar ${n <= filled ? "filled" : ""}`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

function matchesDomainFilter(domain: JpDomainMeta, filter: DomainFilter): boolean {
  if (filter === "all") return true;
  if (filter === "n5") return domain.level === "N5";
  if (filter === "n4") return domain.level === "N4";
  return domain.id === "arts_culture";
}

export default function JpPathHub({
  practicedIds,
  hiraganaDone,
  katakanaDone,
  grammarDone,
  grammarTotal,
  activeUnitId,
  srsStats,
  onOpenKana,
  onOpenUnit,
  onOpenGrammar,
  onOpenSrs,
  onOpenAiCoach,
  onOpenShadowing,
}: JpPathHubProps) {
  const { locale, dict } = useI18n();
  const lr = dict.rooms.languageRoom;
  const hub = lr.jpHub;
  const dm = lr.jpDomains;

  const [filter, setFilter] = useState<DomainFilter>("all");
  const [collapsedDomains, setCollapsedDomains] = useState<Record<string, boolean>>({});
  const [roadmapOpen, setRoadmapOpen] = useState<boolean>(false);
  const [expandedLockedId, setExpandedLockedId] = useState<JpDomainId | null>(null);

  const unitDoneCount = (unit: JpLearningUnit) =>
    unit.items.reduce((sum, item) => sum + (practicedIds.has(item.id) ? 1 : 0), 0);

  const unitsByDomain = useMemo(() => {
    const map = new Map<JpDomainId, JpLearningUnit[]>();
    for (const unit of JP_LEARNING_UNITS) {
      const domainId = getJpDomainIdForUnit(unit);
      const list = map.get(domainId);
      if (list) list.push(unit);
      else map.set(domainId, [unit]);
    }
    return map;
  }, []);

  const liveDomains = useMemo(
    () =>
      JP_DOMAINS.filter(
        (d) =>
          d.status === "live" &&
          d.id !== "arts_culture" &&
          (unitsByDomain.get(d.id)?.length ?? 0) > 0 &&
          matchesDomainFilter(d, filter),
      ),
    [filter, unitsByDomain],
  );

  const lockedDomains = useMemo(
    () => JP_DOMAINS.filter((d) => d.status !== "live" && matchesDomainFilter(d, filter)),
    [filter],
  );

  const animeUnit = JP_LEARNING_UNITS.find((u) => u.id === "anime_lexicon");
  const cultureExtraUnits = (unitsByDomain.get("arts_culture") ?? []).filter(
    (u) => u.id !== "anime_lexicon",
  );
  const showAnimeSection =
    Boolean(animeUnit) && (filter === "all" || filter === "n5" || filter === "culture");
  const showBasicsPhases = filter === "all" || filter === "n5";

  const allUnitsDone = JP_LEARNING_UNITS.reduce((sum, u) => sum + unitDoneCount(u), 0);
  const allUnitsTotal = JP_LEARNING_UNITS.reduce((sum, u) => sum + u.items.length, 0);
  const animeDone = animeUnit ? unitDoneCount(animeUnit) : 0;

  // Progress math stays strictly computed from live, populated items only.
  const totalItems =
    HIRAGANA_KATAKANA_UNIT_COUNTS.hiraganaTotal +
    HIRAGANA_KATAKANA_UNIT_COUNTS.katakanaTotal +
    allUnitsTotal +
    grammarTotal;
  const totalDone = hiraganaDone + katakanaDone + allUnitsDone + grammarDone;
  const overallPct = totalItems > 0 ? Math.min(100, Math.round((totalDone / totalItems) * 100)) : 0;

  const activeUnit =
    JP_LEARNING_UNITS.find((u) => u.id === activeUnitId) ??
    JP_LEARNING_UNITS.find((u) => unitDoneCount(u) < u.items.length) ??
    JP_LEARNING_UNITS[0];
  const activeUnitText = getJpUnitText(activeUnit, locale);

  const soundsDone =
    hiraganaDone + katakanaDone >=
    (HIRAGANA_KATAKANA_UNIT_COUNTS.hiraganaTotal + HIRAGANA_KATAKANA_UNIT_COUNTS.katakanaTotal) *
      0.5;
  const grammarStarted = grammarDone > 0;
  const animeStarted = animeDone > 0;

  const ChevronIcon = ChevronLeft;

  const srsSub =
    srsStats.dueNow > 0
      ? interpolate(hub.srsDueSub, {
          due: srsStats.dueNow,
          mastered: srsStats.masteredCount,
        })
      : hub.srsCaughtUpSub;

  const toggleDomainCollapse = (domainId: JpDomainId) => {
    setCollapsedDomains((prev) => ({ ...prev, [domainId]: !prev[domainId] }));
  };

  const renderRailUnits = (units: JpLearningUnit[]) => (
    <ul className="jpr-rail-list">
      {units.map((unit) => {
        const done = unitDoneCount(unit);
        const total = unit.items.length;
        const stars = computeUnitStars(done, total);
        const isActive = unit.id === activeUnit.id;
        const isDone = done >= total && total > 0;
        const text = getJpUnitText(unit, locale);

        return (
          <li key={unit.id} className="jpr-rail-item">
            <div className="jpr-rail-gutter" aria-hidden="true">
              <span className="jpr-rail-line" />
              <span
                className={`jpr-rail-dot ${isActive ? "active" : isDone || done > 0 ? "done" : ""}`}
              />
            </div>

            <div className="jpr-row-slot">
              <button
                type="button"
                className={`jpr-row-btn ${isActive ? "is-active" : ""}`}
                onClick={() => onOpenUnit(unit.id)}
              >
                <div className="jpr-row-lead">
                  <span
                    className={`jpr-unit-badge ${
                      isActive ? "tone-active" : done > 0 ? "tone-teal" : ""
                    }`}
                  >
                    <UnitIcon icon={unit.icon} />
                  </span>
                  <div className="jpr-row-text">
                    <div className="jpr-row-title-line">
                      <span className="jpr-row-title">{text.title}</span>
                      <span
                        className={`jpr-jp-tag ${isActive ? "active" : ""}`}
                        dir="ltr"
                        lang="ja"
                      >
                        {unit.jpLabel}
                      </span>
                    </div>
                    <span className={`jpr-row-sub tabular-nums ${isActive ? "is-active" : ""}`}>
                      {isActive
                        ? `${hub.inProgressTag} · ${done} / ${total}`
                        : `${done} / ${total}`}
                    </span>
                  </div>
                </div>

                <div className="jpr-row-end">
                  <MasteryStars
                    filled={stars}
                    label={interpolate(hub.starsAria, { filled: stars })}
                  />
                  <ChevronIcon
                    size={16}
                    className={`jpr-chev ogd-rtl-flip ${isActive ? "active" : ""}`}
                    aria-hidden="true"
                  />
                </div>
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );

  const isRoadmapExpanded = filter === "n4" ? true : roadmapOpen;

  return (
    <div className="jpr-shell">
      {/* Clean Room Header */}
      <header className="jpr-topbar">
        <div className="jpr-topbar-lead">
          <div className="jpr-title-group">
            <h1 className="jpr-page-title">{dict.rooms.catalog.jp.title}</h1>
            <span className="jpr-page-sub">{hub.subtitle}</span>
          </div>
        </div>

        <div className="jpr-count-pill tabular-nums" dir="ltr">
          <span className="jpr-count-dot" aria-hidden="true" />
          <span>
            {totalDone} / {totalItems}
          </span>
        </div>
      </header>

      {/* Mastery Summary Card + 4-Milestone Journey Thread */}
      <section className="jpr-card jpr-summary" aria-label={hub.masteryTitle}>
        <div className="jpr-summary-head">
          <div>
            <div className="jpr-summary-kicker">
              {interpolate(hub.currentLevelLabel, { unit: activeUnitText.title })}
            </div>
            <h2 className="jpr-summary-title">{hub.masteryTitle}</h2>
          </div>
          <span className="jpr-summary-pct tabular-nums" dir="ltr">
            {overallPct}%
          </span>
        </div>

        <div
          className="jpr-thread-wrap"
          role="progressbar"
          aria-valuenow={overallPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={hub.masteryTitle}
        >
          <div className="jpr-thread-track">
            <span className="jpr-thread-base" aria-hidden="true" />
            <span
              className="jpr-thread-fill"
              style={{ width: `calc(${Math.max(4, overallPct)}% - 10px)` }}
              aria-hidden="true"
            />
            <span
              className={`jpr-thread-node ${soundsDone || hiraganaDone > 0 ? "done" : ""}`}
              aria-hidden="true"
            />
            <span className="jpr-thread-node active" aria-hidden="true" />
            <span
              className={`jpr-thread-node ${grammarStarted ? "done" : ""}`}
              aria-hidden="true"
            />
            <span
              className={`jpr-thread-node anime ${animeStarted ? "done" : ""}`}
              aria-hidden="true"
            />
          </div>

          <div className="jpr-thread-labels">
            <span className={soundsDone || hiraganaDone > 0 ? "done" : ""}>{hub.stageSounds}</span>
            <span className="active">{hub.stageBasics}</span>
            <span className={grammarStarted ? "done" : ""}>{hub.stageGrammar}</span>
            <span className="anime">{hub.stageAnime}</span>
          </div>
        </div>

        <button type="button" className="jpr-cta-primary" onClick={() => onOpenUnit(activeUnit.id)}>
          <span>{hub.continueLearning}</span>
          <span className="jpr-cta-sub">
            <span>{activeUnitText.title}</span>
            <span aria-hidden="true">·</span>
            <span dir="ltr" lang="ja">
              {activeUnit.jpLabel}
            </span>
          </span>
        </button>
      </section>

      {/* Top-level Smart Tools: SRS Review Queue + AI Coach & Studio */}
      <section className="jpr-hub-tools" aria-label={hub.smartToolsAria}>
        <button type="button" className="jpr-tool-card tone-teal" onClick={onOpenSrs}>
          <div className="jpr-tool-top">
            <span className="jpr-unit-badge tone-teal">
              <Repeat size={17} aria-hidden="true" />
            </span>
            <span className="jpr-tool-meta tabular-nums" dir="ltr">
              {srsStats.dueNow}
            </span>
          </div>
          <div className="jpr-tool-body">
            <span className="jpr-tool-title">{hub.srsCardTitle}</span>
            <span className="jpr-tool-sub tabular-nums">{srsSub}</span>
          </div>
        </button>

        <button type="button" className="jpr-tool-card tone-coral" onClick={onOpenAiCoach}>
          <div className="jpr-tool-top">
            <span className="jpr-unit-badge tone-active">
              <Bot size={17} aria-hidden="true" />
            </span>
            <span className="jpr-tool-meta" dir="ltr" lang="ja">
              AI
            </span>
          </div>
          <div className="jpr-tool-body">
            <span className="jpr-tool-title">{hub.aiCoachCardTitle}</span>
            <span className="jpr-tool-sub">{hub.aiCoachCardSub}</span>
          </div>
        </button>
      </section>

      {/* Domain Level Filter Bar */}
      <div className="jpdm-filter-row">
        <div className="jpdm-filter-bar" role="tablist" aria-label={dm.filtersAria}>
          {(
            [
              { id: "all", label: dm.filterAll },
              { id: "n5", label: dm.filterN5 },
              { id: "n4", label: dm.filterN4 },
              { id: "culture", label: dm.filterCulture },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              className={`jpr-switcher-tab ${filter === tab.id ? "active" : ""}`}
              onClick={() => setFilter(tab.id)}
            >
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
        <span className="jpdm-live-meta tabular-nums">
          {interpolate(dm.liveCountLabel, {
            live: JP_DOMAIN_STATS.live,
            total: JP_DOMAIN_STATS.total,
          })}
        </span>
      </div>

      {/* Phase 1: Kana Foundations */}
      {showBasicsPhases && (
        <section className="jpr-section" aria-label={hub.phase1Title}>
          <div className="jpr-section-head">
            <h2 className="jpr-section-title">{hub.phase1Title}</h2>
            <span className="jpr-section-meta" dir="ltr">
              Kana
            </span>
          </div>

          <ul className="jpr-rail-list">
            <li className="jpr-rail-item">
              <div className="jpr-rail-gutter" aria-hidden="true">
                <span className="jpr-rail-line" />
                <span className={`jpr-rail-dot ${hiraganaDone > 0 ? "done" : ""}`} />
              </div>
              <div className="jpr-row-slot">
                <button
                  type="button"
                  className="jpr-row-btn"
                  onClick={() => onOpenKana("hiragana")}
                >
                  <div className="jpr-row-lead">
                    <span className="jpr-unit-badge kana-jp" dir="ltr" lang="ja">
                      あ
                    </span>
                    <div className="jpr-row-text">
                      <div className="jpr-row-title-line">
                        <span className="jpr-row-title">{hub.hiraganaTitle}</span>
                        <span className="jpr-jp-tag" dir="ltr" lang="ja">
                          ひらがな
                        </span>
                      </div>
                      <span className="jpr-row-sub">{hub.hiraganaSub}</span>
                    </div>
                  </div>
                  <div className="jpr-row-end">
                    <MasteryStars
                      filled={computeUnitStars(
                        hiraganaDone,
                        HIRAGANA_KATAKANA_UNIT_COUNTS.hiraganaTotal,
                      )}
                      label={interpolate(hub.starsAria, {
                        filled: computeUnitStars(
                          hiraganaDone,
                          HIRAGANA_KATAKANA_UNIT_COUNTS.hiraganaTotal,
                        ),
                      })}
                    />
                    <ChevronIcon size={16} className="jpr-chev ogd-rtl-flip" aria-hidden="true" />
                  </div>
                </button>
              </div>
            </li>

            <li className="jpr-rail-item">
              <div className="jpr-rail-gutter" aria-hidden="true">
                <span className="jpr-rail-line" />
                <span className={`jpr-rail-dot ${katakanaDone > 0 ? "done" : ""}`} />
              </div>
              <div className="jpr-row-slot">
                <button
                  type="button"
                  className="jpr-row-btn"
                  onClick={() => onOpenKana("katakana")}
                >
                  <div className="jpr-row-lead">
                    <span className="jpr-unit-badge kana-kata" dir="ltr" lang="ja">
                      ア
                    </span>
                    <div className="jpr-row-text">
                      <div className="jpr-row-title-line">
                        <span className="jpr-row-title">{hub.katakanaTitle}</span>
                        <span className="jpr-jp-tag" dir="ltr" lang="ja">
                          カタカナ
                        </span>
                      </div>
                      <span className="jpr-row-sub">{hub.katakanaSub}</span>
                    </div>
                  </div>
                  <div className="jpr-row-end">
                    <MasteryStars
                      filled={computeUnitStars(
                        katakanaDone,
                        HIRAGANA_KATAKANA_UNIT_COUNTS.katakanaTotal,
                      )}
                      label={interpolate(hub.starsAria, {
                        filled: computeUnitStars(
                          katakanaDone,
                          HIRAGANA_KATAKANA_UNIT_COUNTS.katakanaTotal,
                        ),
                      })}
                    />
                    <ChevronIcon size={16} className="jpr-chev ogd-rtl-flip" aria-hidden="true" />
                  </div>
                </button>
              </div>
            </li>
          </ul>
        </section>
      )}

      {/* Milestone Divider Banner */}
      {showBasicsPhases && (
        <div className="jpr-milestone" role="separator">
          <span className="jpr-milestone-line" aria-hidden="true" />
          <span className="jpr-milestone-pill">{hub.milestoneBanner}</span>
          <span className="jpr-milestone-line" aria-hidden="true" />
        </div>
      )}

      {/* Live Collapsible Domain Sections */}
      {liveDomains.map((domain) => {
        const domainUnits = unitsByDomain.get(domain.id) ?? [];
        const domainTotal = domainUnits.reduce((sum, u) => sum + u.items.length, 0);
        const domainDone = domainUnits.reduce((sum, u) => sum + unitDoneCount(u), 0);
        const domainPct = domainTotal > 0 ? Math.round((domainDone / domainTotal) * 100) : 0;
        const isCollapsed = Boolean(collapsedDomains[domain.id]);
        const text = getJpDomainText(domain, locale);

        return (
          <section key={domain.id} className="jpdm-group" aria-label={text.title}>
            <button
              type="button"
              className={`jpdm-header tone-${domain.tone} ${isCollapsed ? "is-collapsed" : ""}`}
              aria-expanded={!isCollapsed}
              aria-label={`${isCollapsed ? dm.expandAria : dm.collapseAria}: ${text.title}`}
              onClick={() => toggleDomainCollapse(domain.id)}
            >
              <div className="jpdm-header-lead">
                <span className={`jpdm-icon-badge tone-${domain.tone}`}>
                  <DomainIcon icon={domain.icon} />
                </span>
                <div className="jpdm-header-text">
                  <div className="jpdm-title-line">
                    <span className="jpdm-title">{text.title}</span>
                    <span className="jpdm-level-tag" dir="ltr">
                      {domain.level}
                    </span>
                  </div>
                  <div className="jpdm-sub-line">
                    <span className="jpr-jp-tag" dir="ltr" lang="ja">
                      {domain.jpLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {interpolate(hub.unitsCount, { count: domainUnits.length })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="jpdm-header-end">
                <span className="jpdm-progress-pill tabular-nums" dir="ltr">
                  {domainDone}/{domainTotal}
                </span>
                <ChevronDown
                  size={17}
                  className={`jpdm-chev ${isCollapsed ? "" : "is-open"}`}
                  aria-hidden="true"
                />
              </div>

              <span className="jpdm-bar-track" aria-hidden="true">
                <span
                  className={`jpdm-bar-fill tone-${domain.tone}`}
                  style={{ width: `${domainPct}%` }}
                />
              </span>
            </button>

            {!isCollapsed && <div className="jpdm-body">{renderRailUnits(domainUnits)}</div>}
          </section>
        );
      })}

      {/* N4 empty-live hint when user filters specifically to N4 */}
      {filter === "n4" && liveDomains.length === 0 && (
        <div className="jpdm-info-note">{dm.n4FilterNote}</div>
      )}

      {/* Phase 3: JLPT N5 Grammar & Phrases + Dialogue Shadowing */}
      {showBasicsPhases && (
        <section className="jpr-section" aria-label={hub.phase3Title}>
          <h2 className="jpr-section-title">{hub.phase3Title}</h2>
          <button type="button" className="jpr-feature-card" onClick={onOpenGrammar}>
            <div className="jpr-row-lead">
              <span className="jpr-unit-badge tone-teal">
                <BookOpen size={17} aria-hidden="true" />
              </span>
              <div className="jpr-row-text">
                <span className="jpr-feature-title">
                  <span>{hub.grammarCardTitle}</span>
                  <span className="jpr-jp-tag" dir="ltr" lang="ja">
                    文法・会話
                  </span>
                </span>
                <span className="jpr-feature-sub">{hub.grammarCardSub}</span>
              </div>
            </div>
            <ChevronIcon size={16} className="jpr-chev ogd-rtl-flip" aria-hidden="true" />
          </button>

          <button type="button" className="jpr-feature-card" onClick={onOpenShadowing}>
            <div className="jpr-row-lead">
              <span className="jpr-unit-badge tone-active">
                <Mic size={17} aria-hidden="true" />
              </span>
              <div className="jpr-row-text">
                <span className="jpr-feature-title">
                  <span>{lr.jpShadowing.title}</span>
                  <span className="jpr-jp-tag" dir="ltr" lang="ja">
                    音読・高低
                  </span>
                </span>
                <span className="jpr-feature-sub">{lr.jpShadowing.hubCardSub}</span>
              </div>
            </div>
            <ChevronIcon size={16} className="jpr-chev ogd-rtl-flip" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* Phase 4: Signature OTAKA Anime Lexicon */}
      {showAnimeSection && animeUnit && (
        <section className="jpr-section" aria-label={hub.phase4Title}>
          <h2 className="jpr-section-title">{hub.phase4Title}</h2>
          <button
            type="button"
            className="jpr-feature-card anime"
            onClick={() => onOpenUnit(animeUnit.id)}
          >
            <div className="jpr-row-lead">
              <span className="jpr-unit-badge tone-gold">
                <Tv size={17} aria-hidden="true" />
              </span>
              <div className="jpr-row-text">
                <span className="jpr-feature-title anime">
                  <span>{hub.animeCardTitle}</span>
                  <span className="jpr-jp-tag" dir="ltr" lang="ja">
                    {animeUnit.jpLabel}
                  </span>
                </span>
                <span className="jpr-feature-sub">{hub.animeCardSub}</span>
              </div>
            </div>
            <ChevronIcon size={16} className="jpr-chev ogd-rtl-flip" aria-hidden="true" />
          </button>
          {cultureExtraUnits.length > 0 && renderRailUnits(cultureExtraUnits)}
        </section>
      )}

      {/* Locked Upcoming & Planned Curriculum Roadmap Drawer (zero effect on progress math) */}
      {lockedDomains.length > 0 && (
        <section className="jpdm-roadmap" aria-label={dm.roadmapTitle}>
          <button
            type="button"
            className="jpdm-roadmap-toggle"
            aria-expanded={isRoadmapExpanded}
            onClick={() => setRoadmapOpen((prev) => !prev)}
            disabled={filter === "n4"}
          >
            <div className="jpdm-roadmap-lead">
              <span className="jpdm-lock-badge" aria-hidden="true">
                <Lock size={16} />
              </span>
              <div className="jpdm-header-text">
                <div className="jpdm-title-line">
                  <span className="jpdm-roadmap-title">{dm.roadmapTitle}</span>
                  <span className="jpdm-count-chip tabular-nums">
                    {interpolate(dm.roadmapCountPill, { count: lockedDomains.length })}
                  </span>
                </div>
                <span className="jpdm-roadmap-sub">{dm.roadmapSub}</span>
              </div>
            </div>

            {filter !== "n4" && (
              <span className="jpdm-toggle-cta">
                <span>{isRoadmapExpanded ? dm.roadmapToggleClose : dm.roadmapToggleOpen}</span>
                <ChevronDown
                  size={16}
                  className={`jpdm-chev ${isRoadmapExpanded ? "is-open" : ""}`}
                  aria-hidden="true"
                />
              </span>
            )}
          </button>

          {isRoadmapExpanded && (
            <div className="jpdm-roadmap-panel">
              <ul className="jpdm-locked-list">
                {lockedDomains.map((domain) => {
                  const text = getJpDomainText(domain, locale);
                  const isExpanded = expandedLockedId === domain.id;
                  const statusLabel =
                    domain.status === "upcoming" ? dm.statusUpcoming : dm.statusPlanned;

                  return (
                    <li key={domain.id} className="jpdm-locked-item">
                      <button
                        type="button"
                        className="jpdm-locked-btn"
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedLockedId(isExpanded ? null : domain.id)}
                      >
                        <div className="jpdm-locked-lead">
                          <span className={`jpdm-icon-badge is-locked tone-${domain.tone}`}>
                            <DomainIcon icon={domain.icon} />
                          </span>
                          <div className="jpdm-header-text">
                            <div className="jpdm-title-line">
                              <span className="jpdm-locked-title">{text.title}</span>
                              <span className="jpdm-level-tag" dir="ltr">
                                {domain.level}
                              </span>
                            </div>
                            <div className="jpdm-sub-line">
                              <span className="jpr-jp-tag" dir="ltr" lang="ja">
                                {domain.jpLabel}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {interpolate(dm.plannedUnitsCount, { count: domain.plannedUnits })}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="jpdm-locked-end">
                          <span
                            className={`jpdm-status-tag ${
                              domain.status === "upcoming" ? "is-upcoming" : "is-planned"
                            }`}
                          >
                            <Lock size={11} aria-hidden="true" />
                            <span>{statusLabel}</span>
                          </span>
                          <ChevronDown
                            size={15}
                            className={`jpdm-chev ${isExpanded ? "is-open" : ""}`}
                            aria-hidden="true"
                          />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="jpdm-locked-detail">
                          <p className="jpdm-locked-desc">{text.desc}</p>
                          <div className="jpdm-locked-meta-row">
                            <span className="jpdm-wave-chip">
                              {interpolate(dm.waveLabel, { wave: domain.wave })}
                            </span>
                            <span className="jpdm-topics-label">{dm.topicsPreviewLabel}</span>
                          </div>
                          <div className="jpdm-topics-wrap">
                            {text.topicHints.map((topic) => (
                              <span key={topic} className="jpdm-topic-chip">
                                {topic}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
              <p className="jpdm-roadmap-foot">{dm.roadmapFooterNote}</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
