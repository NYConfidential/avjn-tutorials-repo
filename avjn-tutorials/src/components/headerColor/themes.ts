import { headGradient, readable, STANDARD_COLOR } from "../../features/settings/themePalette";

export interface HeadParts {
    from: string;
    to: string;
    strength: number;
    fade: number;
    angle: number;
}

export const STANDARD: HeadParts = { from: "#1d5fd6", to: "#1d5fd6", strength: 55, fade: 70, angle: 90 };

export const joinParts = ({ from, to, strength, fade, angle }: HeadParts) => [from, to, strength, fade, angle].join(",");

export function splitParts(value: string): HeadParts {
    const [from, to, strength, fade, angle] = (value || STANDARD_COLOR).split(",");
    return { from, to, strength: Number(strength), fade: Number(fade), angle: Number(angle) };
}

const theme = (name: string, from: string, to: string = from) => ({ name, value: joinParts({ ...STANDARD, from, to }) });

/** Ready-made colors. The first is the app's own blue. */
export const THEMES: readonly { name: string; value: string }[] = [
    { name: "Blue (default)", value: "" },
    theme("Sky", "#0e8fc4"),
    theme("Lagoon", "#1d5fd6", "#0f8a83"),
    theme("Teal", "#0f8a83"),
    theme("Forest", "#2f7d32"),
    theme("Meadow", "#5a8f1e", "#c9a20c"),
    theme("Amber", "#c98a0c"),
    theme("Sunset", "#e0701a", "#d0453f"),
    theme("Crimson", "#c62f3b"),
    theme("Slate", "#4f5d73"),
];

export function headColorName(value: string): string {
    return THEMES.find((entry) => entry.value === value)?.name ?? "Custom";
}

/** Ready-made page backgrounds. The first is the usual one: white, or near black in the dark theme. */
export const BACKGROUNDS: readonly { name: string; value: string }[] = [
    { name: "White (default)", value: "" },
    { name: "Cream", value: "#fff6dc" },
    { name: "Sand", value: "#f6ead8" },
    { name: "Blush", value: "#fdeaea" },
    { name: "Mint", value: "#e2f6ea" },
    { name: "Sky", value: "#e3f1fd" },
    { name: "Gray", value: "#edeff2" },
    { name: "Charcoal", value: "#1c1d21" },
    { name: "Navy", value: "#0f1b30" },
    { name: "Pine", value: "#0f2119" },
    { name: "Espresso", value: "#231a14" },
];

export function backColorName(value: string): string {
    return BACKGROUNDS.find((entry) => entry.value === value)?.name ?? "Custom";
}

/** The shades the drag area offers for a background: all of them pale, or all of them deep, so that text reads. */
export const BACK_SHADES = {
    light: { saturation: [0, 0.35], brightness: [0.88, 1] },
    dark: { saturation: [0, 0.65], brightness: [0.07, 0.24] },
} as const;

/** The app's own blue as index.css draws it, written so that both themes can be shown at once. */
const BLUE =
    "linear-gradient(90deg,light-dark(color-mix(in srgb,#eef4ff,#bcd3fb 30%),color-mix(in srgb,#1f2a40,#3d5a8f 30%))," +
    "light-dark(color-mix(in srgb,#eef4ff,#fff 60%),color-mix(in srgb,#1f2a40,#16171d 60%)))";

/** The badge on a sample heading; badges are white in both themes. */
export function sampleBadge(value: string) {
    if (value === "") {
        return { color: "#1650c7", borderColor: "#8ab4f5" };
    }
    const main = value.slice(0, 7);
    return { color: readable(main, "#ffffff", 7), borderColor: `color-mix(in srgb,${main} 50%,#fff)` };
}

export const sampleGradient = (value: string) => (value === "" ? BLUE : headGradient(value));

/** The hue slider runs from red to blue, which leaves purple out. */
export const HUE_MAX = 225;
const HUE_SATURATION = 0.75;
const HUE_LIGHTNESS = 0.43;

function hslToHex(hue: number, saturation: number, lightness: number): string {
    const amount = saturation * Math.min(lightness, 1 - lightness);

    const channel = (offset: number) => {
        const step = (offset + hue / 30) % 12;
        const value = lightness - amount * Math.max(-1, Math.min(step - 3, 9 - step, 1));
        return Math.round(value * 255)
            .toString(16)
            .padStart(2, "0");
    };

    return `#${channel(0)}${channel(8)}${channel(4)}`;
}

function hexToHsl(hex: string): [number, number, number] {
    const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
    const max = Math.max(r, g, b);
    const range = max - Math.min(r, g, b);
    const lightness = max - range / 2;
    if (range === 0) {
        return [0, 0, lightness];
    }
    const sector = max === r ? (g - b) / range : max === g ? (b - r) / range + 2 : (r - g) / range + 4;
    return [(sector * 60 + 360) % 360, range / (1 - Math.abs(2 * lightness - 1)), lightness];
}

export const hueColor = (hue: number) => hslToHex(hue, HUE_SATURATION, HUE_LIGHTNESS);

/** Where a color sits on the hue slider; one beyond its ends sits at the nearer end. */
export function hueOf(hex: string): number {
    const hue = Math.round(hexToHsl(hex)[0]);
    return hue <= HUE_MAX ? hue : hue < (360 + HUE_MAX) / 2 ? HUE_MAX : 0;
}

/**
 * A typed code made usable, or null while it isn't a color yet. Very light and very dark colors are brought toward the
 * middle, so that heading text stays readable in both themes.
 */
export function parseCode(text: string): string | null {
    const match = /^#?([0-9a-f]{6})$/i.exec(text.trim());
    return match ? `#${match[1].toLowerCase()}` : null;
}

export function parseHex(text: string): string | null {
    const hex = parseCode(text);
    if (!hex) {
        return null;
    }
    const [hue, saturation, lightness] = hexToHsl(hex);
    const readable = Math.min(0.62, Math.max(0.25, lightness));
    return readable === lightness ? hex : hslToHex(hue, saturation, readable);
}

/** A color as the drag area sees it: hue in degrees, saturation and brightness from 0 to 1. */
export interface Shade {
    hue: number;
    saturation: number;
    brightness: number;
}

/** How far the drag area goes. For headings: no pick washes one out or blacks it over. */
export interface ShadeRange {
    saturation: readonly [number, number];
    brightness: readonly [number, number];
}

export const HEAD_SHADES: ShadeRange = { saturation: [0.15, 1], brightness: [0.35, 1] };

export function shadeToHex({ hue, saturation, brightness }: Shade): string {
    const lightness = brightness * (1 - saturation / 2);
    const room = Math.min(lightness, 1 - lightness);
    return hslToHex(hue, room === 0 ? 0 : (brightness - lightness) / room, lightness);
}

export function hexToShade(hex: string): Shade {
    const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
    const brightness = Math.max(r, g, b);
    const range = brightness - Math.min(r, g, b);
    // The color's own hue, even past the slider's ends, so that dragging keeps it.
    return { hue: hexToHsl(hex)[0], saturation: brightness === 0 ? 0 : range / brightness, brightness };
}
