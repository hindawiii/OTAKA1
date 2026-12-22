import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AlertCircle, ArrowUpLeft, Check, CheckCircle2, ChevronDown, X } from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";
import { formatCountdown, isPlaceholderMediaImage } from "@/lib/anilist";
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

  if (!src || isPlaceholderMediaImage(src) || failed) {
    const clean = (fallbackLabel || alt).trim();
    const initial = clean.charAt(0).toUpperCase() || "A";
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

export function TrailerBackdropImage({
  candidates,
  className,
}: {
  candidates: (string | null | undefined)[];
  className?: string;
}) {
  const validCandidates = candidates.filter((url): url is string =>
    Boolean(url && !isPlaceholderMediaImage(url)),
  );
  const key = validCandidates.join("|");
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setIdx(0);
  }, [key]);

  const currentSrc = validCandidates[idx];
  if (!currentSrc) return null;

  return (
    <img
      src={currentSrc}
      alt=""
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setIdx((prev) => prev + 1)}
    />
  );
}

export function AnimeSheet({
  open,
  title,
  closeAria,
  onClose,
  footer,
  children,
}: {
  open: boolean;
  title: string;
  closeAria: string;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <AnimeSheetPortal title={title} closeAria={closeAria} onClose={onClose} footer={footer}>
      {children}
    </AnimeSheetPortal>
  );
}

function AnimeSheetPortal({
  title,
  closeAria,
  onClose,
  footer,
  children,
}: {
  title: string;
  closeAria: string;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  useScrollLock(true);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="ams-sheet-backdrop ams-root"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div className="ams-sheet-panel" onClick={(e) => e.stopPropagation()}>
        <div className="ams-sheet-handle" aria-hidden="true" />
        <div className="ams-sheet-head">
          <h3 className="ams-sheet-title">{title}</h3>
          <button
            type="button"
            className="ams-sheet-close"
            onClick={onClose}
            aria-label={closeAria}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="ams-sheet-body">{children}</div>
        {footer && <div className="ams-sheet-foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export interface AnimeSelectOption<T extends string> {
  value: T;
  label: string;
}

export function AnimeSelectSheet<T extends string>({
  value,
  options,
  onChange,
  sheetTitle,
  ariaLabel,
  className = "",
  layout = "list",
}: {
  value: T;
  options: readonly AnimeSelectOption<T>[];
  onChange: (next: T) => void;
  sheetTitle: string;
  ariaLabel: string;
  className?: string;
  layout?: "list" | "grid";
}) {
  const { dict } = useI18n();
  const [open, setOpen] = useState(false);
  const current = options.find((opt) => opt.value === value) ?? options[0];

  return (
    <>
      <button
        type="button"
        className={`ams-select-trigger ${className}`}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        <span className="ams-select-trigger-label">{current?.label ?? ""}</span>
        <ChevronDown size={14} className="ams-select-trigger-chev" aria-hidden="true" />
      </button>

      <AnimeSheet
        open={open}
        title={sheetTitle}
        closeAria={dict.anime.shared.closeSheetAria}
        onClose={() => setOpen(false)}
      >
        <div
          className={layout === "grid" ? "ams-sheet-score-grid" : "ams-sheet-options"}
          role="listbox"
          aria-label={ariaLabel}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            const isEmpty = opt.value === "";
            return (
              <button
                key={opt.value || "__empty__"}
                type="button"
                role="option"
                aria-selected={active}
                className={`${layout === "grid" ? `ams-sheet-score-cell ${isEmpty ? "is-empty" : ""}` : "ams-sheet-option"} ${active ? "active" : ""}`}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
              >
                <span className="ams-sheet-option-label">{opt.label}</span>
                {layout === "list" && active && (
                  <Check size={16} className="ams-sheet-option-check" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </AnimeSheet>
    </>
  );
}
