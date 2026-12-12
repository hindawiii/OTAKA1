import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Gamepad2, Tv, User } from "lucide-react";
import BrandLogo from "../BrandLogo";
import { ArenaSectionIcon, MessagesSectionIcon } from "../SectionIcons";

export type AppSectionId = "messages" | "square" | "games" | "anime" | "profile";

type SectionDef = {
  id: AppSectionId;
  desktopLabel: string;
  mobileLabel: string;
  renderIcon: (active: boolean, size: number) => ReactNode;
};

export const APP_SECTIONS: SectionDef[] = [
  {
    id: "messages",
    desktopLabel: "الرسائل",
    mobileLabel: "الرسائل",
    renderIcon: (active, size) => <MessagesSectionIcon active={active} size={size} />,
  },
  {
    id: "square",
    desktopLabel: "الساحة",
    mobileLabel: "الساحة",
    renderIcon: (active, size) => <ArenaSectionIcon active={active} size={size} />,
  },
  {
    id: "games",
    desktopLabel: "الألعاب",
    mobileLabel: "الألعاب",
    renderIcon: (_active, size) => <Gamepad2 size={size} />,
  },
  {
    id: "anime",
    desktopLabel: "الأنمي",
    mobileLabel: "أنمي",
    renderIcon: (_active, size) => <Tv size={size} />,
  },
  {
    id: "profile",
    desktopLabel: "ملفي",
    mobileLabel: "ملفي",
    renderIcon: (_active, size) => <User size={size} />,
  },
];

type AppShellHeaderProps = {
  activeSection: AppSectionId;
  onSelectSection?: (section: AppSectionId) => void;
  rightSlot: ReactNode;
};

export function AppShellHeader({ activeSection, onSelectSection, rightSlot }: AppShellHeaderProps) {
  return (
    <header className="ogd-top-bar">
      <div className="ogd-top-inner">
        {onSelectSection ? (
          <button
            type="button"
            className="ogd-logo"
            onClick={() => onSelectSection("messages")}
            aria-label="العودة إلى رئيسية OTAKA"
          >
            <BrandLogo size="sm" />
          </button>
        ) : (
          <Link
            to="/dashboard"
            search={{ section: "messages" }}
            className="ogd-logo"
            aria-label="العودة إلى رئيسية OTAKA"
          >
            <BrandLogo size="sm" />
          </Link>
        )}

        <nav className="ogd-desktop-nav" aria-label="أقسام التطبيق">
          {APP_SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            if (onSelectSection) {
              return (
                <button
                  key={sec.id}
                  type="button"
                  className={`ogd-desktop-link ${isActive ? "active" : ""}`}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => onSelectSection(sec.id)}
                >
                  {sec.desktopLabel}
                </button>
              );
            }
            return (
              <Link
                key={sec.id}
                to="/dashboard"
                search={{ section: sec.id }}
                className={`ogd-desktop-link ${isActive ? "active" : ""}`}
                aria-current={isActive ? "page" : undefined}
              >
                {sec.desktopLabel}
              </Link>
            );
          })}
        </nav>

        {rightSlot}
      </div>
    </header>
  );
}

type AppShellBottomNavProps = {
  activeSection: AppSectionId;
  onSelectSection?: (section: AppSectionId) => void;
};

export function AppShellBottomNav({ activeSection, onSelectSection }: AppShellBottomNavProps) {
  return (
    <nav className="ogd-bottom-nav" aria-label="التنقل السفلي">
      {APP_SECTIONS.map((sec) => {
        const isActive = activeSection === sec.id;
        if (onSelectSection) {
          return (
            <button
              key={sec.id}
              type="button"
              className={`ogd-nav-item ${isActive ? "active" : ""}`}
              aria-current={isActive ? "page" : undefined}
              onClick={() => onSelectSection(sec.id)}
            >
              {sec.renderIcon(isActive, 21)}
              <span>{sec.mobileLabel}</span>
            </button>
          );
        }
        return (
          <Link
            key={sec.id}
            to="/dashboard"
            search={{ section: sec.id }}
            className={`ogd-nav-item ${isActive ? "active" : ""}`}
            aria-current={isActive ? "page" : undefined}
          >
            {sec.renderIcon(isActive, 21)}
            <span>{sec.mobileLabel}</span>
          </Link>
        );
      })}
    </nav>
  );
}
