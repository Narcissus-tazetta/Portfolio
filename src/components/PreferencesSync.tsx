import { useEffect, useLayoutEffect } from "react";
import { useSystemTheme } from "../hooks/useSystemTheme";
import {
    consumeThemeApplyOptions,
    syncPreferencesToDOM,
    syncResolvedTheme,
    usePreferencesStore,
} from "../stores/portfolioStore";

export default function PreferencesSync() {
    const theme = usePreferencesStore((state) => state.theme);
    const systemTheme = useSystemTheme();

    useLayoutEffect(() => {
        syncPreferencesToDOM();
    }, []);

    useEffect(() => {
        syncResolvedTheme(theme, systemTheme, consumeThemeApplyOptions());
    }, [theme, systemTheme]);

    return null;
}
