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

function applyAccentPurple(accentPurple: boolean) {
    document.documentElement.classList.toggle("accent-purple", accentPurple);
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
    accentPurple: boolean;
    setLanguage: (language: Language, options?: TransitionOptions) => void;
    setTheme: (theme: Theme, options?: TransitionOptions) => void;
    toggleAccentPurple: () => void;
}

export const usePreferencesStore = create<PreferencesState>()(
    persist(
        (set) => ({
            language: "en",
            theme: "system",
            accentPurple: false,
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
            toggleAccentPurple: () =>
                set((state) => {
                    const accentPurple = !state.accentPurple;
                    applyAccentPurple(accentPurple);
                    return { accentPurple };
                }),
        }),
        {
            name: PERSIST_KEY,
            partialize: (state) => ({
                language: state.language,
                theme: state.theme,
                accentPurple: state.accentPurple,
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
                    accentPurple: Boolean(stored.accentPurple),
                };
            },
            onRehydrateStorage: () => (state, error) => {
                if (!state) {
                    console.error("Failed to restore stored preferences", error);
                    return;
                }

                applyLanguage(state.language);
                applyAccentPurple(state.accentPurple);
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
    setPageVisible: (visible: boolean) => void;
    setSlowPageFade: (slow: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
    pageVisible: true,
    slowPageFade: false,
    setPageVisible: (pageVisible) => set({ pageVisible }),
    setSlowPageFade: (slowPageFade) => set({ slowPageFade }),
}));

export function syncPreferencesToDOM() {
    const state = usePreferencesStore.getState();
    applyLanguage(state.language);
    applyAccentPurple(state.accentPurple);
}

export function syncResolvedTheme(theme: Theme, systemTheme: ResolvedTheme, options?: TransitionOptions) {
    applyThemeToDom(resolveTheme(theme, systemTheme), options?.animate ?? false);
}
