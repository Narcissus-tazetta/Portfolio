import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LocalizedText } from "../content/types";
import { applyLanguageWithTransition } from "../lib/languageTransition";
import { applyThemeToDom } from "../lib/themeTransition";

export type Language = "ja" | "en";
export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

const PERSIST_KEY = "portfolio-preferences";

export type TransitionOptions = {
    animate?: boolean;
};

let pendingThemeApplyOptions: TransitionOptions | undefined;

function isLanguage(value: unknown): value is Language {
    return value === "ja" || value === "en";
}

function isTheme(value: unknown): value is Theme {
    return value === "light" || value === "dark" || value === "system";
}

function readLanguageFromUrl(): Language | null {
    const requested = new URLSearchParams(window.location.search).get("lang");
    return isLanguage(requested) ? requested : null;
}

function applyLanguage(language: Language) {
    document.documentElement.lang = language;
}

// 0 is the default blue; 1–7 walk the rainbow from red to violet.
export const ACCENT_STEPS = 7;

function isAccentIndex(value: unknown): value is number {
    return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= ACCENT_STEPS;
}

function applyAccent(accentIndex: number) {
    if (accentIndex === 0) {
        delete document.documentElement.dataset.accent;
        return;
    }

    document.documentElement.dataset.accent = String(accentIndex);
}

export function getSystemTheme(): ResolvedTheme {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function resolveTheme(theme: Theme, systemTheme: ResolvedTheme = getSystemTheme()): ResolvedTheme {
    return theme === "system" ? systemTheme : theme;
}

export function consumeThemeApplyOptions(): TransitionOptions | undefined {
    const options = pendingThemeApplyOptions;
    pendingThemeApplyOptions = undefined;
    return options;
}

interface PreferencesState {
    language: Language;
    theme: Theme;
    accentIndex: number;
    setLanguage: (language: Language, options?: TransitionOptions) => void;
    setTheme: (theme: Theme, options?: TransitionOptions) => void;
    cycleAccent: () => void;
    resetAccent: () => void;
}

export const usePreferencesStore = create<PreferencesState>()(
    persist(
        (set) => ({
            language: "en",
            theme: "system",
            accentIndex: 0,
            setLanguage: (language, options) => {
                const currentLanguage = usePreferencesStore.getState().language;
                if (language === currentLanguage) {
                    return;
                }

                if (options?.animate) {
                    void applyLanguageWithTransition(language, (nextLanguage) => {
                        applyLanguage(nextLanguage);
                        set({ language: nextLanguage });
                    });
                    return;
                }

                applyLanguage(language);
                set({ language });
            },
            setTheme: (theme, options) => {
                pendingThemeApplyOptions = options;
                set({ theme });
            },
            cycleAccent: () =>
                set((state) => {
                    const accentIndex = (state.accentIndex + 1) % (ACCENT_STEPS + 1);
                    applyAccent(accentIndex);
                    return { accentIndex };
                }),
            resetAccent: () => {
                applyAccent(0);
                set({ accentIndex: 0 });
            },
        }),
        {
            name: PERSIST_KEY,
            partialize: (state) => ({
                language: state.language,
                theme: state.theme,
                accentIndex: state.accentIndex,
            }),
            // A ?lang= link states the visitor's intent for this visit, so it has
            // to survive rehydration from a previously stored preference.
            merge: (persisted, current) => {
                const stored = (persisted ?? {}) as Partial<Record<keyof PreferencesState, unknown>>;

                return {
                    ...current,
                    language:
                        readLanguageFromUrl() ?? (isLanguage(stored.language) ? stored.language : current.language),
                    theme: isTheme(stored.theme) ? stored.theme : current.theme,
                    accentIndex: isAccentIndex(stored.accentIndex) ? stored.accentIndex : current.accentIndex,
                };
            },
            onRehydrateStorage: () => (state, error) => {
                if (!state) {
                    console.error("Failed to restore stored preferences", error);
                    return;
                }

                applyLanguage(state.language);
                applyAccent(state.accentIndex);
                applyThemeToDom(resolveTheme(state.theme));
            },
        },
    ),
);

export function translate(text: LocalizedText, language: Language): string {
    return text[language];
}

interface UiState {
    pageVisible: boolean;
    slowPageFade: boolean;
    paletteOpen: boolean;
    paletteQuery: string;
    setPageVisible: (visible: boolean) => void;
    setSlowPageFade: (slow: boolean) => void;
    openPalette: (query?: string) => void;
    closePalette: () => void;
}

export const useUiStore = create<UiState>((set) => ({
    pageVisible: true,
    slowPageFade: false,
    paletteOpen: false,
    paletteQuery: "",
    setPageVisible: (pageVisible) => set({ pageVisible }),
    setSlowPageFade: (slowPageFade) => set({ slowPageFade }),
    openPalette: (paletteQuery = "") => set({ paletteOpen: true, paletteQuery }),
    closePalette: () => set({ paletteOpen: false }),
}));

export function syncPreferencesToDOM() {
    const state = usePreferencesStore.getState();
    applyLanguage(state.language);
    applyAccent(state.accentIndex);
}

export function syncResolvedTheme(theme: Theme, systemTheme: ResolvedTheme, options?: TransitionOptions) {
    applyThemeToDom(resolveTheme(theme, systemTheme), options?.animate ?? false);
}
