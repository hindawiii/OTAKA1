import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

type ProfileIdentityBlockProps = {
  title?: string;
  bio?: string;
  copiedTitle?: boolean;
  copyTitleAria?: string;
  onCopyTitle?: () => void;
  showMoreLabel: string;
  showLessLabel: string;
};

export default function ProfileIdentityBlock({
  title,
  bio,
  copiedTitle = false,
  copyTitleAria,
  onCopyTitle,
  showMoreLabel,
  showLessLabel,
}: ProfileIdentityBlockProps) {
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const bioRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    setExpanded(false);
    setCanExpand(false);
  }, [bio]);

  useEffect(() => {
    const el = bioRef.current;
    if (!el || !bio) {
      setCanExpand(false);
      return;
    }

    const measureOverflow = () => {
      if (!expanded) {
        setCanExpand(el.scrollHeight > el.clientHeight + 2);
      }
    };

    measureOverflow();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measureOverflow);
    observer.observe(el);
    return () => observer.disconnect();
  }, [bio, expanded]);

  if (!title && !bio) return null;

  return (
    <div className="ogd-identity-card">
      {title && (
        <div className="ogd-identity-title-row">
          <span className="ogd-identity-title-text">{title}</span>
          {onCopyTitle && (
            <button
              type="button"
              className="ogd-copy-inline-btn"
              onClick={onCopyTitle}
              aria-label={copyTitleAria}
            >
              {copiedTitle ? <Check size={12} /> : <Copy size={12} />}
            </button>
          )}
        </div>
      )}
      {bio && (
        <>
          <p ref={bioRef} className={`ogd-identity-bio ${!expanded ? "is-clamped" : ""}`.trim()}>
            {bio}
          </p>
          {(canExpand || expanded) && (
            <button
              type="button"
              className="ogd-identity-bio-toggle"
              aria-expanded={expanded}
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded ? showLessLabel : showMoreLabel}
            </button>
          )}
        </>
      )}
    </div>
  );
}
