import { useId } from "react";

type BrandLogoProps = {
  size?: "sm" | "lg";
  as?: "span" | "h1";
  layout?: "row" | "stacked";
  className?: string;
  animated?: boolean;
};

export default function BrandLogo({
  size = "sm",
  as = "span",
  layout = "row",
  className = "",
  animated = false,
}: BrandLogoProps) {
  const isLg = size === "lg";
  const isStacked = layout === "stacked";
  const Tag = as;
  const gradId = `otkMarkGrad-${useId().replace(/:/g, "")}`;
  const iconSize = isLg ? (isStacked ? 42 : 48) : 36;

  return (
    <Tag
      className={`otk-brand ${isLg ? "otk-brand--lg" : "otk-brand--sm"} ${isStacked ? "otk-brand--stacked" : ""} ${animated ? "is-animated" : ""} ${className}`.trim()}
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
          x="1.5"
          y="1.5"
          width="29"
          height="29"
          rx="8.5"
          pathLength={100}
          stroke={`url(#${gradId})`}
          strokeWidth="2.1"
        />
        <path
          className="otk-brand-arch"
          d="M8.8 23.2L16 8.2L23.2 23.2"
          pathLength={100}
          stroke={`url(#${gradId})`}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          className="otk-brand-slash"
          d="M7.4 19L24.6 13"
          pathLength={100}
          strokeWidth="2.3"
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
