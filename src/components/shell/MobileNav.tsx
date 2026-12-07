import { CircleUser, Files, GitBranch, Search } from "lucide-react";
import { NavLink } from "react-router-dom";
import { social } from "../../content/profile";
import { useLanguage } from "../../hooks/useLanguage";
import { useUiStore } from "../../stores/portfolioStore";

export default function MobileNav({ onOpenDrawer }: { onOpenDrawer: () => void }) {
    const { t } = useLanguage();
    const openPalette = useUiStore((state) => state.openPalette);

    return (
        <nav className="mobile-nav" aria-label={t({ ja: "アクティビティ", en: "Activity" })}>
            <button
                type="button"
                className="activity-item"
                aria-label={t({ ja: "エクスプローラーを開く", en: "Open the explorer" })}
                aria-haspopup="dialog"
                onClick={onOpenDrawer}
            >
                <Files aria-hidden="true" />
            </button>
            <button
                type="button"
                className="activity-item"
                aria-label={t({ ja: "作品とページを検索", en: "Search works and pages" })}
                onClick={() => openPalette()}
            >
                <Search aria-hidden="true" />
            </button>
            <a
                href={social.github.url}
                target="_blank"
                rel="noopener noreferrer"
                className="activity-item"
                aria-label="GitHub"
            >
                <GitBranch aria-hidden="true" />
            </a>
            <NavLink
                to="/about"
                className={({ isActive }) => `activity-item ${isActive ? "activity-item--active" : ""}`}
                aria-label="About"
            >
                <CircleUser aria-hidden="true" />
            </NavLink>
        </nav>
    );
}
