import ProfileAvatar from "../components/ProfileAvatar";
import { aboutPage, type AboutSection } from "../content/about";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useLanguage } from "../hooks/useLanguage";

function SectionBody({ section }: { section: AboutSection }) {
    const { t } = useLanguage();

    return (
        <>
            {section.paragraphs && section.quote ? (
                <blockquote>
                    {section.paragraphs.map((paragraph) => (
                        <p key={paragraph.en}>{t(paragraph)}</p>
                    ))}
                </blockquote>
            ) : null}
            {section.paragraphs && !section.quote
                ? section.paragraphs.map((paragraph) => <p key={paragraph.en}>{t(paragraph)}</p>)
                : null}
            {section.items ? (
                <table className="markdown__table">
                    <tbody>
                        {section.items.map((item) => (
                            <tr key={item.id}>
                                <th scope="row">
                                    <code className={`md-chip md-chip--${item.id}`}>{item.id}</code>
                                    {t(item.label)}
                                </th>
                                <td>{t(item.description)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : null}
            {section.tags ? (
                <ul className="token-list">
                    {section.tags.map((tag) => (
                        <li key={tag} className="token">
                            {tag}
                        </li>
                    ))}
                </ul>
            ) : null}
        </>
    );
}

export default function AboutPage() {
    const { t } = useLanguage();
    useDocumentMeta({ title: aboutPage.title, description: aboutPage.tagline, path: "about" });

    return (
        <article className="markdown">
            <header className="markdown__header">
                <ProfileAvatar className="markdown__avatar" />
                <div>
                    <h1>{t(aboutPage.title)}</h1>
                    <p className="markdown__tagline">{t(aboutPage.tagline)}</p>
                </div>
            </header>
            {aboutPage.sections.map((section) => (
                <section key={section.title.en}>
                    <h2>{t(section.title)}</h2>
                    <SectionBody section={section} />
                </section>
            ))}
        </article>
    );
}
