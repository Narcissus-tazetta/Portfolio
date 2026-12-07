import { CircleUser, FolderOpen, Mail, Search } from "lucide-react";
import { Link } from "react-router-dom";
import ProjectMedia from "../components/ProjectMedia";
import WalkthroughPathfinding from "../components/WalkthroughPathfinding";
import { profile, site } from "../content/profile";
import { getProjectById, projects } from "../content/projects";
import { getWorkFile, welcomeContent } from "../content/workspace";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useLanguage } from "../hooks/useLanguage";
import { useUiStore } from "../stores/portfolioStore";
import { useRecentStore } from "../stores/workspaceStore";

export default function HomePage() {
    const { t } = useLanguage();
    const openPalette = useUiStore((state) => state.openPalette);
    useDocumentMeta({ title: site.title, description: site.description });

    const visitedIds = useRecentStore((state) => state.workIds);
    // A first visit has no history yet, so the list is filled up with picks.
    const recentIds = [...new Set([...visitedIds, ...welcomeContent.recentIds])].slice(
        0,
        welcomeContent.recentIds.length,
    );
    const recent = recentIds.flatMap((id) => {
        const project = getProjectById(id);
        const file = getWorkFile(id);
        return project && file ? [{ project, file }] : [];
    });
    const featured = welcomeContent.featuredIds.flatMap((id) => getProjectById(id) ?? []);

    return (
        <div className="welcome">
            <div className="welcome__column">
                <h1 className="welcome__title">{profile.displayName}</h1>
                <p className="welcome__subtitle">{t(welcomeContent.subtitle)}</p>

                <h2 className="welcome__heading">Start</h2>
                <ul className="welcome__links">
                    <li>
                        <Link to="/works">
                            <FolderOpen aria-hidden="true" />
                            {t({ ja: "作品を開く…", en: "Open works…" })}
                        </Link>
                    </li>
                    <li>
                        <button type="button" onClick={() => openPalette()}>
                            <Search aria-hidden="true" />
                            {t({ ja: "作品を検索…", en: "Search works…" })}
                        </button>
                    </li>
                    <li>
                        <Link to="/about">
                            <CircleUser aria-hidden="true" />
                            {t({ ja: "About を開く…", en: "Open About…" })}
                        </Link>
                    </li>
                    <li>
                        <Link to="/contact">
                            <Mail aria-hidden="true" />
                            {t({ ja: "連絡する…", en: "Get in touch…" })}
                        </Link>
                    </li>
                </ul>

                <h2 className="welcome__heading">Recent</h2>
                <ul className="welcome__recent">
                    {recent.map(({ project, file }) => (
                        <li key={project.id}>
                            <Link to={`/works/${project.id}`}>
                                <span className="welcome__recent-name">{project.title}</span>
                                <span className="welcome__recent-path">~/works/{file.chip ?? project.category}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
                <Link to="/works" className="welcome__more">
                    More… ({projects.length})
                </Link>
            </div>

            <div className="welcome__column">
                <h2 className="welcome__heading welcome__heading--first">Walkthroughs</h2>
                <WalkthroughPathfinding />
                <div className="welcome__tiles">
                    {featured.map((project) => (
                        <Link key={project.id} to={`/works/${project.id}`} className="welcome-card">
                            <ProjectMedia
                                project={project}
                                imageAlt=""
                                className="welcome-card__media"
                                aspectRatio="16 / 9"
                                fit="cover"
                            />
                            <span className="welcome-card__body">
                                <span className="welcome-card__title">{project.title}</span>
                                <span className="welcome-card__text">{t(project.impact)}</span>
                            </span>
                        </Link>
                    ))}
                    <Link to="/works" className="color-block color-block--lime">
                        <span className="color-block__file">works/</span>
                        <span className="color-block__label">
                            {t({ ja: `${projects.length} 件すべて見る`, en: `See all ${projects.length}` })}
                            <span aria-hidden="true"> →</span>
                        </span>
                    </Link>
                    <Link to="/contact" className="color-block color-block--sky">
                        <span className="color-block__file">contact.sh</span>
                        <span className="color-block__label">
                            GitHub ・ Mail<span aria-hidden="true"> →</span>
                        </span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
