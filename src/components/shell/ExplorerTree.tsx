import { ChevronRight } from "lucide-react";
import { useId, type CSSProperties } from "react";
import { Link, useLocation } from "react-router-dom";
import { pageFiles, workFiles, type FileKind } from "../../content/workspace";
import { useLanguage } from "../../hooks/useLanguage";
import { normalizePath } from "../../lib/workspaceTabs";
import { useWorkspaceStore } from "../../stores/workspaceStore";
import FileBadge from "./FileBadge";

type RowProps = {
    to: string;
    kind: FileKind;
    label: string;
    depth: number;
    active: boolean;
    open?: boolean;
    onNavigate?: () => void;
};

function TreeLink({ to, kind, label, depth, active, open, onNavigate }: RowProps) {
    return (
        <Link
            to={to}
            className="tree__row"
            style={{ "--depth": depth } as CSSProperties}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
        >
            <FileBadge kind={kind} open={open} />
            <span className="tree__label">{label}</span>
        </Link>
    );
}

export default function ExplorerTree({ onNavigate }: { onNavigate?: () => void }) {
    const { pathname } = useLocation();
    const current = normalizePath(pathname);
    const { t } = useLanguage();
    const worksFolderOpen = useWorkspaceStore((state) => state.worksFolderOpen);
    const toggleWorksFolder = useWorkspaceStore((state) => state.toggleWorksFolder);
    const folderId = useId();

    return (
        <div className="tree">
            <p className="tree__root">
                <ChevronRight className="tree__chevron tree__chevron--open" aria-hidden="true" />
                PORTFOLIO
            </p>
            <ul className="tree__list">
                <li>
                    <TreeLink
                        to={pageFiles.readme.path}
                        kind={pageFiles.readme.kind}
                        label={pageFiles.readme.fileName}
                        depth={0}
                        active={current === "/"}
                        onNavigate={onNavigate}
                    />
                </li>
                <li>
                    <div className="tree__folder">
                        <button
                            type="button"
                            className="tree__twistie"
                            aria-expanded={worksFolderOpen}
                            aria-controls={folderId}
                            aria-label={t({ ja: "works フォルダを開閉", en: "Toggle the works folder" })}
                            onClick={toggleWorksFolder}
                        >
                            <ChevronRight
                                className={`tree__chevron ${worksFolderOpen ? "tree__chevron--open" : ""}`}
                                aria-hidden="true"
                            />
                        </button>
                        <TreeLink
                            to={pageFiles.works.path}
                            kind="folder"
                            label={pageFiles.works.fileName}
                            depth={0}
                            active={current === pageFiles.works.path}
                            open={worksFolderOpen}
                            onNavigate={onNavigate}
                        />
                    </div>
                    <ul id={folderId} className="tree__list" hidden={!worksFolderOpen}>
                        {workFiles.map((file) => (
                            <li key={file.id}>
                                <TreeLink
                                    to={`/works/${file.id}`}
                                    kind={file.kind}
                                    label={file.fileName}
                                    depth={1}
                                    active={current === `/works/${file.id}` || current === `/works/${file.id}/preview`}
                                    onNavigate={onNavigate}
                                />
                            </li>
                        ))}
                    </ul>
                </li>
                {[pageFiles.about, pageFiles.contact].map((page) => (
                    <li key={page.path}>
                        <TreeLink
                            to={page.path}
                            kind={page.kind}
                            label={page.fileName}
                            depth={0}
                            active={current === page.path}
                            onNavigate={onNavigate}
                        />
                    </li>
                ))}
            </ul>
        </div>
    );
}
