import { ExternalLink, RotateCw } from "lucide-react";
import { useId, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import GithubIcon from "../components/icons/GithubIcon";
import { site } from "../content/profile";
import { getProjectById } from "../content/projects";
import { getWorkFile } from "../content/workspace";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useLanguage } from "../hooks/useLanguage";
import { hasDetailPage, previewUrl } from "../lib/workspaceTabs";

export default function ProjectPreviewPage() {
    const { projectId } = useParams();
    const { t } = useLanguage();
    const project = projectId ? getProjectById(projectId) : undefined;
    const [reloadKey, setReloadKey] = useState(0);
    const addressId = useId();
    useDocumentMeta(
        project
            ? {
                  title: { ja: `${project.title} のサイト — Prason`, en: `${project.title} website — Prason` },
                  description: project.description,
                  path: `works/${project.id}/preview`,
                  image: project.thumbnail,
                  noindex: true,
              }
            : { title: site.title },
    );

    if (!hasDetailPage(project)) {
        return <Navigate to="/works" replace />;
    }

    const url = previewUrl(project);
    if (!url) {
        return <Navigate to={`/works/${project.id}`} replace />;
    }

    const file = getWorkFile(project.id);

    return (
        <div className="simple-browser">
            <div className="simple-browser__frame">
                <div className="simple-browser__toolbar">
                    <button
                        type="button"
                        className="icon-button"
                        aria-label={t({ ja: "再読み込み", en: "Reload" })}
                        onClick={() => setReloadKey((key) => key + 1)}
                    >
                        <RotateCw aria-hidden="true" />
                    </button>
                    <label htmlFor={addressId} className="sr-only">
                        URL
                    </label>
                    <input id={addressId} className="simple-browser__address" type="url" value={url} readOnly />
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="icon-button"
                        aria-label={t({ ja: "新しいタブで開く", en: "Open in a new tab" })}
                    >
                        <ExternalLink aria-hidden="true" />
                    </a>
                </div>
                <iframe
                    key={reloadKey}
                    className="simple-browser__view"
                    src={url}
                    title={t({ ja: `${project.title} のサイト`, en: `${project.title} website` })}
                    sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-downloads"
                    referrerPolicy="strict-origin-when-cross-origin"
                />
            </div>
            <aside className="simple-browser__aside" aria-labelledby="preview-title">
                <p className="simple-browser__file">{file?.fileName.toUpperCase()}</p>
                <h1 id="preview-title" className="simple-browser__title">
                    {project.title}
                </h1>
                <p>{t(project.description)}</p>
                <p className="simple-browser__context">{t(project.context)}</p>
                {project.techStack?.length ? (
                    <ul className="token-list">
                        {project.techStack.slice(0, 4).map((name) => (
                            <li key={name} className="token">
                                {name}
                            </li>
                        ))}
                    </ul>
                ) : null}
                <div className="simple-browser__actions">
                    <a href={url} target="_blank" rel="noopener noreferrer" className="button button--primary">
                        {t({ ja: "サイトを新しいタブで開く", en: "Open the site in a new tab" })}
                        <ExternalLink aria-hidden="true" />
                    </a>
                    <a
                        href={project.links.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="button button--secondary"
                    >
                        <GithubIcon className="button__icon" />
                        GitHub
                    </a>
                    {project.links.release ? (
                        <a
                            href={project.links.release}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="button button--secondary"
                        >
                            {t({ ja: "リリース", en: "Releases" })}
                            <ExternalLink aria-hidden="true" />
                        </a>
                    ) : null}
                    <Link to={`/works/${project.id}`} className="button button--secondary">
                        {t({ ja: "作品の詳細", en: "Work details" })}
                    </Link>
                </div>
            </aside>
        </div>
    );
}
