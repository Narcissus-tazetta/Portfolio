import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface WorkspaceState {
    tabs: string[];
    sidebarVisible: boolean;
    worksFolderOpen: boolean;
    timelineOpen: boolean;
    /** Percentage of the sidebar's split area given to the file tree while the timeline is open. */
    treeShare: number;
    openTab: (path: string) => void;
    closeTab: (path: string) => void;
    toggleSidebar: () => void;
    toggleWorksFolder: () => void;
    toggleTimeline: () => void;
    setTreeShare: (share: number) => void;
}

export const TREE_SHARE_DEFAULT = 50;
export const TREE_SHARE_MIN = 10;
export const TREE_SHARE_MAX = 90;

// sessionStorage keeps the open tabs across reloads but forgets them with the browser tab,
// which is how the tab bar of a single editor window behaves.
export const useWorkspaceStore = create<WorkspaceState>()(
    persist(
        (set) => ({
            tabs: [],
            sidebarVisible: true,
            worksFolderOpen: true,
            timelineOpen: true,
            treeShare: TREE_SHARE_DEFAULT,
            openTab: (path) => set((state) => (state.tabs.includes(path) ? state : { tabs: [...state.tabs, path] })),
            closeTab: (path) => set((state) => ({ tabs: state.tabs.filter((tab) => tab !== path) })),
            toggleSidebar: () => set((state) => ({ sidebarVisible: !state.sidebarVisible })),
            toggleWorksFolder: () => set((state) => ({ worksFolderOpen: !state.worksFolderOpen })),
            toggleTimeline: () => set((state) => ({ timelineOpen: !state.timelineOpen })),
            setTreeShare: (share) =>
                set({ treeShare: Math.min(TREE_SHARE_MAX, Math.max(TREE_SHARE_MIN, Math.round(share))) }),
        }),
        {
            name: "portfolio-workspace",
            storage: createJSONStorage(() => sessionStorage),
        },
    ),
);

const RECENT_LIMIT = 5;

interface RecentState {
    workIds: string[];
    recordWork: (id: string) => void;
}

// Unlike the open tabs, the works a visitor opened are worth keeping between visits,
// like VS Code's Recent list.
export const useRecentStore = create<RecentState>()(
    persist(
        (set) => ({
            workIds: [],
            recordWork: (id) =>
                set((state) => ({
                    workIds: [id, ...state.workIds.filter((workId) => workId !== id)].slice(0, RECENT_LIMIT),
                })),
        }),
        { name: "portfolio-recent" },
    ),
);
