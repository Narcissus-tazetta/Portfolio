import { useCallback } from "react";
import type { LocalizedText } from "../content/types";
import { translate, usePreferencesStore } from "../stores/portfolioStore";

export function useLanguage() {
    const language = usePreferencesStore((state) => state.language);
    const setLanguage = usePreferencesStore((state) => state.setLanguage);
    const t = useCallback((text: LocalizedText) => translate(text, language), [language]);

    return { language, setLanguage, t };
}
