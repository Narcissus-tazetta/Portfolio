import { Moon, Sun, X } from "lucide-react";
import { uiLabels } from "../../content/ui";
import { useLanguage } from "../../hooks/useLanguage";
import { useTheme } from "../../hooks/useTheme";
import ExplorerTree from "./ExplorerTree";
import LanguageSwitch from "./LanguageSwitch";
import Timeline from "./Timeline";
import { useModalDialog } from "./useModalDialog";

type MobileDrawerProps = {
    open: boolean;
    onClose: () => void;
};

export default function MobileDrawer({ open, onClose }: MobileDrawerProps) {
    const { t } = useLanguage();
    const { resolvedTheme, setTheme } = useTheme();
    const dialogRef = useModalDialog(open);
    const isDark = resolvedTheme === "dark";

    return (
        <dialog
            ref={dialogRef}
            className="drawer"
            aria-label={t({ ja: "エクスプローラー", en: "Explorer" })}
            onClose={onClose}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div className="drawer__panel">
                <div className="drawer__header">
                    <p className="sidebar__title">EXPLORER</p>
                    <button type="button" className="icon-button" aria-label={t(uiLabels.closeMenu)} onClick={onClose}>
                        <X aria-hidden="true" />
                    </button>
                </div>
                <nav className="drawer__tree" aria-label={t({ ja: "サイト内のファイル", en: "Site files" })}>
                    <ExplorerTree onNavigate={onClose} />
                </nav>
                <Timeline />
                <div className="drawer__settings">
                    <LanguageSwitch />
                    <button
                        type="button"
                        className="drawer__theme"
                        aria-label={t(isDark ? uiLabels.switchToLight : uiLabels.switchToDark)}
                        onClick={() => setTheme(isDark ? "light" : "dark", { animate: true })}
                    >
                        {isDark ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
                        {isDark ? "Dark" : "Light"}
                    </button>
                </div>
            </div>
        </dialog>
    );
}
