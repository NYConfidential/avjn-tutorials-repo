import { headGradient, readable, STANDARD_COLOR, stopsOf, vividOf } from "../../features/settings/themePalette";

/** The hue slider runs from red to blue, which leaves purple out. */
export const HUE_MAX = 225;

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
    /** The Strength slider: saturation, 50 for the colors as picked. */
    vivid?: number;
}

export const STANDARD: HeadParts = { kind: "solid", angle: 90, colors: ["#1d5fd6"], strength: 55, fade: 70 };

export function joinParts({ kind, angle, colors, strength, fade, vivid = 50 }: HeadParts): string {
    const [from, ...rest] = colors;
    const radial = kind === "radial" ? ["r"] : [];
    const third = kind !== "solid" && rest.length > 1 ? [rest[0]] : [];
    const to = kind === "solid" ? from : rest[rest.length - 1];
    const saturation = vivid === 50 ? [] : [`s${vivid}`];

    return [from, to, strength, fade, angle, ...radial, ...third, ...saturation].join(",");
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
        vivid: vividOf(value),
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
    theme("Crimson", "#c62f3b"),
    theme("Rose", "#d0453f", "#f08aa0"),
    theme("Sunset", "#e0701a", "#d0453f"),
    theme("Amber", "#c98a0c"),
    theme("Gold", "#e8b400", "#e0701a"),
    theme("Earth", "#8a5a2b", "#5a8f1e"),
    theme("Meadow", "#5a8f1e", "#c9a20c"),
    theme("Forest", "#2f7d32"),
    theme("Mint", "#0f8a83", "#8bc34a"),
    theme("Teal", "#0f8a83"),
    theme("Lagoon", "#1d5fd6", "#0f8a83"),
    theme("Ocean", "#0f3f8f", "#0e8fc4"),
    theme("Sky", "#0e8fc4"),
    theme("Slate", "#4f5d73"),
    theme("Ink", "#111827", "#4f5d73"),
];

export function headColorName(value: string): string {
    return THEMES.find((entry) => entry.value === value)?.name ?? "Custom";
}

/** Ready-made page backgrounds. The first is the usual one: white, or near black in the dark theme. */
export const BACKGROUNDS: readonly { name: string; value: string }[] = [
    { name: "White (default)", value: "" },
    { name: "Gray", value: "#edeff2" },
    { name: "Charcoal", value: "#1c1d21" },
    { name: "Blush", value: "#fdeaea" },
    { name: "Cream", value: "#fff6dc" },
    { name: "Sand", value: "#f6ead8" },
    { name: "Espresso", value: "#231a14" },
    { name: "Mint", value: "#e2f6ea" },
    { name: "Pine", value: "#0f2119" },
    { name: "Sky", value: "#e3f1fd" },
    { name: "Navy", value: "#0f1b30" },
];

/** Ready-made gradients, from the palest to the darkest. */
export const BACK_GRADIENTS: readonly { name: string; value: string }[] = [
    ["Pearl", "linear,160,#ffffff,#eceff4"],
    ["Steel", "linear,160,#b7c4d6,#5d6f8a"],
    ["Black", "linear,160,#2a2d34,#000000"],
    ["Rose", "linear,160,#fdd9dd,#fff1e6"],
    ["Brick", "linear,160,#b3482f,#5a1f16"],
    ["Ember", "radial,0,#5a2320,#160d0c"],
    ["Dawn", "linear,160,#ffd9c2,#fff6dc"],
    ["Sunset", "linear,160,#ffb36b,#ff6f61"],
    ["Dune", "linear,160,#f6ead8,#ffffff"],
    ["Sunrise", "linear,160,#ffe27a,#ff9a62"],
    ["Glow", "radial,0,#fff7c2,#ffc266"],
    ["Spring", "linear,160,#e3f7c8,#fff9d1"],
    ["Meadow", "linear,160,#c9e265,#5ab552"],
    ["Forest", "linear,160,#1f5b36,#0b1f14"],
    ["Sea", "linear,160,#cdeffd,#d7f7e4"],
    ["Aqua", "linear,160,#7ee8d0,#3aa6e0"],
    ["Lagoon", "linear,160,#1d5fd6,#0f8a83"],
    ["Night", "linear,160,#0f1b30,#15384a"],
].map(([name, value]) => ({ name, value }));

/** The rainbow of the solid swatches, red to blue: two hues to a named group, with no purple. */
const RAINBOW = [
    ["Reds", 0, 14],
    ["Oranges", 28, 40],
    ["Yellows", 52, 70],
    ["Greens", 100, 135],
    ["Teals", 165, 188],
    ["Blues", 205, 225],
] as const;

const hexGrays = (values: number[]) => values.map((v) => `#${v.toString(16).padStart(2, "0").repeat(3)}`);

