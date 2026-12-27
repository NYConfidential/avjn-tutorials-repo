import { headGradient, readable, STANDARD_COLOR, stopsOf } from "../../features/settings/themePalette";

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

/** A color or a gradient, as the picker edits it. */
export interface Paint {
    kind: "solid" | "linear" | "radial";
    angle: number;
    /** One color when solid, else two or three, in their order along the gradient. */
    colors: string[];
}

export interface HeadParts extends Paint {
    strength: number;
    fade: number;
}

export const STANDARD: HeadParts = { kind: "solid", angle: 90, colors: ["#1d5fd6"], strength: 55, fade: 70 };

export function joinParts({ kind, angle, colors, strength, fade }: HeadParts): string {
    const [from, ...rest] = colors;
    const radial = kind === "radial" ? ["r"] : [];
    const third = kind !== "solid" && rest.length > 1 ? [rest[0]] : [];
    const to = kind === "solid" ? from : rest[rest.length - 1];
    return [from, to, strength, fade, angle, ...radial, ...third].join(",");
}

export function splitParts(value: string): HeadParts {
    const [from, to, strength, fade, angle, ...extra] = (value || STANDARD_COLOR).split(",");
    const third = extra.find((part) => part.startsWith("#"));
    const radial = extra.includes("r");
    const solid = from === to && !third && !radial;
    return {
        kind: solid ? "solid" : radial ? "radial" : "linear",
        angle: Number(angle),
        colors: solid ? [from] : third ? [from, third, to] : [from, to],
        strength: Number(strength),
        fade: Number(fade),
    };
}

export function splitBack(value: string): Paint {
    const [kind, angle] = value.split(",");
    const colors = stopsOf(value);
    return colors.length > 1
        ? { kind: kind === "radial" ? "radial" : "linear", angle: Number(angle), colors }
        : // The usual background shows as the white it is until a color is picked.
          { kind: "solid", angle: 160, colors: [colors[0] ?? "#ffffff"] };
}

export const joinBack = ({ kind, angle, colors }: Paint) => (kind === "solid" ? colors[0] : [kind, angle, ...colors].join(","));

const theme = (name: string, from: string, to: string = from) => ({
    name,
    value: [from, to, STANDARD.strength, STANDARD.fade, STANDARD.angle].join(","),
});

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
    theme("Ocean", "#0f3f8f", "#0e8fc4"),
    theme("Mint", "#0f8a83", "#8bc34a"),
    theme("Gold", "#e8b400", "#e0701a"),
    theme("Rose", "#d0453f", "#f08aa0"),
    theme("Earth", "#8a5a2b", "#5a8f1e"),
    theme("Ink", "#111827", "#4f5d73"),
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

/** Ready-made gradients, from the palest to the darkest. */
export const BACK_GRADIENTS: readonly { name: string; value: string }[] = [
    ["Pearl", "linear,160,#ffffff,#eceff4"],
    ["Dune", "linear,160,#f6ead8,#ffffff"],
    ["Sea", "linear,160,#cdeffd,#d7f7e4"],
    ["Dawn", "linear,160,#ffd9c2,#fff6dc"],
    ["Rose", "linear,160,#fdd9dd,#fff1e6"],
    ["Spring", "linear,160,#e3f7c8,#fff9d1"],
    ["Glow", "radial,0,#fff7c2,#ffc266"],
    ["Sunrise", "linear,160,#ffe27a,#ff9a62"],
    ["Meadow", "linear,160,#c9e265,#5ab552"],
    ["Aqua", "linear,160,#7ee8d0,#3aa6e0"],
    ["Sunset", "linear,160,#ffb36b,#ff6f61"],
    ["Steel", "linear,160,#b7c4d6,#5d6f8a"],
    ["Lagoon", "linear,160,#1d5fd6,#0f8a83"],
    ["Brick", "linear,160,#b3482f,#5a1f16"],
    ["Forest", "linear,160,#1f5b36,#0b1f14"],
    ["Night", "linear,160,#0f1b30,#15384a"],
    ["Ember", "radial,0,#5a2320,#160d0c"],
    ["Black", "linear,160,#2a2d34,#000000"],
].map(([name, value]) => ({ name, value }));

/** The standard colors, six to a row: grays from white to black, then each hue from its palest to its darkest. */
export const PALETTE: readonly string[] = (() => {
    const grays = [255, 230, 191, 128, 64, 0].map((v) => `#${v.toString(16).padStart(2, "0").repeat(3)}`);
    // Red, orange, yellow, green, teal and blue.
    const hues = [0, 28, 50, 125, 175, 218];

    const rows = [0.93, 0.83, 0.72, 0.6, 0.48, 0.37, 0.26, 0.14].map((lightness) =>
        hues.map((hue) => hslToHex(hue, 0.8, lightness)),
    );

    return [...grays, ...rows.flat()];
})();

const LEVELS = [0.97, 0.91, 0.83, 0.72, 0.6, 0.48, 0.37, 0.27, 0.17, 0.08];

/** The color at hand, from nearly white to nearly black. */
export function shadesOf(color: string): string[] {
    const [hue, saturation] = hexToHsl(color);
    return LEVELS.map((lightness) => hslToHex(hue, saturation, lightness));
}

/** The gradient at hand, each time with all its colors lighter or darker by the same step. */
export function variationsOf(colors: string[]): string[][] {
    const parts = colors.map(hexToHsl);
    const middle = parts.reduce((sum, part) => sum + part[2], 0) / parts.length;
    return LEVELS.map((level) =>
        parts.map(([hue, saturation, lightness]) =>
            hslToHex(hue, saturation, Math.min(1, Math.max(0, lightness + level - middle))),
        ),
    );
}

export function backColorName(value: string): string {
    return [...BACKGROUNDS, ...BACK_GRADIENTS].find((entry) => entry.value === value)?.name ?? "Custom";
}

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

export const hueColor = (hue: number) => hslToHex(hue, HUE_SATURATION, HUE_LIGHTNESS);

/** Where a color sits on the hue slider; one beyond its ends sits at the nearer end. */
export function hueOf(hex: string): number {
    const hue = Math.round(hexToHsl(hex)[0]);
    return hue <= HUE_MAX ? hue : hue < (360 + HUE_MAX) / 2 ? HUE_MAX : 0;
}

/** A typed code made usable, or null while it isn't a color yet. */
export function parseCode(text: string): string | null {
    const match = /^#?([0-9a-f]{6})$/i.exec(text.trim());
    return match ? `#${match[1].toLowerCase()}` : null;
}

const channelsOf = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));

/** A color written as three numbers, for the RGB and HSL boxes. */
export function toNumbers(hex: string, model: "rgb" | "hsl"): number[] {
    if (model === "rgb") {
        return channelsOf(hex);
    }
    const [hue, saturation, lightness] = hexToHsl(hex);
    return [Math.round(hue), Math.round(saturation * 100), Math.round(lightness * 100)];
}

export function fromNumbers([one, two, three]: number[], model: "rgb" | "hsl"): string {
    const within = (value: number, max: number) => Math.min(max, Math.max(0, value || 0));
    if (model === "hsl") {
        return hslToHex(within(one, 360), within(two, 100) / 100, within(three, 100) / 100);
    }
    const parts = [one, two, three].map((value) => Math.round(within(value, 255)).toString(16).padStart(2, "0"));
    return `#${parts.join("")}`;
}

/** A color as the drag area sees it: hue in degrees, saturation and brightness from 0 to 1. */
export interface Shade {
    hue: number;
    saturation: number;
    brightness: number;
}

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
