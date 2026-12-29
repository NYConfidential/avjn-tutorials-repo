/**
 * Every color of the app that is neutral out of the box, worked out from a chosen theme color. It loads only when a color
 * is chosen, so it costs the first screen nothing.
 */

import "./themeBack.css";
import { paintStatusBar, paintWith } from "./theme";

const DARK_PAGE = "#16171d";

const channels = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));

function luminance(hex: string): number {
    const [r, g, b] = channels(hex).map((value) => {
        const share = value / 255;
        return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(one: string, other: string): number {
    const [low, high] = [luminance(one), luminance(other)].sort((a, b) => a - b);
    return (high + 0.05) / (low + 0.05);
}

/** The color, darkened on a light page or lightened on a dark one until text in it reads at the wanted contrast. */
export function readable(color: string, page: string, wanted: number): string {
    const toward = contrast("#000000", page) >= contrast("#ffffff", page) ? 0 : 255;
    let shade = color;

    for (let step = 1; step <= 25 && contrast(shade, page) < wanted; step++) {
        const mixed = channels(color).map((value) => Math.round(value + ((toward - value) * step) / 25));
        shade = `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
    }
    return shade;
}

const mix = (color: string, percent: number, base: string) => `color-mix(in srgb,${color} ${percent}%,${base})`;
/** One value for the light theme and one for the dark; light-dark() picks by the color scheme where it is used. */
const both = (light: string, dark: string) => `light-dark(${light},${dark})`;

/**
 * A gradient of either shape. A radial one is told where it starts, "" for the left, "m" or "r", and then its size
 * where that isn't 50, which spreads the colors just to the far corner.
 */
export function gradient(radial: string | undefined, angle: string | number, stops: string[], y: string) {
    if (radial === undefined) {
        return `linear-gradient(${angle}deg,${stops})`;
    }
    const [, place, size] = /^([mr]?)(\d*)/.exec(radial)!;
    const spread = size ? stops.map((stop, i) => `${stop} ${(Number(size) * 2 * i) / (stops.length - 1)}%`) : stops;

    return `radial-gradient(circle at ${place === "m" ? 50 : place ? 100 : 0}% ${y},${spread})`;
}

/** The ready-made themes' strength. */
const SOFT_STRENGTH = 55;

/** The Strength the reader set, 0 to 100, kept as ",s80" at the value's end; at 50 colors are as picked. */
export const vividOf = (value: string) => Number(/,s(\d+)/.exec(value)?.[1] ?? 50);

/** The color grayer below 50, down to gray at 0, and richer above it, up to the most vivid of its hue at 100. */
export function saturate(color: string, vivid: number): string {
    const values = channels(color);
    const [low, high] = [Math.min(...values), Math.max(...values)];
    const light = (low + high) / 2;
    const now = (high - low) / (255 - Math.abs(2 * light - 255));

    // A gray has no hue to bring out.
    if (vivid === 50 || high === low) {
        return color;
    }
    const wanted = vivid < 50 ? (now * vivid) / 50 : now + ((1 - now) * (vivid - 50)) / 50;

    return toHex(values.map((value) => light + ((value - light) * wanted) / now));
}

/**
 * The headings' gradient: strength is how deep the color is, fade how much of it is gone at the far end. A Strength
 * set above 50 deepens a soft, fading look too, up to the whole color at 100.
 */
export function headGradient(value: string): string {
    const { extra, angle, stops } = headStops(value);

    return gradient(extra.find((part) => part[0] === "r")?.slice(1), angle, stops, "50%");
}

/** The gradient's colors, from its start to its end. */
function headStops(value: string) {
    const [from, to, strength, fade, angle, ...extra] = value.split(",");
    const third = extra.find((part) => part.startsWith("#"));
    const vivid = vividOf(value);
    const colors = (third ? [from, third, to] : [from, to]).map((color) => saturate(color, vivid));
    const more = Math.max(0, vivid - 50) / 50;

    // Up to the ready-made themes' strength a heading is a soft tint; past it the color deepens to as picked, though
    // never so far that the heading's text is lost on it.
    const amount = Number(strength) + (100 - Number(strength)) * more;
    const deep = Math.max(0, amount - SOFT_STRENGTH) / (100 - SOFT_STRENGTH);
    const light = Math.min(amount, SOFT_STRENGTH) * 0.5 + deep * (100 - SOFT_STRENGTH * 0.5);
    const dark = Math.min(amount, SOFT_STRENGTH) * 0.7 + deep * (100 - SOFT_STRENGTH * 0.7);

    const stops = colors.map((color, i) => {
        const share = 1 - (((Number(fade) * (1 - more)) / 100) * i) / (colors.length - 1);

        const percent = (target: number, page: string, text: string) => {
            let shown = Math.round(target * share);
            while (shown > 0 && contrast(blend(color, shown, page), text) < 4.5) {
                shown--;
            }
            return shown;
        };

        return both(
            mix(color, percent(light, "#ffffff", "#0b0d12"), "#fff"),
            mix(color, percent(dark, DARK_PAGE, "#f3f4f6"), DARK_PAGE),
        );
    });

    return { extra, angle: angle!, stops };
}

/** The CSS variables a theme color replaces. The main color is the first of the value; see headColor.ts. */
export function themeVariables(value: string): Record<string, string> {
    const main = saturate(value.slice(0, 7), vividOf(value));
    const accent = readable(main, "#ffffff", 6.2);
    const text = readable(main, "#ffffff", 7);
    const darkAccent = readable(main, DARK_PAGE, 7);
    const darkText = readable(main, DARK_PAGE, 10);
    const see = (light: number, dark: number) => both(mix(accent, light, "transparent"), mix(darkAccent, dark, "transparent"));
    const tint = (light: number, dark: number) => both(mix(main, light, "#fff"), mix(main, dark, DARK_PAGE));
    const { stops } = headStops(value);

    return {
        "--head-bg": headGradient(value),
        "--shade-from": stops[0]!,
        "--shade-to": stops[stops.length - 1]!,
        "--accent": both(accent, darkAccent),
        "--accent-bg": see(10, 15),
        "--accent-border": see(45, 50),
        "--hover-bg": see(6, 8),
        "--level-bg": tint(8, 18),
        "--level-border": tint(30, 55),
        "--level-text": both(text, darkText),
        "--level-selected-bg": both(accent, darkAccent),
        // Badges are white in both themes, so they take the light theme's colors.
        "--level-badge-border": mix(accent, 50, "#fff"),
        "--level-badge-text": text,
        "--level-solid-bg": accent,
        "--code-frame": tint(5, 9),
        "--code-edge": tint(16, 24),
        "--code-tint": tint(10, 18),
        "--code-label-text": both(text, darkText),
        "--code-control-border": tint(30, 38),
        "--code-accent": both(accent, darkAccent),
    };
}

/** The app's own white written as a chosen color. */
export const STANDARD_COLOR = "#ffffff,#ffffff,55,70,90";

const toHex = (values: number[]) => `#${values.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;

/** A share of the color over a page color, as a plain hex code. */
export function blend(color: string, percent: number, page: string): string {
    const under = channels(page);
    return toHex(channels(color).map((value, i) => under[i] + ((value - under[i]) * percent) / 100));
}

/** The colors of a stored background, whether one or a gradient's. */
export const stopsOf = (back: string): string[] => back.match(/#[0-9a-f]{6}/g) ?? [];

/** One color that stands for the background where a gradient can't be used. */
export function pageColor(back: string): string {
    const stops = stopsOf(back).map(channels);
    return toHex([0, 1, 2].map((i) => stops.reduce((sum, stop) => sum + stop[i], 0) / stops.length));
}

/** The text color each look uses for its softer text. */
const SOFT = { light: "#454c5a", dark: "#b4bcc9" };
const PURE = { light: "#000000", dark: "#ffffff" };

/**
 * The look a background calls for. A pale one has none of its own ("") and follows the theme, with a dark partner.
 * Any other is shown as picked in both themes, under dark or light text, whichever reads better.
 */
export function backLook(back: string, asPicked = false): "" | "light" | "dark" {
    if (!back || (!asPicked && stopsOf(back).every((stop) => contrast(stop, SOFT.light) >= 7))) {
        return "";
    }
    const page = pageColor(back);
    return contrast(page, PURE.light) >= contrast(page, PURE.dark) ? "light" : "dark";
}

/** Whether some part of the background is too close to the text's color for comfortable reading. */
export function hardToRead(back: string, asPicked = false): boolean {
    const look = backLook(back, asPicked);
    return look !== "" && stopsOf(back).some((stop) => contrast(stop, PURE[look]) < 7);
}

/** A color of the background as each theme shows it. */
function inBothThemes(color: string, look: string): string {
    if (look) {
        return color;
    }
    return both(color, partnerOf(color));
}

/** The deep shade a pale color takes in the dark theme. */
function partnerOf(color: string): string {
    let partner = blend(color, 18, DARK_PAGE);
    for (let share = 4; share <= 100 && contrast(partner, SOFT.dark) < 7; share += 4) {
        partner = blend("#000000", share, partner);
    }
    return partner;
}

/** A background as the dark theme shows it while it follows the light one. */
export const darkPartner = (back: string) => (backLook(back) ? back : back.replace(/#[0-9a-f]{6}/g, partnerOf));

/** What the page shows behind everything: one color, and over it the gradient if the background is one. */
export function backStyle(back: string, asPicked = false): { color: string; image: string } {
    const look = backLook(back, asPicked);
    const [kind, angle] = back.split(",");
    const stops = stopsOf(back).map((stop) => inBothThemes(stop, look));
    return {
        color: inBothThemes(pageColor(back), look),
        image: stops.length > 1 ? gradient(kind[0] === "r" ? kind.slice(6) : undefined, angle, stops, "20%") : "",
    };
}

/**
 * Writes the colors of the theme in use to <html>, over index.css, now and whenever it turns light or dark; "" takes
 * one away again. A dark color of "auto" follows the light one.
 */
export function paintTheme(head: string, back: string, headDark = "auto", backDark = "auto") {
    paintWith(() => {
        const dark = document.documentElement.dataset.scheme === "dark";
        // A color picked for the dark theme is shown as picked, however pale.
        const own = dark && backDark !== "auto";
        write(dark && headDark !== "auto" ? headDark : head, own ? backDark : back, own);
    });
}

function write(head: string, back: string, asPicked: boolean) {
    const root = document.documentElement;
    const look = backLook(back, asPicked);
    const page = back ? pageColor(back) : "";
    const { color, image } = back ? backStyle(back, asPicked) : { color: "", image: "" };
    // On a background of a middling shade, text goes pure black or white and links keep clear of it.
    const strong = look !== "" && contrast(page, SOFT[look]) < 7;
    const text = strong ? PURE[look] : "";

    const headNames = Object.keys(themeVariables(STANDARD_COLOR));

    const variables: Record<string, string> = head
        ? themeVariables(head)
        : Object.fromEntries(headNames.map((name) => [name, ""]));

    if (strong) {
        const link = readable(head ? saturate(head.slice(0, 7), vividOf(head)) : STANDARD_COLOR.slice(0, 7), page, 4.5);
        variables["--accent"] = link;
        variables["--level-text"] = link;
    }
    Object.assign(variables, {
        "--bg": color,
        "--page-image": image,
        "--text": text,
        "--text-h": text,
        "--text-muted": text,
        "--bar-light": back && (look ? page : color.slice("light-dark(".length, "light-dark(".length + 7)),
        "--bar-dark": back && (look ? page : color.slice(-8, -1)),
    });

    // Setting a property to "" removes it.
    for (const [name, shade] of Object.entries(variables)) {
        root.style.setProperty(name, shade);
    }
    root.toggleAttribute("data-theme-color", Boolean(head || back));
    root.toggleAttribute("data-page-gradient", Boolean(image));
    // Headings in a deep color take plain text: the accent would be lost on them.
    root.toggleAttribute("data-head-deep", Number(head.split(",")[2]) > SOFT_STRENGTH || vividOf(head) > 50);
    if (look) {
        root.dataset.force = look;
    } else {
        delete root.dataset.force;
    }
    root.dataset.theme = look || root.dataset.scheme || root.dataset.theme;
    paintStatusBar();
}
