import { type CSSProperties, useId, useRef } from "react";
import { useLanguage } from "../../hooks/useLanguage";
import { useWorkspaceStore } from "../../stores/workspaceStore";
import ExplorerTree from "./ExplorerTree";
import SidebarSash from "./SidebarSash";
import Timeline from "./Timeline";

export default function Sidebar() {
    const { t } = useLanguage();
    const timelineOpen = useWorkspaceStore((state) => state.timelineOpen);
    const treeShare = useWorkspaceStore((state) => state.treeShare);
    const asideRef = useRef<HTMLElement>(null);
    const treeRef = useRef<HTMLElement>(null);
    const treeId = useId();

    return (
        <aside
            ref={asideRef}
            className="sidebar"
            aria-label={t({ ja: "エクスプローラー", en: "Explorer" })}
            style={{ "--tree-share": treeShare } as CSSProperties}
        >
            <p className="sidebar__title">EXPLORER</p>
            <nav
                ref={treeRef}
                id={treeId}
                className="sidebar__tree"
                aria-label={t({ ja: "サイト内のファイル", en: "Site files" })}
            >
                <ExplorerTree />
            </nav>
            {timelineOpen ? <SidebarSash treeRef={treeRef} containerRef={asideRef} treeId={treeId} /> : null}
            <Timeline />
        </aside>
    );
}
