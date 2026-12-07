import { CircleX } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { notFoundPage } from "../content/notFound";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useLanguage } from "../hooks/useLanguage";

export default function NotFoundPage() {
    const { t } = useLanguage();
    const { pathname } = useLocation();
    useDocumentMeta({ title: notFoundPage.title, description: notFoundPage.description });

    return (
        <section className="editor-error" aria-labelledby="not-found-title">
            <CircleX className="editor-error__icon" aria-hidden="true" />
            <h1 id="not-found-title" className="editor-error__title">
                {t(notFoundPage.title)}
            </h1>
            <p>{t(notFoundPage.description)}</p>
            <p className="editor-error__path">
                <code>{pathname}</code> (404)
            </p>
            <nav className="editor-error__actions" aria-label={t({ ja: "ページの移動先", en: "Where to go next" })}>
                <Link to="/" className="button button--primary">
                    {t(notFoundPage.backHome)}
                </Link>
                <Link to="/works" className="button button--secondary">
                    {t({ ja: "作品を見る", en: "Explore works" })}
                </Link>
            </nav>
        </section>
    );
}
