import type { LocalizedText, ProjectCategory } from "./types";

export type FileKind =
    | "java"
    | "swift"
    | "rust"
    | "ts"
    | "html"
    | "svelte"
    | "readme"
    | "md"
    | "sh"
    | "folder"
    | "welcome"
    | "browser"
    | "missing";

export const fileKinds: Record<FileKind, { language: string }> = {
    java: { language: "Java" },
    swift: { language: "Swift" },
    rust: { language: "Rust" },
    ts: { language: "TypeScript" },
    html: { language: "HTML" },
    svelte: { language: "Svelte" },
    readme: { language: "Markdown" },
    md: { language: "Markdown" },
    sh: { language: "Shell Script" },
    folder: { language: "Folder" },
    welcome: { language: "Welcome" },
    browser: { language: "Simple Browser" },
    missing: { language: "Plain Text" },
};

export type WorkFile = {
    id: string;
    fileName: string;
    kind: FileKind;
    /** Shown instead of the category where the category reads wrong, e.g. a mod filed under extensions. */
    chip?: string;
    /** Whether the demo site allows being framed; checked against its X-Frame-Options / CSP headers. */
    embeddable?: boolean;
};

// The extension follows each repository's main language on GitHub.
export const workFiles: WorkFile[] = [
    { id: "xaeronav", fileName: "xaeronav.java", kind: "java", chip: "mod" },
    { id: "pacerill", fileName: "pacerill.rs", kind: "rust", embeddable: true },
    { id: "dockmorph", fileName: "dockmorph.rs", kind: "rust" },
    { id: "live-wallpaper", fileName: "livewallpaper.swift", kind: "swift", embeddable: true },
    { id: "ceyrad", fileName: "ceyrad.rs", kind: "rust" },
    { id: "curstyle", fileName: "curstyle.swift", kind: "swift", embeddable: true },
    { id: "music-autoplay", fileName: "music-autoplay.ts", kind: "ts" },
    { id: "ai-for-discord", fileName: "ai-for-discord.ts", kind: "ts" },
    { id: "questionnaire", fileName: "questionnaire.ts", kind: "ts" },
    { id: "classroom-enhancer", fileName: "classroom-enhancer.ts", kind: "ts" },
    { id: "auto-attendance", fileName: "auto-attendance.ts", kind: "ts" },
    { id: "discord-vc-bot", fileName: "discord-vc-bot.ts", kind: "ts" },
    { id: "youtube-discord-bot", fileName: "youtube-discord-bot.ts", kind: "ts" },
    { id: "zzz-discord-reminder", fileName: "zzz-discord-reminder.ts", kind: "ts" },
    { id: "discord-command-chart", fileName: "discord-command-chart.html", kind: "html", embeddable: true },
    { id: "music-autoplay-manual", fileName: "music-autoplay-manual.svelte", kind: "svelte", embeddable: true },
];

export function getWorkFile(id: string): WorkFile | undefined {
    return workFiles.find((file) => file.id === id);
}

export const categoryLabels: Record<ProjectCategory, LocalizedText> = {
    app: { ja: "アプリ", en: "Apps" },
    bot: { ja: "Bot", en: "Bots" },
    extension: { ja: "拡張・MOD", en: "Extensions & mods" },
    web: { ja: "Web", en: "Web" },
};

export const categoryOrder: ProjectCategory[] = ["app", "bot", "extension", "web"];

export const pageFiles = {
    readme: { path: "/", fileName: "README.md", kind: "readme" },
    works: { path: "/works", fileName: "works", kind: "folder" },
    about: { path: "/about", fileName: "about.md", kind: "md" },
    contact: { path: "/contact", fileName: "contact.sh", kind: "sh" },
} as const satisfies Record<string, { path: string; fileName: string; kind: FileKind }>;

export const welcomeContent = {
    subtitle: {
        ja: "日常の「面倒」を、コードで少し楽にする。",
        en: "Making everyday hassles a little easier with code.",
    } satisfies LocalizedText,
    recentIds: ["xaeronav", "pacerill", "dockmorph", "live-wallpaper", "ceyrad"],
    featuredIds: ["xaeronav", "live-wallpaper"],
} as const;

export const accentNames: LocalizedText[] = [
    { ja: "既定", en: "Default" },
    { ja: "赤", en: "Red" },
    { ja: "橙", en: "Orange" },
    { ja: "黄", en: "Yellow" },
    { ja: "緑", en: "Green" },
    { ja: "青", en: "Blue" },
    { ja: "藍", en: "Indigo" },
    { ja: "紫", en: "Violet" },
];
