/**
 * The theme color and the shape of the headings' gradient, stored as "from,to,strength,fade,angle", such as
 * "#0f8a83,#0f8a83,55,70,90", with ",1" after it when the page background is tinted too. "" is the app's own blue, which index.css draws; themePalette.ts draws any other.
 */
export function normaliseHeadColor(raw: unknown): string {
    return typeof raw === "string" && /^#[0-9a-f]{6},#[0-9a-f]{6},\d{1,3},\d{1,3},\d{2,3}(,1)?$/.test(raw) ? raw : "";
}
