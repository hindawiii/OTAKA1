import { useEffect, useState, type ReactNode } from "react";
import { AlertCircle, ArrowUpLeft, CheckCircle2 } from "lucide-react";
import { formatCountdown } from "@/lib/anilist";
import { useI18n } from "@/lib/i18n";

export function CountdownTimer({ seconds }: { seconds: number }) {
  const { locale } = useI18n();
  const [s, setS] = useState(seconds);
  useEffect(() => {
    setS(seconds);
    const id = setInterval(() => setS((x) => Math.max(0, x - 1)), 1000);
    return () => clearInterval(id);
  }, [seconds]);
  return <span className="ams-countdown">{formatCountdown(s, locale)}</span>;
}

export function SectionHeader({
  icon,
  title,
  subtitle,
}: {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="ams-section-header">
      <div className="ams-section-title">
        {icon && <span className="ams-section-icon">{icon}</span>}
        <h3>{title}</h3>
      </div>
      {subtitle && <p className="ams-section-sub">{subtitle}</p>}
    </div>
  );
}

export function ExternalButton({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`ams-ext-btn ams-ext-${variant}`}
    >
      <span>{children}</span>
      <ArrowUpLeft size={14} className="ams-ext-arrow ogd-rtl-flip" aria-hidden="true" />
    </a>
  );
}

export function LegalBadge() {
  const { dict } = useI18n();
  return (
    <span className="ams-legal-note" title={dict.anime.shared.legalBadgeTitle}>
      <CheckCircle2 size={14} aria-hidden="true" />
      <span>{dict.anime.shared.legalBadgeLabel}</span>
    </span>
  );
}

export function LoadingShimmer({ count = 4 }: { count?: number }) {
  const { dict } = useI18n();
  return (
    <div className="ams-shimmer-grid" aria-busy="true" aria-label={dict.anime.shared.loadingAria}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="ams-shimmer-card" />
      ))}
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  const { dict } = useI18n();
  return (
    <div className="ams-error" role="alert">
      <p className="ams-error-row">
        <AlertCircle size={16} aria-hidden="true" />
        <span>{dict.anime.shared.errorText}</span>
      </p>
      {onRetry && (
        <div>
          <button type="button" onClick={onRetry}>
            {dict.anime.shared.retry}
          </button>
        </div>
      )}
    </div>
  );
}

export function MediaCoverImage({
  src,
  alt,
  className,
  fallbackLabel,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    const initial = (fallbackLabel || alt).trim().charAt(0).toUpperCase() || "A";
    return (
      <div className={`ams-cover-fallback ${className ?? ""}`} aria-hidden="true">
        <span>{initial}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
