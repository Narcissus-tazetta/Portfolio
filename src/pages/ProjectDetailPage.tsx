import { ArrowRight, ExternalLink, Globe } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import ProjectMedia from "../components/ProjectMedia";
import GithubIcon from "../components/icons/GithubIcon";
import { profile, site } from "../content/profile";
import { projectDetailLabels } from "../content/projectDetail";
import { getProjectById } from "../content/projects";
import { fileKinds, getWorkFile, workFiles } from "../content/workspace";
import { useActiveSection } from "../hooks/useActiveSection";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useLanguage } from "../hooks/useLanguage";
import { projectImageAlt } from "../lib/projectImageAlt";
import { hasDetailPage, previewUrl } from "../lib/workspaceTabs";

const kindLabels = {
    personal: { ja: "個人制作", en: "Personal" },
    commissioned: { ja: "依頼制作", en: "Commissioned" },
} as const;

export default function ProjectDetailPage() {
    const { projectId } = useParams();
    const { language, t } = useLanguage();
    const project = projectId ? getProjectById(projectId) : undefined;
    const [mediaActive, setMediaActive] = useState(false);
    const sections = [
        { id: "details", label: "DETAILS" },
        ...(project?.features?.length ? [{ id: "features", label: "FEATURES" }] : []),
        ...(project?.techStack?.length ? [{ id: "tech", label: "TECH" }] : []),
    ];
    const activeSection = useActiveSection(sections.map((section) => section.id));
    useDocumentMeta(
        project
            ? {
                  title: { ja: `${project.title} — Prason`, en: `${project.title} — Prason` },
                  description: project.description,
                  path: `works/${project.id}`,
                  image: language === "en" && project.thumbnailEn ? project.thumbnailEn : project.thumbnail,
              }
            : { title: site.title },
    );

    if (!hasDetailPage(project)) {
        return <Navigate to="/works" replace />;
    }

    const file = getWorkFile(project.id);
    const preview = previewUrl(project);
    const stack = project.techStack ?? [];
    const order = workFiles.map((item) => item.id);
    const nextId = order[(order.indexOf(project.id) + 1) % order.length];
    const next = getProjectById(nextId);
    const secondaryLinks = [
        project.links.demo && { href: project.links.demo, label: { ja: "サイトを見る", en: "Live site" } },
        project.links.release && { href: project.links.release, label: { ja: "リリース", en: "Releases" } },
        project.links.invite && { href: project.links.invite, label: { ja: "Discord に追加", en: "Add to Discord" } },
    ].filter((link) => !!link);

    return (
        <article className="extension-page">
            <header className="extension-page__header">
                <ProjectMedia
                    project={project}
                    imageAlt=""
                    className="extension-page__icon"
                    aspectRatio="1 / 1"
                    fit="cover"
                    loading="eager"
                />
                <div className="extension-page__summary">
                    <h1 className="extension-page__title">
                        {project.title}
                        <span className={`category-chip category-chip--${project.category}`}>
                            {file?.chip ?? project.category}
                        </span>
                    </h1>
                    <p className="extension-page__meta">
                        <a href={project.links.github} target="_blank" rel="noopener noreferrer">
                            {profile.handle}
                        </a>
                        <span aria-hidden="true">|</span>
                        <span>{t(kindLabels[project.kind])}</span>
                        {stack.length > 0 ? (
                            <>
                                <span aria-hidden="true">|</span>
                                <span>{stack.slice(0, 3).join(" · ")}</span>
                            </>
                        ) : null}
                    </p>
                    <p className="extension-page__description">{t(project.description)}</p>
                    <div className="extension-page__actions">
                        <a
                            href={project.links.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="button button--primary"
                        >
                            <GithubIcon className="button__icon" />
                            {t({ ja: "GitHub で見る", en: "View on GitHub" })}
                        </a>
                        {preview ? (
                            <Link to={`/works/${project.id}/preview`} className="button button--secondary">
                                <Globe aria-hidden="true" />
                                {t({ ja: "ここでサイトを開く", en: "Open the site here" })}
                            </Link>
                        ) : null}
                        {secondaryLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="button button--secondary"
                            >
                                {t(link.label)}
                                <ExternalLink aria-hidden="true" />
                            </a>
                        ))}
                    </div>
                </div>
            </header>

            <nav className="extension-page__tabs" aria-label={t({ ja: "このページの項目", en: "On this page" })}>
                {sections.map((section) => (
                    <a
                        key={section.id}
                        href={`#${section.id}`}
                        aria-current={section.id === activeSection ? "true" : undefined}
                    >
                        {section.label}
                    </a>
                ))}
            </nav>

            <div className="extension-page__body">
                <div className="extension-page__main">
                    <section id="details" className="extension-page__section">
                        <h2 className="sr-only">DETAILS</h2>
                        <div
                            className="extension-page__visual"
                            onMouseEnter={() => setMediaActive(true)}
                            onMouseLeave={() => setMediaActive(false)}
                        >
                            <ProjectMedia
                                project={project}
                                imageAlt={projectImageAlt(project, t(project.description))}
                                loading="eager"
                                active={mediaActive}
                            />
                        </div>
                        <p className="extension-page__lead">{t(project.impact)}</p>
                        <p>{t(project.context)}</p>
                    </section>
                    {project.features?.length ? (
                        <section id="features" className="extension-page__section">
                            <h2>{t(projectDetailLabels.features)}</h2>
                            <ul className="extension-page__features">
                                {project.features.map((feature) => (
                                    <li key={feature.en}>{t(feature)}</li>
                                ))}
                            </ul>
                        </section>
                    ) : null}
                    {stack.length ? (
                        <section id="tech" className="extension-page__section">
                            <h2>{t(projectDetailLabels.tech)}</h2>
                            <ul className="token-list">
                                {stack.map((name) => (
                                    <li key={name} className="token">
                                        {name}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ) : null}
                </div>

                <aside className="extension-page__aside" aria-label={t({ ja: "作品の情報", en: "About this work" })}>
                    <h2>Categories</h2>
                    <ul className="token-list">
                        {project.tags.map((tag) => (
                            <li key={tag} className="token">
                                {tag}
                            </li>
                        ))}
                    </ul>
                    <h2>Resources</h2>
                    <ul className="extension-page__resources">
                        <li>
                            <a href={project.links.github} target="_blank" rel="noopener noreferrer">
                                Repository
                            </a>
                        </li>
                        {project.links.demo ? (
                            <li>
                                <a href={project.links.demo} target="_blank" rel="noopener noreferrer">
                                    Website
                                </a>
                            </li>
                        ) : null}
                        {project.links.release ? (
                            <li>
                                <a href={project.links.release} target="_blank" rel="noopener noreferrer">
                                    Releases
                                </a>
                            </li>
                        ) : null}
                        {project.links.invite ? (
                            <li>
                                <a href={project.links.invite} target="_blank" rel="noopener noreferrer">
                                    {t(projectDetailLabels.invite)}
                                </a>
                            </li>
                        ) : null}
                    </ul>
                    <h2>More Info</h2>
                    <dl className="extension-page__info">
                        <dt>{t({ ja: "種類", en: "Type" })}</dt>
                        <dd>{t(kindLabels[project.kind])}</dd>
                        {file ? (
                            <>
                                <dt>{t({ ja: "言語", en: "Language" })}</dt>
                                <dd>{fileKinds[file.kind].language}</dd>
                            </>
                        ) : null}
                        <dt>{t({ ja: "ファイル", en: "File" })}</dt>
                        <dd>{file?.fileName ?? project.id}</dd>
                    </dl>
                </aside>
            </div>

            {next && next.id !== project.id ? (
                <Link to={`/works/${next.id}`} className="extension-page__next">
                    <span>{t({ ja: "次の作品", en: "Next work" })}</span>
                    <strong>{next.title}</strong>
                    <ArrowRight aria-hidden="true" />
                </Link>
            ) : null}
        </article>
    );
}
