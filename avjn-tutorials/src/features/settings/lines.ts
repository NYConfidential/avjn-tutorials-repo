import densityCss from "./density.css?inline";
import type { FontChoices } from "./fontSettingsSlice";

// Part of this file, so that the first screen names one file the fewer to load.
document.head.append(Object.assign(document.createElement("style"), { textContent: densityCss }));

/**
 * Options > Application > Density, Borders, Emphasis, Shade and the two gaps. Loaded after the first screen; the gaps are 5px
 * until moved.
 * For the borders and gaps, rather than name the width in
 * every style sheet, which the first screen has no room for, this rewrites each border's width in the sheets the page
 * has loaded into a variable that falls back to the width it was, so nothing changes until a slider sets it.
 */

/** A border's width, or the lesson boxes' top edge; not its radius, color or style. */
const BORDERS =
    /(^|;\s*)(border(?:-(?:top|right|bottom|left|block|inline)(?:-(?:start|end))?)?(?:-width)?|--expand-line):([^;]*)/g;

/** Sizes that grow with the border, so that a thicker one doesn't eat the room inside. */
const SIZES = /(^|;\s*)(--(?:control-height|field-height|bar-item|control-size)):\s*([^;]+)/g;

/** Icons and chevrons drawn with borders, and the white rings of the color knobs, aren't lines round a box. */
const ICONS = /icon|tree-toggle/;
const RINGS = /rgb\(255, 255, 255\)|#fff/i;

/** The room between things: what a container puts between them, and the margins above and below a box. */
const SPACES = /(^|;\s*)((?:row-|column-)?gap|margin(?:-top|-bottom|-block(?:-start|-end)?)?):([^;]*)/g;

