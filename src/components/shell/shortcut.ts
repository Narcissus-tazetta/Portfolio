export function isApplePlatform() {
    return typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
}

export function shortcutLabel() {
    return isApplePlatform() ? "⌘K" : "Ctrl K";
}
