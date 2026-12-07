import { CircleUser, Files, GitBranch, LayoutGrid, Search, Settings } from "lucide-react";
import { NavLink } from "react-router-dom";
import { social } from "../../content/profile";
import { useLanguage } from "../../hooks/useLanguage";
import { useUiStore } from "../../stores/portfolioStore";
import { useWorkspaceStore } from "../../stores/workspaceStore";

const navClass = ({ isActive }: { isActive: boolean }) => `activity-item ${isActive ? "activity-item--active" : ""}`;

export default function ActivityBar() {
    const { t } = useLanguage();
    const sidebarVisible = useWorkspaceStore((state) => state.sidebarVisible);
    const toggleSidebar = useWorkspaceStore((state) => state.toggleSidebar);
    const openPalette = useUiStore((state) => state.openPalette);

    return (
        <nav className="activitybar" aria-label={t({ ja: "アクティビティ", en: "Activity" })}>
            <button
                type="button"
                className={`activity-item ${sidebarVisible ? "activity-item--active" : ""}`}
                aria-label={t({ ja: "エクスプローラー", en: "Explorer" })}
                aria-pressed={sidebarVisible}
                onClick={toggleSidebar}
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
            <NavLink to="/works" end className={navClass} aria-label={t({ ja: "作品一覧", en: "All works" })}>
                <LayoutGrid aria-hidden="true" />
            </NavLink>
            <NavLink to="/about" className={(state) => `${navClass(state)} activity-item--bottom`} aria-label="About">
                <CircleUser aria-hidden="true" />
            </NavLink>
            <button
                type="button"
                className="activity-item"
                aria-label={t({ ja: "コマンド", en: "Commands" })}
                onClick={() => openPalette(">")}
            >
                <Settings aria-hidden="true" />
            </button>
        </nav>
    );
}
