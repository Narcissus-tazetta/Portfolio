import { ChevronRight } from "lucide-react";
import { useEffect, useId, useMemo, useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { social } from "../../content/profile";
import { projects } from "../../content/projects";
import { uiLabels } from "../../content/ui";
import { getWorkFile, pageFiles, type FileKind } from "../../content/workspace";
import { useLanguage } from "../../hooks/useLanguage";
import { useTheme } from "../../hooks/useTheme";
import { hasDetailPage } from "../../lib/workspaceTabs";
import { usePreferencesStore, useUiStore } from "../../stores/portfolioStore";
import { useWorkspaceStore } from "../../stores/workspaceStore";
import FileBadge from "./FileBadge";
import { useModalDialog } from "./useModalDialog";

type PaletteItem = {
    id: string;
    kind: FileKind | "command";
    label: string;
    detail?: string;
    hint: string;
    keywords: string;
    run: () => void;
};

function matches(item: PaletteItem, tokens: string[]) {
    const haystack = `${item.label} ${item.detail ?? ""} ${item.hint} ${item.keywords}`.toLowerCase();
    return tokens.every((token) => haystack.includes(token));
}

function usePaletteItems(close: () => void) {
    const navigate = useNavigate();
    const { language, setLanguage, t } = useLanguage();
    const { resolvedTheme, setTheme } = useTheme();
    const accentIndex = usePreferencesStore((state) => state.accentIndex);
    const resetAccent = usePreferencesStore((state) => state.resetAccent);
    const toggleSidebar = useWorkspaceStore((state) => state.toggleSidebar);

    return useMemo(() => {
        const go = (path: string) => () => {
            close();
            navigate(path);
        };
        const act = (action: () => void) => () => {
            close();
            action();
        };
        const pageHint = t({ ja: "ページ", en: "Page" });
        const workHint = t({ ja: "作品", en: "Work" });

        const pages: PaletteItem[] = [
            { id: "welcome", kind: "welcome", label: "Welcome", hint: pageHint, keywords: "home readme", run: go("/") },
            {
                id: "works",
                kind: "folder",
                label: "works/",
                detail: t({ ja: `${projects.length} 件の作品`, en: `${projects.length} works` }),
                hint: pageHint,
                keywords: "works projects 作品",
                run: go(pageFiles.works.path),
            },
            {
                id: "about",
                kind: "md",
                label: pageFiles.about.fileName,
                detail: t({ ja: "自己紹介", en: "About me" }),
                hint: pageHint,
                keywords: "about profile",
                run: go(pageFiles.about.path),
            },
            {
                id: "contact",
                kind: "sh",
                label: pageFiles.contact.fileName,
                detail: "GitHub · Mail",
                hint: pageHint,
                keywords: "contact mail email 連絡",
                run: go(pageFiles.contact.path),
            },
        ];

        const works: PaletteItem[] = projects.filter(hasDetailPage).map((project) => {
            const file = getWorkFile(project.id);
            return {
                id: `work-${project.id}`,
                kind: file?.kind ?? "missing",
                label: project.title,
                detail: t(project.description),
                hint: file?.fileName ?? workHint,
                keywords: [project.category, ...project.tags, ...(project.techStack ?? [])].join(" "),
                run: go(`/works/${project.id}`),
            };
        });

        const isDark = resolvedTheme === "dark";
        const commands: PaletteItem[] = [
            {
                id: "theme",
                kind: "command",
                label: t(isDark ? uiLabels.switchToLight : uiLabels.switchToDark),
                hint: "Theme",
                keywords: "theme dark light テーマ",
                run: act(() => setTheme(isDark ? "light" : "dark", { animate: true })),
            },
            {
                id: "language",
                kind: "command",
                label: language === "ja" ? "Switch to English" : "日本語に切り替え",
                hint: "Language",
                keywords: "language english japanese 言語",
                run: act(() => setLanguage(language === "ja" ? "en" : "ja", { animate: true })),
            },
            {
                id: "sidebar",
                kind: "command",
                label: t({ ja: "サイドバーの表示を切り替え", en: "Toggle the sidebar" }),
                hint: "View",
                keywords: "sidebar explorer",
                run: act(toggleSidebar),
            },
            {
                id: "github",
                kind: "command",
                label: t({ ja: "GitHub を開く", en: "Open GitHub" }),
                hint: "Link",
                keywords: "github",
                run: act(() => window.open(social.github.url, "_blank", "noopener,noreferrer")),
            },
            {
                id: "mail",
                kind: "command",
                label: t({ ja: "メールを書く", en: "Write an email" }),
                hint: "Link",
                keywords: "mail email",
                run: act(() => window.location.assign(social.email.url)),
            },
            ...(accentIndex > 0
                ? [
                      {
                          id: "accent",
                          kind: "command" as const,
                          label: t({ ja: "配色を元に戻す", en: "Reset the color" }),
                          hint: "Theme",
                          keywords: "color accent rainbow 配色",
                          run: act(resetAccent),
                      },
                  ]
                : []),
        ];

        return { files: [...pages, ...works], commands };
    }, [accentIndex, close, language, navigate, resetAccent, resolvedTheme, setLanguage, setTheme, t, toggleSidebar]);
}

function PaletteBody({ initialQuery, close }: { initialQuery: string; close: () => void }) {
    const { t } = useLanguage();
    const listId = useId();
    const [query, setQuery] = useState(initialQuery);
    const [activeIndex, setActiveIndex] = useState(0);
    const { files, commands } = usePaletteItems(close);

    const commandMode = query.startsWith(">");
    const tokens = query.replace(/^>/, "").trim().toLowerCase().split(/\s+/).filter(Boolean);
    const results = (commandMode ? commands : files).filter((item) => matches(item, tokens));
    const active = results[Math.min(activeIndex, results.length - 1)];
    const optionId = (item: PaletteItem) => `${listId}-${item.id}`;

    useEffect(() => {
        if (active) {
            document.getElementById(`${listId}-${active.id}`)?.scrollIntoView({ block: "nearest" });
        }
    }, [active, listId]);

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (results.length === 0) {
                return;
            }
            const step = event.key === "ArrowDown" ? 1 : -1;
            const from = Math.min(activeIndex, results.length - 1);
            setActiveIndex((from + step + results.length) % results.length);
            return;
        }

        if (event.key === "Enter" && active) {
            event.preventDefault();
            active.run();
        }
    };

    return (
        <div className="palette__panel">
            <input
                className="palette__input"
                type="text"
                role="combobox"
                autoFocus
                autoComplete="off"
                spellCheck={false}
                aria-expanded="true"
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={active ? optionId(active) : undefined}
                aria-label={t({ ja: "作品・ページ・コマンドを検索", en: "Search works, pages and commands" })}
                placeholder={
                    commandMode
                        ? t({ ja: "コマンドを入力", en: "Type a command" })
                        : t({ ja: "作品・ページを検索(> でコマンド)", en: "Search works and pages (> for commands)" })
                }
                value={query}
                onChange={(event) => {
                    setQuery(event.target.value);
                    setActiveIndex(0);
                }}
                onKeyDown={onKeyDown}
            />
            <ul id={listId} className="palette__list" role="listbox" aria-label={t({ ja: "候補", en: "Results" })}>
                {results.map((item, index) => (
                    <li
                        key={item.id}
                        id={optionId(item)}
                        role="option"
                        aria-selected={item === active}
                        className="palette__option"
                        onMouseMove={() => setActiveIndex(index)}
                        onClick={item.run}
                    >
                        {item.kind === "command" ? (
                            <ChevronRight className="palette__command-icon" aria-hidden="true" />
                        ) : (
                            <FileBadge kind={item.kind} />
                        )}
                        <span className="palette__label">{item.label}</span>
                        {item.detail ? <span className="palette__detail">{item.detail}</span> : null}
                        <span className="palette__hint">{item.hint}</span>
                    </li>
                ))}
            </ul>
            <p className="palette__empty" role="status">
                {results.length === 0 ? t({ ja: "一致するものはありません", en: "No matching results" }) : ""}
            </p>
        </div>
    );
}

export default function CommandPalette() {
    const { t } = useLanguage();
    const open = useUiStore((state) => state.paletteOpen);
    const initialQuery = useUiStore((state) => state.paletteQuery);
    const close = useUiStore((state) => state.closePalette);
    const dialogRef = useModalDialog(open);

    return (
        <dialog
            ref={dialogRef}
            className="palette"
            aria-label={t({ ja: "コマンドパレット", en: "Command palette" })}
            onClose={close}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    close();
                }
            }}
        >
            {open ? <PaletteBody initialQuery={initialQuery} close={close} /> : null}
        </dialog>
    );
}