/**
 * The solid colors of a theme by group, the grays first. In a group of four to a row, the left pair is one hue and the
 * right pair the next, each running from its palest to its deepest. The light theme's are pale and bright, the dark
 * theme's deep.
 */
const palette = (grays: number[], levels: number[]) => [
    { name: "Grays", colors: hexGrays(grays) },
    ...RAINBOW.map(([name, ...hues]) => ({
        name: name as string,
        colors: [0, 2, 4].flatMap((row) =>
            hues.flatMap((hue) => levels.slice(row, row + 2).map((lightness) => hslToHex(hue, 0.8, lightness))),
        ),
    })),
];

/**
 * The ready-made gradients of a theme, two to a row: from each hue toward others a step apart, light to dark. Where
 * that would run into purple, the steps go the other way.
 */
function gradients(count: 2 | 3, hues: number[], step: number, rows: number[]): readonly string[][] {
    return hues.flatMap((hue) => {
        const purple = [1, 2].slice(0, count - 1).some((k) => hue + step * k > 232 && hue + step * k < 325);
        const way = purple ? -step : step;
        return rows.map((lightness) =>
            Array.from({ length: count }, (_, k) => hslToHex((hue + way * k + 360) % 360, 0.8, lightness - 0.05 * k)),
        );
    });
}

export const PALETTE = {
    light: palette([255, 245, 232, 217, 199, 179, 158, 133], [0.93, 0.85, 0.76, 0.67, 0.58, 0.49]),
    dark: palette([82, 68, 56, 46, 36, 26, 14, 0], [0.38, 0.31, 0.25, 0.19, 0.13, 0.08]),
};

// The two themes start from different hues and take different steps, so that neither repeats the other.
const LIGHT_HUES = [0, 16, 30, 45, 65, 95, 140, 175, 195, 220];
const DARK_HUES = [8, 24, 38, 55, 80, 120, 158, 185, 208, 228];
const LIGHT_ROWS = [0.92, 0.82, 0.71, 0.6];
const DARK_ROWS = [0.38, 0.3, 0.22, 0.15];

/** Forty gradients of two colors and forty of three, for each theme. */
export const GRADIENT_PALETTE = {
    light: { 2: gradients(2, LIGHT_HUES, 35, LIGHT_ROWS), 3: gradients(3, LIGHT_HUES, 30, LIGHT_ROWS) },
    dark: { 2: gradients(2, DARK_HUES, 60, DARK_ROWS), 3: gradients(3, DARK_HUES, 45, DARK_ROWS) },
};

/** The hue up to which a ready-made gradient belongs to each group, by the color it starts from. */
const GROUP_ENDS = [
    ["Reds", 20],
    ["Oranges", 48],
    ["Yellows", 75],
    ["Greens", 155],
    ["Teals", 192],
    ["Blues", 360],
] as const;

/** The ready-made gradients under the names of the solid color groups. */
export function gradientGroups(all: readonly string[][]) {
    return GROUP_ENDS.map(([name, end], i) => {
        const from = i === 0 ? 0 : GROUP_ENDS[i - 1][1];

        const colors = all.filter((each) => {
            const [hue] = hexToHsl(each[0]);
            return hue >= from && hue < end;
        });

        return { name, colors };
    });
}

/** Twenty lightnesses, evenly from nearly white to nearly black. */
const LEVELS = Array.from({ length: 20 }, (_, i) => 0.97 - (i * 0.89) / 19);

const nearest = (lightness: number) =>
    LEVELS.reduce((best, level, i) => (Math.abs(level - lightness) < Math.abs(LEVELS[best] - lightness) ? i : best), 0);

/** The color at hand among its shades, from nearly white to nearly black; it stands where the closest shade would. */
export function shadesOf(color: string): string[] {
    const [hue, saturation, own] = hexToHsl(color);
    const shades = LEVELS.map((lightness) => hslToHex(hue, saturation, lightness));
    shades[nearest(own)] = color;
    return shades;
}

/** The color midway between two. */
export function halfway(first: string, second: string): string {
    const mix = [1, 3, 5].map((at) =>
        Math.round((parseInt(first.slice(at, at + 2), 16) + parseInt(second.slice(at, at + 2), 16)) / 2),
    );

    return `#${mix.map((part) => part.toString(16).padStart(2, "0")).join("")}`;
}

/** The gradient at hand among lighter and darker ones, each with all its colors moved by the same step. */
export function variationsOf(colors: string[]): string[][] {
    const parts = colors.map(hexToHsl);
    const middle = parts.reduce((sum, part) => sum + part[2], 0) / parts.length;

    const variations = LEVELS.map((level) =>
        parts.map(([hue, saturation, lightness]) =>
            hslToHex(hue, saturation, Math.min(1, Math.max(0, lightness + level - middle))),
        ),
    );

    variations[nearest(middle)] = colors;
    return variations;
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
