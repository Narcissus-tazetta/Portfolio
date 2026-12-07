import { CircleX, GitBranch, Palette, TriangleAlert, X } from "lucide-react";
import { Link } from "react-router-dom";
import { projects } from "../../content/projects";
import { GITHUB_REPO } from "../../content/updates";
import { accentNames } from "../../content/workspace";
import { useLanguage } from "../../hooks/useLanguage";
import type { TabInfo } from "../../lib/workspaceTabs";
import { usePreferencesStore } from "../../stores/portfolioStore";

export default function StatusBar({ info }: { info: TabInfo }) {
    const { language, t } = useLanguage();
    const accentIndex = usePreferencesStore((state) => state.accentIndex);
    const resetAccent = usePreferencesStore((state) => state.resetAccent);

    return (
        <footer className="statusbar">
            <a className="statusbar__item" href={GITHUB_REPO} target="_blank" rel="noopener noreferrer">
                <GitBranch aria-hidden="true" />
                main
                <span className="sr-only">{t({ ja: "(このサイトのリポジトリ)", en: "(this site's repository)" })}</span>
            </a>
            <span className="statusbar__item statusbar__item--wide" aria-hidden="true">
                <CircleX />0
                <TriangleAlert />0
            </span>
            <Link className="statusbar__item" to="/works">
                {projects.length} works
            </Link>
            <span className="statusbar__spacer" />
            {/* The accent only changes through a hidden gesture, so the result has to be said out loud. */}
            <span role="status" className="statusbar__item">
                {accentIndex > 0 ? (
                    <>
                        <Palette aria-hidden="true" />
                        {t({ ja: "配色", en: "Color" })}: {t(accentNames[accentIndex])}
                    </>
                ) : null}
            </span>
            {accentIndex > 0 ? (
                <button
                    type="button"
                    className="statusbar__item"
                    aria-label={t({ ja: "配色を元に戻す", en: "Reset the color" })}
                    onClick={resetAccent}
                >
                    <X aria-hidden="true" />
                </button>
            ) : null}
            <span className="statusbar__item statusbar__item--wide">UTF-8</span>
            <span className="statusbar__item statusbar__item--wide">{info.language}</span>
            <span className="statusbar__item">{language.toUpperCase()}</span>
        </footer>
    );
}
