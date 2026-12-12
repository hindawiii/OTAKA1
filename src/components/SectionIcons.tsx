type IconProps = {
  active?: boolean;
  size?: number;
  className?: string;
};

/** Bespoke OTAKA Dual-Bubble Emblem for Messages */
export function MessagesSectionIcon({ active = false, size = 22, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M15.8 5.2h1.9A2.8 2.8 0 0 1 20.5 8v5.2a2.8 2.8 0 0 1-2.8 2.8h-.5v2.2a.6.6 0 0 1-1 .46L13.5 16"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={active ? 0.9 : 0.68}
      />
      <path
        d="M3.5 7.4A3.1 3.1 0 0 1 6.6 4.3h7.8a3.1 3.1 0 0 1 3.1 3.1v5.5a3.1 3.1 0 0 1-3.1 3.1H9.1l-3.65 2.92a.65.65 0 0 1-1.05-.51V15.5a3.08 3.08 0 0 1-.9-2.18V7.4Z"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.2 : 0}
        stroke="currentColor"
        strokeWidth="1.95"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="10.1" r="1.05" fill="currentColor" />
      <circle cx="10.5" cy="10.1" r="1.05" fill="currentColor" />
      <circle cx="13" cy="10.1" r="1.05" fill="currentColor" />
    </svg>
  );
}

/** Stylized Torii Sanctuary Gate + Horizon Spark representing OTAKA Arena */
export function ArenaSectionIcon({ active = false, size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.5 6.5c5.5 1.4 11.5 1.4 17 0"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path d="M5.5 10h13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M7.5 7.3V20M16.5 7.3V20"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M12 10v4.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <rect
        x="8"
        y="14"
        width="8"
        height="5.5"
        rx="1.5"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.22 : 0}
      />
    </svg>
  );
}

/** Crisp Dual-Tone Modern Controller for OTAKA Games */
export function GamesSectionIcon({ active = false, size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6.8 8.5h10.4a4.3 4.3 0 0 1 4.22 3.49l.63 3.26a2.8 2.8 0 0 1-4.63 2.58l-2.06-1.76a2.4 2.4 0 0 0-1.56-.57h-3.6a2.4 2.4 0 0 0-1.56.57l-2.06 1.76a2.8 2.8 0 0 1-4.63-2.58l.63-3.26A4.3 4.3 0 0 1 6.8 8.5Z"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.2 : 0}
        stroke="currentColor"
        strokeWidth="1.95"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 11.2v3M7 12.7h3"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="15.3" cy="11.7" r="1" fill="currentColor" />
      <circle cx="17.2" cy="13.4" r="1" fill="currentColor" />
    </svg>
  );
}

export function AnimeSectionIcon({ active = false, size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="3.5"
        y="5.5"
        width="17"
        height="13"
        rx="2.6"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.18 : 0}
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M3.5 9.5h17" stroke="currentColor" strokeWidth="1.8" />
      <path d="M10.4 12.1l4.4 2.4-4.4 2.4v-4.8Z" fill="currentColor" />
    </svg>
  );
}

export function ProfileSectionIcon({ active = false, size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle
        cx="12"
        cy="8.3"
        r="3.6"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.24 : 0}
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M5.2 19.5c.85-3.1 3.5-4.9 6.8-4.9s5.95 1.8 6.8 4.9"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.18 : 0}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
