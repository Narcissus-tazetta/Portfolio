import { type KeyboardEvent, type PointerEvent, type RefObject, useState } from "react";
import { useLanguage } from "../../hooks/useLanguage";
import { TREE_SHARE_DEFAULT, TREE_SHARE_MAX, TREE_SHARE_MIN, useWorkspaceStore } from "../../stores/workspaceStore";

const KEY_STEP = 5;

interface SidebarSashProps {
    /** The file tree above the sash; its top edge is where the split area starts. */
    treeRef: RefObject<HTMLElement | null>;
    /** The sidebar; its bottom edge is where the split area ends. */
    containerRef: RefObject<HTMLElement | null>;
    treeId: string;
}

// The WAI-ARIA window splitter pattern: a focusable separator whose value is the first pane's share.
export default function SidebarSash({ treeRef, containerRef, treeId }: SidebarSashProps) {
    const { t } = useLanguage();
    const share = useWorkspaceStore((state) => state.treeShare);
    const setShare = useWorkspaceStore((state) => state.setTreeShare);
    const [dragging, setDragging] = useState(false);

    const shareAt = (clientY: number) => {
        const top = treeRef.current!.getBoundingClientRect().top;
        const bottom = containerRef.current!.getBoundingClientRect().bottom;
        return ((clientY - top) / (bottom - top)) * 100;
    };

    const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
        if (event.button !== 0) {
            return;
        }
        // Without this the drag selects the file names it passes over.
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.focus();
        setDragging(true);
    };

    const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (dragging) {
            setShare(shareAt(event.clientY));
        }
    };

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const next = {
            ArrowUp: share - KEY_STEP,
            ArrowDown: share + KEY_STEP,
            Home: TREE_SHARE_MIN,
            End: TREE_SHARE_MAX,
        }[event.key];
        if (next !== undefined) {
            event.preventDefault();
            setShare(next);
        }
    };

    return (
        <div
            className={`sidebar__sash ${dragging ? "sidebar__sash--active" : ""}`}
            role="separator"
            aria-orientation="horizontal"
            aria-controls={treeId}
            aria-label={t({
                ja: "ファイルツリーとタイムラインの境目",
                en: "Divider between the file tree and the timeline",
            })}
            aria-valuenow={share}
            aria-valuemin={TREE_SHARE_MIN}
            aria-valuemax={TREE_SHARE_MAX}
            tabIndex={0}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={() => setDragging(false)}
            onPointerCancel={() => setDragging(false)}
            onDoubleClick={() => setShare(TREE_SHARE_DEFAULT)}
            onKeyDown={onKeyDown}
        />
    );
}
