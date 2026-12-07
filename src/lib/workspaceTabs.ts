import { getProjectById } from "../content/projects";
import type { Project } from "../content/types";
import { fileKinds, getWorkFile, pageFiles, type FileKind } from "../content/workspace";

export function hasDetailPage(
    project: Project | undefined,
): project is Project & { links: NonNullable<Project["links"]> } {
    return !!project && project.detailLayout !== "external" && !!project.links;
}

export function previewUrl(project: Project): string | undefined {
    return getWorkFile(project.id)?.embeddable ? project.links?.demo : undefined;
}

export type TabInfo = {
    path: string;
    label: string;
    kind: FileKind;
    language: string;
    crumbs: { label: string; path?: string }[];
    /** Set when the route only redirects, so it must not linger as a tab. */
    redirectsTo?: string;
};

export function normalizePath(pathname: string): string {
    const trimmed = pathname.replace(/\/+$/, "");
    return trimmed === "" ? "/" : trimmed;
}

const ROOT_CRUMB = { label: "portfolio" };
const WORKS_CRUMB = { label: "works", path: "/works" };

export function describePath(path: string): TabInfo {
    if (path === "/") {
        return { path, label: "Welcome", kind: "welcome", language: "Welcome", crumbs: [{ label: "Welcome" }] };
    }

    for (const page of [pageFiles.works, pageFiles.about, pageFiles.contact]) {
        if (path === page.path) {
            return {
                path,
                label: page.kind === "folder" ? `${page.fileName}/` : page.fileName,
                kind: page.kind,
                language: fileKinds[page.kind].language,
                crumbs: [ROOT_CRUMB, { label: page.fileName }],
            };
        }
    }

    const workMatch = /^\/works\/([^/]+)(\/preview)?$/.exec(path);
    const project = workMatch ? getProjectById(workMatch[1]) : undefined;
    const file = workMatch ? getWorkFile(workMatch[1]) : undefined;

    if (workMatch && !hasDetailPage(project)) {
        return { ...missing(path), redirectsTo: "/works" };
    }

    if (workMatch?.[2] && project && !previewUrl(project)) {
        return { ...missing(path), redirectsTo: `/works/${project.id}` };
    }

    if (project && file) {
        const fileCrumb = { label: file.fileName, path: `/works/${project.id}` };

        if (workMatch?.[2]) {
            return {
                path,
                label: `Simple Browser — ${project.title}`,
                kind: "browser",
                language: fileKinds.browser.language,
                crumbs: [ROOT_CRUMB, WORKS_CRUMB, fileCrumb, { label: "preview" }],
            };
        }

        return {
            path,
            label: file.fileName,
            kind: file.kind,
            language: fileKinds[file.kind].language,
            crumbs: [ROOT_CRUMB, WORKS_CRUMB, { label: file.fileName }],
        };
    }

    return missing(path);
}

function missing(path: string): TabInfo {
    const segments = path.split("/").filter(Boolean);
    return {
        path,
        label: segments.at(-1) ?? path,
        kind: "missing",
        language: fileKinds.missing.language,
        crumbs: [ROOT_CRUMB, ...segments.map((segment) => ({ label: segment }))],
    };
}
