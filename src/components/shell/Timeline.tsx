import { ChevronRight } from "lucide-react";
import { useId } from "react";
import { commitUrl, siteUpdates, updatesLabels } from "../../content/updates";
import { useLanguage } from "../../hooks/useLanguage";
import { useWorkspaceStore } from "../../stores/workspaceStore";

export default function Timeline() {
    const { t } = useLanguage();
    const open = useWorkspaceStore((state) => state.timelineOpen);
    const toggle = useWorkspaceStore((state) => state.toggleTimeline);
    const listId = useId();

    return (
        <section className="sidebar-section">
            <h2 className="sidebar-section__heading">
                <button type="button" aria-expanded={open} aria-controls={listId} onClick={toggle}>
                    <ChevronRight className={`tree__chevron ${open ? "tree__chevron--open" : ""}`} aria-hidden="true" />
                    TIMELINE
                </button>
            </h2>
            <ol id={listId} className="timeline" hidden={!open}>
                {siteUpdates.map((update) => (
                    // One commit can carry several entries, so the SHA alone is not unique.
                    <li key={`${update.commit}-${update.message.en}`}>
                        <a href={commitUrl(update.commit)} target="_blank" rel="noopener noreferrer">
                            <span className="timeline__message">{t(update.message)}</span>
                            <time dateTime={update.date}>{update.date}</time>
                            <span className="sr-only">({t(updatesLabels.commitLink)})</span>
                        </a>
                    </li>
                ))}
            </ol>
        </section>
    );
}
