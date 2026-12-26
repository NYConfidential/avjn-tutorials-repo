/**
 * Every color of the app that is blue out of the box, worked out from a chosen theme color. It loads only when a color
 * is chosen, so it costs the first screen nothing.
 */

import { isDarkBack } from "./headColor";
import { paintStatusBar } from "./theme";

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
    const toward = luminance(page) > 0.5 ? 0 : 255;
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

/** The headings' gradient: strength is how deep the color is, fade how much of it is gone at the far end. */
export function headGradient(value: string): string {
    const [from, to, strength, fade, angle] = value.split(",");

    const stop = (color: string, share: number) => {
        const percent = (factor: number) => Math.round(Number(strength) * factor * share);
        return both(mix(color, percent(0.5), "#fff"), mix(color, percent(0.7), DARK_PAGE));
    };

    return `linear-gradient(${angle}deg,${stop(from, 1)},${stop(to, 1 - Number(fade) / 100)})`;
}

/** The CSS variables a theme color replaces. The main color is the first of the value; see headColor.ts. */
export function themeVariables(value: string): Record<string, string> {
    const main = value.slice(0, 7);
    const accent = readable(main, "#ffffff", 6.2);
    const text = readable(main, "#ffffff", 7);
    const darkAccent = readable(main, DARK_PAGE, 7);
    const darkText = readable(main, DARK_PAGE, 10);
    const see = (light: number, dark: number) => both(mix(accent, light, "transparent"), mix(darkAccent, dark, "transparent"));
    const tint = (light: number, dark: number) => both(mix(main, light, "#fff"), mix(main, dark, DARK_PAGE));

    return {
        "--head-bg": headGradient(value),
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

/** The app's own blue written as a chosen color. */
export const STANDARD_COLOR = "#1d5fd6,#1d5fd6,55,70,90";

const toHex = (values: number[]) => `#${values.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;

/** A share of the color over a page color, as a plain hex code. */
export function blend(color: string, percent: number, page: string): string {
    const under = channels(page);
    return toHex(channels(color).map((value, i) => under[i] + ((value - under[i]) * percent) / 100));
}

/**
 * A background that text reads on: a light color is paled, or a dark one deepened, until the page's softer text has
 * enough contrast against it.
 */
export function paintable(color: string): string {
    const [text, toward] = isDarkBack(color) ? ["#b4bcc9", "#000000"] : ["#454c5a", "#ffffff"];
    let shade = color;

    for (let share = 4; share <= 100 && contrast(shade, text) < 7; share += 4) {
        shade = blend(toward, share, color);
    }
    return shade;
}

/** The page's color in each look. A light background has a dark partner for the dark theme; a dark one is used as is. */
export function backPages(back: string): [light: string, dark: string] {
    const own = paintable(back);
    return [own, isDarkBack(back) ? own : paintable(blend(own, 18, DARK_PAGE))];
}

/** Writes the theme color and the background to <html>, over index.css; "" takes one away again. */
export function paintTheme(head: string, back: string) {
    const root = document.documentElement;
    const [light, dark] = back ? backPages(back) : ["", ""];
    const backVariables = { "--bg": back && both(light, dark), "--bar-light": light, "--bar-dark": dark };
    const headNames = Object.keys(themeVariables(STANDARD_COLOR));
    const headVariables = head ? themeVariables(head) : Object.fromEntries(headNames.map((name) => [name, ""]));

    // Setting a property to "" removes it.
    for (const [name, shade] of Object.entries({ ...headVariables, ...backVariables })) {
        root.style.setProperty(name, shade);
    }
    root.toggleAttribute("data-theme-color", Boolean(head || back));
    paintStatusBar();
}
