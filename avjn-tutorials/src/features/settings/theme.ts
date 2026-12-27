/** Light or dark, as chosen in Options, or "system" to follow the device. */
export type Theme = "system" | "light" | "dark";

export const THEMES: readonly Theme[] = ["system", "light", "dark"];
export const FACTORY_THEME: Theme = "system";

const DARK_QUERY = "(prefers-color-scheme: dark)";
/** The page background of each look, which an installed app also paints the phone's status bar with. */
const BAR_COLORS = { light: "#ffffff", dark: "#16171d" };

/** A stored theme made valid; a missing one follows the device, as the app always did. */
export function normaliseTheme(raw: unknown): Theme {
    return THEMES.find((value) => value === raw) ?? FACTORY_THEME;
}

/** Colors the status bar as the page: a tinted background's own color (themePalette.ts), or else the usual one. */
export function paintStatusBar() {
    const look = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    const tint = document.documentElement.style.getPropertyValue(`--bar-${look}`);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", tint || BAR_COLORS[look]);
}

let repaint = () => {};
/** Sets the look again; see applyTheme. */
let refreshLook = () => repaint();

/** themePalette.ts hands over how it paints, to be run again whenever the theme turns light or dark. */
export function paintWith(paint: () => void) {
    repaint = paint;
    refreshLook();
}

/**
 * Sets data-theme on <html> to "light" or "dark", which every dark style in the app reads. With "system" it changes
 * with the device's setting; the returned function stops watching that. A background that only one look reads on
 * overrides the choice through data-force.
 */
export function applyTheme(theme: Theme): () => void {
    const dark = window.matchMedia(DARK_QUERY);

    const set = () => {
        const root = document.documentElement.dataset;
        // data-scheme is the theme chosen, which picks the colors; data-theme the look they are read in.
        root.scheme = theme === "system" ? (dark.matches ? "dark" : "light") : theme;
        repaint();
        root.theme = root.force || root.scheme;
        paintStatusBar();
    };

    refreshLook = set;
    set();
    dark.addEventListener("change", set);
    return () => dark.removeEventListener("change", set);
}
