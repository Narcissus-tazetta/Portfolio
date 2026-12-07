import { Link } from "react-router-dom";
import { useLanguage } from "../../hooks/useLanguage";
import type { TabInfo } from "../../lib/workspaceTabs";

export default function Breadcrumbs({ crumbs }: { crumbs: TabInfo["crumbs"] }) {
    const { t } = useLanguage();
    const last = crumbs.length - 1;

    return (
        <nav className="breadcrumbs" aria-label={t({ ja: "現在の場所", en: "Breadcrumb" })}>
            <ol>
                {crumbs.map((crumb, index) => (
                    <li key={`${crumb.label}-${index}`}>
                        {crumb.path && index !== last ? (
                            <Link to={crumb.path}>{crumb.label}</Link>
                        ) : (
                            <span aria-current={index === last ? "page" : undefined}>{crumb.label}</span>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
}
