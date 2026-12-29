/**
 * The theme color and the shape of the headings' gradient, stored as "from,to,strength,fade,angle", such as
 * "#0f8a83,#0f8a83,55,70,90", with ",r" added for a radial gradient (",rm" or ",rr" where it starts
 * in the middle or at the right, then its size where not 50, as in ",rm70"), ",#rrggbb" for a third color and ",s80" for a Strength other than 50. "" is the app's
 * own white, which index.css draws; themePalette.ts draws any other. The page background is a color such as "#fff4d6",
 * or a gradient such as "linear,160,#cdeffd,#fff1d6", with "" for the usual white, or near black.
 */
const HEAD = /^(#[0-9a-f]{6}),#[0-9a-f]{6},\d{1,3},\d{1,3},\d{1,3}(,r[mr]?\d{0,3})?(,#[0-9a-f]{6})?(,s\d{1,3})?/;
const BACK = /^(#[0-9a-f]{6}|(linear|radial[mr]?\d{0,3}),\d{1,3}(,#[0-9a-f]{6}){2,3})$/;

export function normaliseHeadColor(raw: unknown): string {
    return (typeof raw === "string" && HEAD.exec(raw)?.[0]) || "";
}

/**
 * The stored background. Headings once had a "Tint the background" switch instead, saved as ",1" after their color;
 * that comes over as the pale color it painted.
 */
export function normaliseBackColor(raw: unknown, head: unknown): string {
    if (typeof raw === "string") {
        return BACK.test(raw) ? raw : "";
    }
    const main = typeof head === "string" && head.endsWith(",1") && HEAD.exec(head)?.[1];
    return main ? main.replace(/[0-9a-f]{2}/g, (part) => Math.round(255 - (255 - parseInt(part, 16)) * 0.06).toString(16)) : "";
}
