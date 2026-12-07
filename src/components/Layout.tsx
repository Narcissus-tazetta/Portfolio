import { Suspense, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { getWorkFile } from "../content/workspace";
import { describePath, normalizePath } from "../lib/workspaceTabs";
import { useUiStore } from "../stores/portfolioStore";
import { useRecentStore, useWorkspaceStore } from "../stores/workspaceStore";
import ActivityBar from "./shell/ActivityBar";
import Breadcrumbs from "./shell/Breadcrumbs";
import CommandPalette from "./shell/CommandPalette";
import EditorTabs from "./shell/EditorTabs";
import MobileDrawer from "./shell/MobileDrawer";
import MobileNav from "./shell/MobileNav";
import Sidebar from "./shell/Sidebar";
import StatusBar from "./shell/StatusBar";
import TitleBar from "./shell/TitleBar";
import { SkipLink } from "./SkipLink";

export default function Layout() {
    const { pathname } = useLocation();
    const path = normalizePath(pathname);
    const info = describePath(path);
    const openTab = useWorkspaceStore((state) => state.openTab);
    const recordWork = useRecentStore((state) => state.recordWork);
    const sidebarVisible = useWorkspaceStore((state) => state.sidebarVisible);
    const openPalette = useUiStore((state) => state.openPalette);
    const [drawerOpen, setDrawerOpen] = useState(false);

    useEffect(() => {
        if (!info.redirectsTo) {
            openTab(path);
        }
    }, [info.redirectsTo, openTab, path]);

    useEffect(() => {
        const workId = /^\/works\/([^/]+)/.exec(path)?.[1];
        if (workId && getWorkFile(workId) && !info.redirectsTo) {
            recordWork(workId);
        }
    }, [info.redirectsTo, path, recordWork]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === "k") {
                event.preventDefault();
                openPalette();
            }
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [openPalette]);

    return (
        <div className={`ide ${sidebarVisible ? "" : "ide--sidebar-hidden"}`}>
            <SkipLink />
            <TitleBar drawerOpen={drawerOpen} onOpenDrawer={() => setDrawerOpen(true)} />
            <div className="ide__body">
                <ActivityBar />
                {sidebarVisible ? <Sidebar /> : null}
                <div className="editor">
                    <div className="editor__header">
                        <EditorTabs current={info} />
                        <Breadcrumbs crumbs={info.crumbs} />
                    </div>
                    <main id="main-content" className="editor__content" tabIndex={-1}>
                        <Suspense fallback={null}>
                            <Outlet />
                        </Suspense>
                    </main>
                </div>
            </div>
            <StatusBar info={info} />
            <MobileNav onOpenDrawer={() => setDrawerOpen(true)} />
            <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
            <CommandPalette />
        </div>
    );
}
