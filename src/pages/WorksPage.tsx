import { Search } from "lucide-react";
import { useId, useState } from "react";
import { Link } from "react-router-dom";
import ProjectMedia from "../components/ProjectMedia";
import FileBadge from "../components/shell/FileBadge";
import { sectionLabels } from "../content/profile";
import { projects } from "../content/projects";
import type { Project, ProjectCategory } from "../content/types";
import { categoryLabels, categoryOrder, getWorkFile, workFiles } from "../content/workspace";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useLanguage } from "../hooks/useLanguage";
import { hasDetailPage } from "../lib/workspaceTabs";

const ordered: Project[] = workFiles.flatMap((file) => projects.find((project) => project.id === file.id) ?? []);

function WorkCard({ project }: { project: Project }) {
    const { t } = useLanguage();
    const file = getWorkFile(project.id);
    const stack = (project.techStack ?? project.tags).slice(0, 3).join(" · ");

    return (
        <Link to={`/works/${project.id}`} className="work-card">
            <ProjectMedia project={project} imageAlt="" className="work-card__media" aspectRatio="16 / 9" fit="cover" />
            <span className="work-card__body">
                <span className="work-card__head">
                    {file ? <FileBadge kind={file.kind} /> : null}
                    <span className="work-card__title">{project.title}</span>
                    <span className={`category-chip category-chip--${project.category}`}>
                        {file?.chip ?? project.category}
                    </span>
                </span>
                <span className="work-card__text">{t(project.description)}</span>
                <span className="work-card__stack">{stack}</span>
            </span>
        </Link>
    );
}

export default function WorksPage() {
    const { t } = useLanguage();
    const searchId = useId();
    const [filter, setFilter] = useState<ProjectCategory | "all">("all");
    const [query, setQuery] = useState("");
    useDocumentMeta({ title: { ja: "Works", en: "Works" }, description: sectionLabels.worksIntro, path: "works" });

    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const visible = ordered.filter((project) => {
        if (!hasDetailPage(project) || (filter !== "all" && project.category !== filter)) {
            return false;
        }
        const haystack = [
            project.title,
            t(project.description),
            ...project.tags,
            ...(project.techStack ?? []),
            getWorkFile(project.id)?.fileName ?? "",
        ]
            .join(" ")
            .toLowerCase();
        return tokens.every((token) => haystack.includes(token));
    });

    const filters: { id: ProjectCategory | "all"; label: string; count: number }[] = [
        { id: "all", label: t({ ja: "すべて", en: "All" }), count: projects.length },
        ...categoryOrder.map((category) => ({
            id: category,
            label: t(categoryLabels[category]),
            count: projects.filter((project) => project.category === category).length,
        })),
    ];

    return (
        <div className="works-page">
            <div className="works-page__toolbar">
                <h1 className="works-page__title">
                    <FileBadge kind="folder" open />
                    works/
                    <span className="works-page__count">{projects.length} items</span>
                </h1>
                <div className="search-field">
                    <Search aria-hidden="true" />
                    <label htmlFor={searchId} className="sr-only">
                        {t({ ja: "作品を絞り込む", en: "Filter works" })}
                    </label>
                    <input
                        id={searchId}
                        type="search"
                        placeholder={t({ ja: "作品を絞り込む", en: "Filter works" })}
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                </div>
            </div>
            <p className="works-page__intro">{t(sectionLabels.worksIntro)}</p>
            <div className="filter-chips" role="group" aria-label={t({ ja: "作品の種類", en: "Project category" })}>
                {filters.map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        className="filter-chip"
                        aria-pressed={filter === item.id}
                        onClick={() => setFilter(item.id)}
                    >
                        {item.label}
                        <span className="filter-chip__count">{item.count}</span>
                    </button>
                ))}
            </div>
            <p className="sr-only" aria-live="polite">
                {t({ ja: `${visible.length} 件の作品`, en: `${visible.length} works` })}
            </p>
            {visible.length > 0 ? (
                <ul className="works-grid">
                    {visible.map((project) => (
                        <li key={project.id}>
                            <WorkCard project={project} />
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="works-page__empty">
                    <p>{t({ ja: "一致する作品はありません。", en: "No works match." })}</p>
                    <button
                        type="button"
                        className="button button--secondary"
                        onClick={() => {
                            setQuery("");
                            setFilter("all");
                        }}
                    >
                        {t({ ja: "絞り込みを解除", en: "Clear filters" })}
                    </button>
                </div>
            )}
        </div>
    );
}