/** Reading text, code, the menu's rows, the app's header and the inside of a badge keep their own spacing. */
const TEXT = /(^|[\s>+~(,])(p|li|ul|ol|pre|code|table|td|th|dl|dt|dd)(?![\w-])|\.tree|preview|app-header|explanation|level-label/;

/** The values of a shorthand; a space inside brackets doesn't part two. */
const values = (list: string) => list.match(/(?:[^\s()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))+/g) ?? [];

/** A length made to follow the gap slider of its direction, as it was until that is moved. */
function spaced(value: string, axis: "x" | "y"): string {
    // Between buttons a gap is measured from their shaded frames.
    if (value.includes("--button-gap") || value.includes("--frame-size")) {
        return `var(--frames-${axis}, ${value})`;
    }

    // --space is the phones' own gap, which the sliders' start stands for, whatever Density makes of the padding.
    return `var(--gap-${axis}, ${value.replace("var(--space)", "5px")})`;
}

/** A margin worth replacing is a step between two boxes, not a pull into one or a large offset. */
function isStep(value: string): boolean {
    const size = value === "var(--space)" ? 5 : /^[\d.]+(px|rem)$/.test(value) ? parseFloat(value) : 0;
    return size > 0 && size <= (value.endsWith("rem") ? 1.5 : 24);
}

export function rewriteSpaces(css: string, selector = ""): string {
    if (TEXT.test(selector)) {
        return css;
    }

    return css.replace(SPACES, (whole, start: string, name: string, value: string) => {
        const parts = values(value);
        const [first = "", second = first, third = first, ...rest] = parts;

        if (!first || /var\(--(gap|frames)-|!important/.test(value)) {
            return whole;
        }

        const down = (step: string) => (isStep(step) ? spaced(step, "y") : step);
        let next: string[];

        if (name === "gap") {
            next = [spaced(first, "y"), spaced(second, "x")];
        } else if (name.endsWith("gap")) {
            next = [spaced(value.trim(), name === "row-gap" ? "y" : "x")];
        } else if (name === "margin") {
            next = [down(first), second, down(third), ...rest];
        } else {
            next = parts.map(down);
        }

        return `${start}${name}: ${next.join(" ")}`;
    });
}

export function rewriteDeclarations(css: string, selector = ""): string {
    if (ICONS.test(selector)) {
        return css;
    }
    // A box or a radio with no line at all couldn't be seen, so it keeps a thin one.
    const tick = /checkbox|radio/.test(selector);

    return css
        .replace(BORDERS, (whole, start: string, name: string, value: string) => {
            if (RINGS.test(value) || value.includes("var(--line") || value.includes("var(--emphasis")) {
                return whole;
            }

            const next = value.replace(/(?<![\w.-])(\d*\.?\d+)px/g, (size, digits: string) => {
                const width = Number(digits);
                if (width === 0) {
                    return size;
                }
                const own = width < 2 ? `var(--line, ${size})` : `var(--emphasis, ${size})`;
                return tick ? `max(1px, ${own})` : own;
            });

            return `${start}${name}:${next}`;
        })
        .replace(SIZES, (whole, start: string, name: string, value: string) =>
            value.includes("var(--grow") ? whole : `${start}${name}: calc(${value} + var(--grow, 0px))`,
        )
        .replace("-1px - var(--frame-size)", "-1 * var(--line, 1px) - var(--frame-size)");
}

/**
 * Sets only what changed. Writing the whole of a rule's text back loses what a shorthand with a variable in it stands
 * for: the lessons' text turned to the browser's serif font that way.
 */
export function applyDeclaration(style: CSSStyleDeclaration, before: string, after: string) {
    const old = before.split(";");

    after.split(";").forEach((declaration, index) => {
        if (declaration !== old[index]) {
            const [name, ...value] = declaration.split(":");
            style.setProperty(name!.trim(), value.join(":").trim());
        }
    });
}

function rewriteRules(rules: CSSRuleList) {
    for (const rule of rules) {
        const { style, selectorText, cssRules } = rule as CSSStyleRule;
        if (style) {
            const next = rewriteSpaces(rewriteDeclarations(style.cssText, selectorText), selectorText);
            if (next !== style.cssText) {
                applyDeclaration(style, style.cssText, next);
            }
        }
        if (cssRules) {
            rewriteRules(cssRules);
        }
    }
}

const done = new WeakSet<CSSStyleSheet>();

function rewriteSheets() {
    for (const sheet of document.styleSheets) {
        // A sheet from another site can't be read, and has none of the app's borders.
        if (!done.has(sheet) && (!sheet.href || sheet.href.startsWith(location.origin))) {
            done.add(sheet);
            rewriteRules(sheet.cssRules);
        }
    }
}

let watching = false;

/** Rewrites the sheets loaded so far, and each one that comes later with a part of the app. */
export function drawSizes({ density, densityScale, sizes }: FontChoices) {
    const root = document.documentElement;

    const px = (value: number | undefined, most: number) =>
        value === undefined ? "" : `${Math.min(most, Math.max(0, value))}px`;

    const frames = (gap: string) => gap && `calc(2 * var(--frame-size) + ${gap})`;
    const line = px(sizes.borders, 5);
    const [y, x] = [px(sizes.gapY ?? 5, 20), px(sizes.gapX ?? 5, 20)];
    root.dataset.density = density;
    root.toggleAttribute("data-denser", density === "custom" && densityScale > 100);
    root.style.setProperty("--density", String(densityScale / 100));

    // An empty value takes the variable away, so what it stands for is as the style sheets have it.
    for (const [name, value] of [
        ["--line", line],
        ["--grow", line && `calc(2 * (${line} - 1px))`],
        ["--emphasis", px(sizes.emphasis, 4)],
        ["--frame-size", px(sizes.shade, 8)],
        ["--gap-y", y],
        ["--gap-x", x],
        ["--frames-y", frames(y)],
        ["--frames-x", frames(x)],
    ] as const) {
        root.style.setProperty(name, value);
    }

    rewriteSheets();
    if (watching) {
        return;
    }
    watching = true;
    new MutationObserver((changes) => {
        for (const node of changes.flatMap((change) => [...change.addedNodes])) {
            node.addEventListener("load", rewriteSheets, { once: true });
        }
        rewriteSheets();
    }).observe(document.head, { childList: true });
}
