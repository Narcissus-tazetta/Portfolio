import { useLanguage } from "../../hooks/useLanguage";
import ExplorerTree from "./ExplorerTree";
import Timeline from "./Timeline";

export default function Sidebar() {
    const { t } = useLanguage();

    return (
        <aside className="sidebar" aria-label={t({ ja: "エクスプローラー", en: "Explorer" })}>
            <p className="sidebar__title">EXPLORER</p>
            <nav className="sidebar__tree" aria-label={t({ ja: "サイト内のファイル", en: "Site files" })}>
                <ExplorerTree />
            </nav>
            <Timeline />
        </aside>
    );
}
