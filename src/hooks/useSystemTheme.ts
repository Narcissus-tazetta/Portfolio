import { useSyncExternalStore } from "react";
import { subscribeSystemTheme } from "../lib/subscribeSystemTheme";
import { getSystemTheme, type ResolvedTheme } from "../stores/portfolioStore";

const getServerSystemTheme = (): ResolvedTheme => "dark";

export function useSystemTheme(): ResolvedTheme {
    return useSyncExternalStore(subscribeSystemTheme, getSystemTheme, getServerSystemTheme);
}
