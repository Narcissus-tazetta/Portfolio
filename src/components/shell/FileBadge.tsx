import type { FileKind } from "../../content/workspace";
import { fileIcons } from "./fileIcons";

export default function FileBadge({ kind, open = false }: { kind: FileKind; open?: boolean }) {
    // The Welcome tab keeps a plain mark so it follows the rainbow accent.
    if (kind === "welcome") {
        return (
            <span className="file-badge file-badge--welcome" aria-hidden="true">
                ◆
            </span>
        );
    }

    const icon = kind === "folder" && open ? fileIcons.folderOpen : fileIcons[kind];
    return (
        <svg
            className="file-badge"
            viewBox={icon.viewBox}
            aria-hidden="true"
            focusable="false"
            dangerouslySetInnerHTML={{ __html: icon.body }}
        />
    );
}
