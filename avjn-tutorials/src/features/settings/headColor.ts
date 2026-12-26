/**
 * The theme color and the shape of the headings' gradient, stored as "from,to,strength,fade,angle", such as
 * "#0f8a83,#0f8a83,55,70,90". "" is the app's own blue, which index.css draws; themePalette.ts draws any other.
 * The page background is a color of its own, such as "#fff4d6", with "" for the usual white, or near black.
 */
const HEAD = /^(#[0-9a-f]{6}),#[0-9a-f]{6},\d{1,3},\d{1,3},\d{2,3}/;

export function normaliseHeadColor(raw: unknown): string {
    return (typeof raw === "string" && HEAD.exec(raw)?.[0]) || "";
}

/**
 * The stored background. Headings once had a "Tint the background" switch instead, saved as ",1" after their color;
 * that comes over as the pale color it painted.
 */
export function normaliseBackColor(raw: unknown, head: unknown): string {
    if (typeof raw === "string") {
        return /^#[0-9a-f]{6}$/.test(raw) ? raw : "";
    }
    const main = typeof head === "string" && head.endsWith(",1") && HEAD.exec(head)?.[1];
    return main ? main.replace(/[0-9a-f]{2}/g, (part) => Math.round(255 - (255 - parseInt(part, 16)) * 0.06).toString(16)) : "";
}

/** A dark background takes the app's dark look, so that its text is light. */
export function isDarkBack(color: string): boolean {
    const [r, g, b] = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b < 102;
}
