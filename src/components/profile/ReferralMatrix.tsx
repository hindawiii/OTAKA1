import { useMemo, useState } from "react";
import {
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Crown,
  Gift,
  Lock,
  Shield,
  Star,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";

const REFERRAL_CODE = "OTAKA-INVITE";

interface TierMeta {
  level: number;
  required: number;
  Icon: LucideIcon;
  glow: string;
  border: string;
}

const TIER_META: TierMeta[] = [
  {
    level: 1,
    required: 3,
    Icon: Award,
    glow: "0 0 20px rgba(78, 205, 196, 0.3)",
    border: "linear-gradient(135deg, #4ECDC4, #259E94)",
  },
  {
    level: 2,
    required: 5,
    Icon: Shield,
    glow: "0 0 22px rgba(251, 191, 36, 0.35)",
    border: "linear-gradient(135deg, #FBBF24, #D97706)",
  },
  {
    level: 3,
    required: 7,
    Icon: Star,
    glow: "0 0 22px rgba(255, 107, 107, 0.38)",
    border: "linear-gradient(135deg, #FF6B6B, #B91C1C)",
  },
  {
    level: 4,
    required: 10,
    Icon: Crown,
    glow: "0 0 26px rgba(251, 191, 36, 0.45)",
    border: "linear-gradient(135deg, #FDE047, #CA8A04)",
  },
];

export default function ReferralMatrix({ invited = 0 }: { invited?: number }) {
  const { dict } = useI18n();
  const refDict = dict.dashboard.referral;
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const link = `https://otaka.app/r/${REFERRAL_CODE}`;
  const progress = useMemo(() => {
    const max = TIER_META[TIER_META.length - 1].required;
    return Math.min(100, (invited / max) * 100);
  }, [invited]);

  const unlockedCount = useMemo(
    () => TIER_META.filter((t) => invited >= t.required).length,
    [invited],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="ogd-referral ogd-animate-in ogd-delay-4">
      <div className="ogd-referral-head">
        <div className="ogd-referral-title">
          <Gift size={18} color="var(--otk-gold, #fbbf24)" />
          <span>{refDict.title}</span>
        </div>
        <div className="ogd-referral-count tabular-nums">
          <Users size={14} />
          <span>
            {invited} / {TIER_META[TIER_META.length - 1].required}
          </span>
        </div>
      </div>

      <div className="ogd-referral-linkbox">
        <code className="ogd-referral-code" dir="ltr">
          {link}
        </code>
        <button className="ogd-referral-copy" onClick={copy} aria-label={refDict.copyAria}>
          {copied ? <Check size={16} /> : <Copy size={16} />}
          <span>{copied ? refDict.copied : refDict.copy}</span>
        </button>
      </div>

      <div className="ogd-referral-progress">
        <div className="ogd-referral-progress-bar" style={{ width: `${progress}%` }} />
      </div>

      <button
        type="button"
        className="ogd-referral-accordion-btn"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
      >
        <span className="ogd-referral-accordion-label">
          <span>
            {expanded
              ? refDict.hideTiers
              : interpolate(refDict.showTiers, { count: TIER_META.length })}
          </span>
          {unlockedCount > 0 && (
            <small className="ogd-referral-unlocked-note">
              {interpolate(refDict.unlockedNote, { count: unlockedCount })}
            </small>
          )}
        </span>
        {expanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
      </button>

      {expanded && (
        <div className="ogd-referral-tiers">
          {TIER_META.map((t, idx) => {
            const copyItem = refDict.tiers[idx] ?? refDict.tiers[0];
            const unlocked = invited >= t.required;
            const TierIcon = t.Icon;
            return (
              <div
                key={t.level}
                className={`ogd-tier ${unlocked ? "unlocked" : "locked"}`}
                style={unlocked ? { boxShadow: t.glow } : undefined}
              >
                <div className="ogd-tier-badge" style={{ background: t.border }}>
                  <TierIcon size={22} color="#fff" />
                  {!unlocked && <Lock size={12} className="ogd-tier-lock" />}
                </div>
                <div className="ogd-tier-body">
                  <div className="ogd-tier-head-row">
                    <span className="ogd-tier-level">
                      {interpolate(refDict.levelLabel, { level: t.level })}
                    </span>
                    <span className="ogd-tier-req">
                      {interpolate(refDict.invitesReq, { count: t.required })}
                    </span>
                  </div>
                  <div className="ogd-tier-name">{copyItem.title}</div>
                  <div className="ogd-tier-reward">{copyItem.reward}</div>
                  <div className="ogd-tier-duration">
                    <Clock size={11} /> <span>{copyItem.duration}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
