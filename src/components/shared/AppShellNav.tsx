import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Gamepad2, Tv, User } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import BrandLogo from "../BrandLogo";
import { ArenaSectionIcon, MessagesSectionIcon } from "../SectionIcons";

export type AppSectionId = "messages" | "square" | "games" | "anime" | "profile";

type SectionDef = {
  id: AppSectionId;
  renderIcon: (active: boolean, size: number) => ReactNode;
};

const APP_SECTIONS: SectionDef[] = [
  {
    id: "messages",
    renderIcon: (active, size) => <MessagesSectionIcon active={active} size={size} />,
  },
  {
    id: "square",
    renderIcon: (active, size) => <ArenaSectionIcon active={active} size={size} />,
  },
  {
    id: "games",
    renderIcon: (_active, size) => <Gamepad2 size={size} />,
  },
  {
    id: "anime",
    renderIcon: (_active, size) => <Tv size={size} />,
  },
  {
    id: "profile",
    renderIcon: (_active, size) => <User size={size} />,
  },
];

type AppShellHeaderProps = {
  activeSection: AppSectionId;
  onSelectSection?: (section: AppSectionId) => void;
  rightSlot: ReactNode;
};

export function AppShellHeader({ activeSection, onSelectSection, rightSlot }: AppShellHeaderProps) {
  const { dict } = useI18n();

  return (
    <header className="ogd-top-bar">
      <div className="ogd-top-inner">
        {onSelectSection ? (
          <button
            type="button"
            className="ogd-logo"
            onClick={() => onSelectSection("messages")}
            aria-label={dict.nav.backHome}
          >
            <BrandLogo size="sm" />
          </button>
        ) : (
          <Link
            to="/dashboard"
            search={{ section: "messages" }}
            className="ogd-logo"
            aria-label={dict.nav.backHome}
          >
            <BrandLogo size="sm" />
          </Link>
        )}

        <nav className="ogd-desktop-nav" aria-label={dict.nav.sectionsLabel}>
          {APP_SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            const label = dict.nav[sec.id].desktop;
            if (onSelectSection) {
              return (
                <button
                  key={sec.id}
                  type="button"
                  className={`ogd-desktop-link ${isActive ? "active" : ""}`}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => onSelectSection(sec.id)}
                >
                  {label}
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
                {label}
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
  const { dict } = useI18n();

  return (
    <nav className="ogd-bottom-nav" aria-label={dict.nav.bottomNavLabel}>
      {APP_SECTIONS.map((sec) => {
        const isActive = activeSection === sec.id;
        const label = dict.nav[sec.id].mobile;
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
              <span>{label}</span>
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
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
