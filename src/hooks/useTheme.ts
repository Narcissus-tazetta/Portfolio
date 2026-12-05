import { resolveTheme, usePreferencesStore } from "../stores/portfolioStore";
import { useSystemTheme } from "./useSystemTheme";

export function useTheme() {
    const theme = usePreferencesStore((state) => state.theme);
    const setTheme = usePreferencesStore((state) => state.setTheme);
    const resolvedTheme = resolveTheme(theme, useSystemTheme());

    return { theme, resolvedTheme, setTheme };
}
