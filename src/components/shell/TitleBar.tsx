import { Menu, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { uiLabels } from "../../content/ui";
import { useLanguage } from "../../hooks/useLanguage";
import { useLogoAccentToggle } from "../../hooks/useLogoAccentToggle";
import { useUiStore } from "../../stores/portfolioStore";
import PrasonMark from "../PrasonMark";
import ThemeToggle from "../ThemeToggle";
import LanguageSwitch from "./LanguageSwitch";
import { shortcutLabel } from "./shortcut";

type TitleBarProps = {
    drawerOpen: boolean;
    onOpenDrawer: () => void;
};

export default function TitleBar({ drawerOpen, onOpenDrawer }: TitleBarProps) {
    const { t } = useLanguage();
    const openPalette = useUiStore((state) => state.openPalette);
    const { handleLogoClick } = useLogoAccentToggle();

    return (
        <header className="titlebar">
            <div className="titlebar__start">
                <button
                    type="button"
                    className="icon-button titlebar__menu"
                    aria-label={t(uiLabels.openMenu)}
                    aria-haspopup="dialog"
                    aria-expanded={drawerOpen}
                    onClick={onOpenDrawer}
                >
                    <Menu aria-hidden="true" />
                </button>
                <span className="titlebar__lights" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                </span>
                <Link to="/" className="titlebar__logo" onClick={handleLogoClick}>
                    <PrasonMark className="titlebar__mark" />
                    <span className="titlebar__name">prason</span>
                </Link>
            </div>
            <button
                type="button"
                className="command-center"
                aria-keyshortcuts="Meta+K Control+K"
                onClick={() => openPalette()}
            >
                <Search className="command-center__icon" aria-hidden="true" />
                <span className="command-center__label">prason — portfolio</span>
                <span className="sr-only">{t({ ja: "(作品とページを検索)", en: "(search works and pages)" })}</span>
                <kbd className="command-center__kbd">{shortcutLabel()}</kbd>
            </button>
            <div className="titlebar__actions">
                <LanguageSwitch className="titlebar__language" />
                <ThemeToggle />
            </div>
        </header>
    );
}
