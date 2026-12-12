import { useId } from "react";

type BrandLogoProps = {
  size?: "sm" | "lg";
  as?: "span" | "h1";
  className?: string;
  animated?: boolean;
};

export default function BrandLogo({
  size = "sm",
  as = "span",
  className = "",
  animated = false,
}: BrandLogoProps) {
  const isLg = size === "lg";
  const Tag = as;
  const gradId = `otkMarkGrad-${useId().replace(/:/g, "")}`;
  const iconSize = isLg ? 48 : 36;

  return (
    <Tag
      className={`otk-brand ${isLg ? "otk-brand--lg" : "otk-brand--sm"} ${animated ? "is-animated" : ""} ${className}`.trim()}
      dir="ltr"
    >
      <svg
        className="otk-brand-svg"
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" className="otk-brand-stop-1" />
            <stop offset="52%" className="otk-brand-stop-2" />
            <stop offset="100%" className="otk-brand-stop-3" />
          </linearGradient>
        </defs>
        <rect
          className="otk-brand-frame"
          x="2"
          y="2"
          width="28"
          height="28"
          rx="9"
          pathLength={100}
          stroke={`url(#${gradId})`}
          strokeWidth="2"
        />
        <path
          className="otk-brand-arch"
          d="M11 21.5L16.2 9.5L21.5 21.5"
          pathLength={100}
          stroke={`url(#${gradId})`}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          className="otk-brand-slash"
          d="M9.5 18.5L22.5 13.5"
          pathLength={100}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span className="otk-brand-text">
        <span className="otk-brand-word">OTAKA</span>
        <span className="otk-brand-jp" aria-hidden="true">
          オタカ
        </span>
      </span>
    </Tag>
  );
}
