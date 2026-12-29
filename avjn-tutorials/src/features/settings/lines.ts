import densityCss from "./density.css?inline";
import type { FontChoices } from "./fontSettingsSlice";

// Part of this file, so that the first screen names one file the fewer to load.
document.head.append(Object.assign(document.createElement("style"), { textContent: densityCss }));

/**
 * Options > Application > Density, Borders and Emphasis. Loaded only once one of them is changed. For the borders, rather than name the width in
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

function rewriteRules(rules: CSSRuleList) {
    for (const rule of rules) {
        const { style, selectorText, cssRules } = rule as CSSStyleRule;
        if (style) {
            const next = rewriteDeclarations(style.cssText, selectorText);
            if (next !== style.cssText) {
                style.cssText = next;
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
export function drawSizes({ density, densityScale, borders, emphasis }: FontChoices) {
    const root = document.documentElement;
    const line = borders === 1 ? null : borders;
    root.dataset.density = density;
    root.style.setProperty("--density", String(densityScale / 100));

    for (const [name, value] of [
        ["--line", line === null ? null : `${line}px`],
        ["--grow", line === null ? null : `${2 * (line - 1)}px`],
        ["--emphasis", emphasis === null ? null : `${emphasis}px`],
    ] as const) {
        if (value === null) {
            root.style.removeProperty(name);
        } else {
            root.style.setProperty(name, value);
        }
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
