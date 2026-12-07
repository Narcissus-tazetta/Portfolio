import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "../../hooks/useLanguage";
import { describePath, type TabInfo } from "../../lib/workspaceTabs";
import { useWorkspaceStore } from "../../stores/workspaceStore";
import FileBadge from "./FileBadge";

export default function EditorTabs({ current }: { current: TabInfo }) {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const tabs = useWorkspaceStore((state) => state.tabs);
    const closeTab = useWorkspaceStore((state) => state.closeTab);
    const activeRef = useRef<HTMLLIElement>(null);
    // The current page is always shown, even before its tab is stored or after its tab was closed.
    const paths = tabs.includes(current.path) || current.redirectsTo ? tabs : [...tabs, current.path];

    useEffect(() => {
        activeRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }, [current.path]);

    const close = (path: string) => {
        closeTab(path);
        if (path !== current.path) {
            return;
        }

        const index = paths.indexOf(path);
        navigate(paths[index + 1] ?? paths[index - 1] ?? "/");
    };

    return (
        <nav className="editor-tabs" aria-label={t({ ja: "開いているタブ", en: "Open tabs" })}>
            <ul>
                {paths.map((path) => {
                    const info = describePath(path);
                    const active = path === current.path;

                    return (
                        <li
                            key={path}
                            ref={active ? activeRef : undefined}
                            className={`editor-tab ${active ? "editor-tab--active" : ""}`}
                            onAuxClick={(event) => {
                                if (event.button === 1) {
                                    event.preventDefault();
                                    close(path);
                                }
                            }}
                        >
                            <Link to={path} className="editor-tab__link" aria-current={active ? "page" : undefined}>
                                <FileBadge kind={info.kind} />
                                <span className="editor-tab__label">{info.label}</span>
                            </Link>
                            <button
                                type="button"
                                className="editor-tab__close"
                                aria-label={t({ ja: `${info.label} を閉じる`, en: `Close ${info.label}` })}
                                onClick={() => close(path)}
                            >
                                <X aria-hidden="true" />
                            </button>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
