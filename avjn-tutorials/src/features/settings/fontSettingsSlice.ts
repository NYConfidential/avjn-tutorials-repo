import type { ContentLevel } from "../../types/lesson";
import { CODE_FONTS, type FontOption, nearestWeight, TEXT_FONTS } from "./fonts";
import { normaliseBackColor, normaliseHeadColor } from "./headColor";
import { normaliseTheme, type Theme } from "./theme";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export const FONT_SCALE_MIN = 50;
export const FONT_SCALE_MAX = 150;
export const FONT_SCALE_STEP = 5;

/** The lesson column's width as a percentage of the room beside the menu; over 100% it scrolls sideways. */
export const CONTENT_WIDTH_MIN = 50;
export const CONTENT_WIDTH_MAX = 150;
export const CONTENT_WIDTH_STEP = 5;
export const FACTORY_CONTENT_WIDTH = 100;

/** The lesson headings' size, as a percentage of their size at the chosen text size. */
export const HEADING_SCALE_MIN = 50;
export const HEADING_SCALE_MAX = 150;
export const HEADING_SCALE_STEP = 5;
export const FACTORY_HEADING_SCALE = 100;

/** The space between the contents menu's rows, as a percentage of the usual. */
export const ROW_SPACING_MIN = 50;
export const ROW_SPACING_MAX = 150;
export const ROW_SPACING_STEP = 5;
/**
 * What a code line too long for its box does. "auto" wraps it on narrow screens (phones, small tablets and a phone held
 * sideways), where scrolling sideways with a thumb is fiddly, and lets it scroll sideways on wider ones.
 */
export type CodeLines = "auto" | "wrap" | "scroll";

export const CODE_LINES: readonly CodeLines[] = ["auto", "wrap", "scroll"];
export const FACTORY_CODE_LINES: CodeLines = "auto";
/**
 * The widths in pixels set by Options > Application's Borders, Emphasis, Shade, Vertical gap and Horizontal gap sliders. One
 * not moved is absent, and the style sheets are as they are; features/settings/lines.ts draws the rest.
 */
export interface Sizes {
    borders?: number;
    emphasis?: number;
    shade?: number;
    gapY?: number;
    gapX?: number;
}

/** How tight the controls and spacing are; "auto" goes by touch or mouse. */
export type Density = "auto" | "compact" | "comfortable" | "custom";

export const DENSITIES: readonly Density[] = ["auto", "compact", "comfortable", "custom"];

/** Custom density's size, as a percentage of Automatic's. */
export const DENSITY_SCALE_MIN = 20;
export const DENSITY_SCALE_MAX = 200;
export const DENSITY_SCALE_STEP = 5;

export function normaliseDensityScale(raw: unknown): number {
    const value = Number(raw);
    return value > 0 ? Math.min(DENSITY_SCALE_MAX, Math.max(DENSITY_SCALE_MIN, value)) : 100;
}

/**
 * The line width, in characters, the C# examples are formatted for. The content holds them at 80; for any other width
 * the app shows them as CSharpier prints them at that width (see scripts/format-csharp.mjs). It changes only how the
 * code is laid out, not the size of the code boxes, which always take the whole width of the lesson column.
 */
/** The slider shows these as percentages of the factory width, so 40 to 120 characters read 50% to 150% in steps of 5%. */
export const CODE_WIDTH_MIN = 40;
export const CODE_WIDTH_MAX = 120;
export const CODE_WIDTH_STEP = 4;
export const FACTORY_CODE_WIDTH = 80;

/**
 * Where an output comment, such as "// Output 1: …" at the end of a line that prints, shows. "below", the usual, puts
 * it on the line under it, at the code's indent; "fit" does so only when the line with its comment is too long for the
 * code box. The content keeps every output comment beside its code; only the display moves it. It is saved as
 * "outputComments": what was saved while "fit" was the usual, under the older name, is left behind.
 */
export type CodeComments = "fit" | "below" | "beside";

export const CODE_COMMENTS: readonly CodeComments[] = ["below", "fit", "beside"];
export const FACTORY_CODE_COMMENTS: CodeComments = "below";

/** How fast the Listen button reads, as a multiple of the voice's normal speed. */
export const SPEECH_RATE_MIN = 0.5;
export const SPEECH_RATE_MAX = 1.5;
export const SPEECH_RATE_STEP = 0.05;
export const FACTORY_SPEECH_RATE = 1;

/** Whether each code example has a Full screen button. */
export const FACTORY_CODE_FULL_SCREEN = true;

/** How long, in seconds, the app waits for the API before it asks what to do; see app/data/apiWait.ts. */
export const API_WAIT_MIN = 1;
export const API_WAIT_MAX = 120;
export const FACTORY_API_WAIT = 60;
/** The usual wait before narration became a setting; saved along with everything else, so not a choice of its own. */
const OLD_FACTORY_API_WAIT = 30;

/** A stored wait made valid: a whole number of seconds within the box's limits; a missing one is the usual. */
export function normaliseApiWait(raw: unknown): number {
    const value = Math.round(Number(raw));
    if (raw === undefined || raw === null || raw === "" || !Number.isFinite(value)) {
        return FACTORY_API_WAIT;
    }
    return Math.min(API_WAIT_MAX, Math.max(API_WAIT_MIN, value));
}

/** A stored heading size made valid; a missing or unusable one is the headings' normal size. */
export function normaliseHeadingScale(raw: unknown): number {
    const value = Number(raw);
    if (raw === undefined || raw === null || !Number.isFinite(value)) {
        return FACTORY_HEADING_SCALE;
    }
    const stepped = Math.round(value / HEADING_SCALE_STEP) * HEADING_SCALE_STEP;
    return Math.min(HEADING_SCALE_MAX, Math.max(HEADING_SCALE_MIN, stepped));
}

export function normaliseRowSpacing(raw: unknown): number {
    const value = Number(raw);
    return value > 0 ? Math.min(ROW_SPACING_MAX, Math.max(ROW_SPACING_MIN, value)) : 100;
}

export const CONTENT_LEVELS: readonly ContentLevel[] = ["module", "lesson", "topic", "section", "subsection"];

/** The headings with their own size and weight: the five levels, and the small ones over a block inside a page. */
export type HeaderLevel = ContentLevel | "block";

export const HEADER_LEVELS: readonly HeaderLevel[] = [...CONTENT_LEVELS, "block"];

export type HeaderSizes = Record<HeaderLevel, number>;

/** Each level's stored size made valid; a level without one is at 100%. */
export function normaliseHeaderSizes(raw: unknown): HeaderSizes {
    const stored = (raw ?? {}) as Partial<Record<HeaderLevel, unknown>>;
    const entries = HEADER_LEVELS.map((level) => [level, normaliseHeadingScale(stored[level])]);
    return Object.fromEntries(entries) as HeaderSizes;
}

/** How much heavier or lighter a level is than the Application; one that is missing has its weight. */
export type LevelWeights = Partial<Record<HeaderLevel, number>>;

export function normaliseLevelWeights(raw: unknown): LevelWeights {
    const stored = (raw ?? {}) as Partial<Record<HeaderLevel, unknown>>;
    const weights: LevelWeights = {};
    for (const level of HEADER_LEVELS) {
        const value = Number(stored[level]);
        if (Number.isFinite(value) && value > 0) {
            weights[level] = nearestWeight(value);
        }
    }
    return weights;
}

/** The three parts of the page that each have their own font settings. */
export type FontGroupId = "menu" | "code" | "content";

export const FONT_GROUP_IDS: readonly FontGroupId[] = ["menu", "code", "content"];

/** The Application settings come first: they are the base the three parts start from. */
export type FontScopeId = "app" | FontGroupId;

export const FONT_SCOPE_IDS: readonly FontScopeId[] = ["app", "menu", "code", "content"];

export interface FontGroupSettings {
    font: string;
    /** Text size as a percentage of the default. */
    scale: number;
    weight: number;
}

export type FontField = keyof FontGroupSettings;

export const FONT_FIELDS: readonly FontField[] = ["font", "scale", "weight"];

/**
 * A part's own choices. A field that is missing follows the Application setting. The size and the weight are kept as
 * differences from the Application's, so that a change there moves every part with it: +20 is 120% while the
 * Application is at 100% and 130% while it is at 110%.
 */
export type FontOverrides = Partial<FontGroupSettings>;

export type FontGroups = Record<FontGroupId, FontGroupSettings>;

/** Everything Options can choose. */
export type ColorKey = "headColor" | "backColor" | "headDark" | "backDark";

export interface FontChoices {
    /** Light or dark, on the Application tab alone. */
    theme: Theme;
    /** The theme color and the headings' gradient, on the Application tab alone; see headColor.ts. */
    headColor: string;
    /** The page and window background, on the Application tab alone; "" for the usual. */
    backColor: string;
    /** The same two for the dark theme; "auto" while they still follow the light ones, as before either was edited. */
    headDark: string;
    backDark: string;
    app: FontGroupSettings;
    /** Whether the Application font size is the one set in the browser or on the device. */
    followSystemSize: boolean;
    menu: FontOverrides;
    code: FontOverrides;
    content: FontOverrides;
    /**
     * The width of the lesson column, text and code boxes alike, as a percentage. It belongs to the Contents tab alone:
     * the Application settings have no width, so there is nothing for it to follow.
     */
    contentWidth: number;
    /** Whether the lesson fills the screen, with only a small margin at the edges. The width is then 100%. */
    fitScreen: boolean;
    /** The size of the lesson headings on top of the text size, on the Contents tab alone. */
    headerSizes: HeaderSizes;
    /** The size of each level's rows in the contents menu, badge and title, on top of the menu's size; Menu tab alone. */
    itemSizes: HeaderSizes;
    /** The space between the rows of the contents menu, on the Menu tab alone. */
    rowSpacing: number;
    /** The size of each level's badges in the contents menu, apart from the titles; Menu tab alone. */
    itemBadgeSizes: HeaderSizes;
    /** The size of each level's badges in the lesson headers, apart from the titles; Contents tab alone. */
    headerBadgeSizes: HeaderSizes;
    /** The weight of each level's lesson headers, on the Contents tab alone. */
    headerWeights: LevelWeights;
    /** The weight of each level's rows in the contents menu, on the Menu tab alone. */
    itemWeights: LevelWeights;
    /** Long code lines, on the Code tab alone, like the width on the Contents tab. */
    codeLines: CodeLines;
    /** Tighter or roomier controls and spacing, on the Application tab alone. */
    density: Density;
    sizes: Sizes;
    /** Used while density is "custom". */
    densityScale: number;
    /** The Full screen button on code examples, on the Code tab alone. */
    codeFullScreen: boolean;
    /** Whether code examples start shown, on the Application tab alone. */
    showExamples: boolean;
    /** Counts the changes of showExamples; an example's own Show choice holds only until the next one. */
    examplesRevision: number;
    /** Whether exercises start shown, on the Application tab alone. */
    showExercises: boolean;
    /** Counts the changes of showExercises; an exercise's own Show choice holds only until the next one. */
    exercisesRevision: number;
    /** The width the code is formatted for, on the Code tab alone. */
    codeWidth: number;
    /** Where output comments ("// Output 1: …") show, on the Code tab alone; other comments are always above their line. */
    outputComments: CodeComments;
    /** The reading speed of the Listen button, on the Application tab alone. */
    speechRate: number;
    /** The voice that reads, by its voiceURI; "" for the device's default. On the Application tab alone. */
    speechVoice: string;
    /** The seconds the app waits for the API, on the Application tab alone. */
    apiWait: number;
    /** Whether lessons have Play buttons that read them aloud, on the Application tab alone. */
    narration: boolean;
}

/**
 * The choices in use, together with the user's own defaults. Every slider (font sizes, header sizes, lesson width,
 * narration speed) is relative to the value in `base`, so it reads 100% at the default. The one exception is a
 * part's own font size while `base` has none for that part: it is then the size itself.
 */
export interface FontLayers extends FontChoices {
    /**
     * What "Set as default" saved and "Reset to defaults" goes back to; the factory settings until then. Its slider
     * values are the real sizes that 100% stands for.
     */
    base: FontChoices;
}

/**
 * Every change shows at once, as a preview. Apply keeps the preview, for this visit and every later one.
 */
export interface FontSettingsState {
    /** The settings on screen now, applied or not. */
    current: FontLayers;
    /** The settings last applied. */
    applied: FontLayers;
    /** The settings the app opens with. */
    defaults: FontLayers;
}

/** The menu, the content and the Application can use any text font; the code boxes only monospace ones. */
export function fontsFor(scope: FontScopeId): readonly FontOption[] {
    return scope === "code" ? CODE_FONTS : TEXT_FONTS;
}

/** The code boxes take the Application font only when it is monospace, and fall back to this one otherwise. */
export const CODE_FALLBACK_FONT = "system-mono";

export function codeFontFromApp(appFont: string): string {
    return CODE_FONTS.some((font) => font.id === appFont) ? appFont : CODE_FALLBACK_FONT;
}

export const factoryAppSettings: FontGroupSettings = { font: "system", scale: 100, weight: 400 };

/** Settings as they were saved: any of them may be missing or unusable. */
export type StoredChoices = Partial<Record<keyof FontChoices, unknown>> & {
    /** One weight for all the headers, before each level had its own. */
    headerWeight?: unknown;
    /** One size for all the menu's badges, before each level had its own. */
    badgeSize?: unknown;
};

/** The one old badge size, given to every level. */
export const everyLevel = (value: unknown) => Object.fromEntries(HEADER_LEVELS.map((level) => [level, value]));

/** A dark theme's color; one never stored still follows the light theme's. */
const darkColor = (raw: unknown, normalise: (value: unknown) => string) =>
    typeof raw === "string" && raw !== "auto" ? normalise(raw) : "auto";

/** Settings saved before the block headings had their own took the subsection's, so they start from it. */
export function withBlock(raw: unknown) {
    const stored = raw as Partial<Record<string, unknown>> | undefined;
    return stored && { block: stored.subsection, ...stored };
}

/** The one old header weight, given to every level. The old factory one, bold, was nobody's choice, so it follows. */
const OLD_FACTORY_HEADER_WEIGHT = 700;

function oldHeaderWeights(weight: unknown) {
    return weight === undefined || Number(weight) === OLD_FACTORY_HEADER_WEIGHT
        ? {}
        : Object.fromEntries(HEADER_LEVELS.map((level) => [level, weight]));
}

type Settings = {
    [K in keyof FontChoices]: { tab: FontScopeId; read: (raw: StoredChoices) => FontChoices[K] };
};

/**
 * Every setting once: the Options tab that holds it, and how it is read from what was saved. Reading nothing gives its
 * factory value. A new setting goes here and in FontChoices, and the type check asks for both.
 */
export const SETTINGS: Settings = {
    theme: { tab: "app", read: (raw) => normaliseTheme(raw.theme) },
    headColor: { tab: "app", read: (raw) => normaliseHeadColor(raw.headColor) },
    backColor: { tab: "app", read: (raw) => normaliseBackColor(raw.backColor, raw.headColor) },
    headDark: { tab: "app", read: (raw) => darkColor(raw.headDark, normaliseHeadColor) },
    backDark: { tab: "app", read: (raw) => darkColor(raw.backDark, (value) => normaliseBackColor(value, "")) },
    app: { tab: "app", read: (raw) => normaliseAppSettings(raw.app as Partial<FontGroupSettings> | undefined) },
    followSystemSize: { tab: "app", read: (raw) => raw.followSystemSize === true },
    showExamples: { tab: "app", read: (raw) => normaliseShow(raw.showExamples) },
    examplesRevision: { tab: "app", read: (raw) => normaliseRevision(raw.examplesRevision) },
    showExercises: { tab: "app", read: (raw) => normaliseShow(raw.showExercises) },
    exercisesRevision: { tab: "app", read: (raw) => normaliseRevision(raw.exercisesRevision) },
    speechRate: { tab: "app", read: (raw) => normaliseSpeechRate(raw.speechRate) },
    speechVoice: { tab: "app", read: (raw) => normaliseSpeechVoice(raw.speechVoice) },
    apiWait: {
        tab: "app",
        // Settings saved without "narration" are older than the 60 seconds, so their 30 moves up to it.
        read: (raw) =>
            normaliseApiWait(
                raw.narration === undefined && Number(raw.apiWait) === OLD_FACTORY_API_WAIT ? undefined : raw.apiWait,
            ),
    },
    narration: { tab: "app", read: (raw) => raw.narration === true },
    menu: { tab: "menu", read: (raw) => normaliseOverrides("menu", raw.menu as FontOverrides | undefined) },
    rowSpacing: { tab: "menu", read: (raw) => normaliseRowSpacing(raw.rowSpacing) },
    itemBadgeSizes: {
        tab: "menu",
        read: (raw) => normaliseHeaderSizes(raw.itemBadgeSizes ?? everyLevel(raw.badgeSize)),
    },
    headerBadgeSizes: { tab: "content", read: (raw) => normaliseHeaderSizes(raw.headerBadgeSizes) },
    // Sizes saved under the older names were measured differently, so they are left behind.
    itemSizes: { tab: "menu", read: (raw) => normaliseHeaderSizes(raw.itemSizes) },
    itemWeights: { tab: "menu", read: (raw) => normaliseLevelWeights(raw.itemWeights) },
    code: { tab: "code", read: (raw) => normaliseOverrides("code", raw.code as FontOverrides | undefined) },
    sizes: { tab: "app", read: (raw) => ({ ...(raw.sizes as Sizes) }) },
    density: { tab: "app", read: (raw) => DENSITIES.find((value) => value === raw.density) ?? "auto" },
    densityScale: { tab: "app", read: (raw) => normaliseDensityScale(raw.densityScale) },
    codeLines: { tab: "code", read: (raw) => normaliseCodeLines(raw.codeLines) },
    codeWidth: { tab: "code", read: (raw) => normaliseCodeWidth(raw.codeWidth) },
    outputComments: { tab: "code", read: (raw) => normaliseCodeComments(raw.outputComments) },
    codeFullScreen: { tab: "code", read: (raw) => normaliseCodeFullScreen(raw.codeFullScreen) },
    content: { tab: "content", read: (raw) => normaliseOverrides("content", raw.content as FontOverrides | undefined) },
    // Settings saved before "Fit to screen" measured the width against a fixed column, so theirs starts at 100%.
    contentWidth: {
        tab: "content",
        read: (raw) => normaliseContentWidth(raw.fitScreen === undefined ? undefined : raw.contentWidth),
    },
    fitScreen: { tab: "content", read: (raw) => raw.fitScreen === true },
    headerSizes: { tab: "content", read: (raw) => normaliseHeaderSizes(withBlock(raw.headerSizes)) },
    headerWeights: {
        tab: "content",
        read: (raw) => normaliseLevelWeights(withBlock(raw.headerWeights) ?? oldHeaderWeights(raw.headerWeight)),
    },
};

const SETTING_KEYS = Object.keys(SETTINGS) as (keyof FontChoices)[];

/** Every setting made valid, from what was saved. */
export function readChoices(raw: StoredChoices = {}): FontChoices {
    return Object.fromEntries(SETTING_KEYS.map((key) => [key, SETTINGS[key].read(raw)])) as unknown as FontChoices;
}

/** Out of the box every part follows the Application settings. */
const factoryChoices = readChoices();

export const factoryFontLayers: FontLayers = { ...factoryChoices, base: factoryChoices };

export const initialFontSettings: FontSettingsState = {
    current: factoryFontLayers,
    applied: factoryFontLayers,
    defaults: factoryFontLayers,
};

function clampScale(scale: number): number {
    const stepped = Math.round(scale / FONT_SCALE_STEP) * FONT_SCALE_STEP;
    return Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, stepped));
}

/** A stored width made valid; a missing or unusable one is the factory width, as the page had before. */
export function normaliseContentWidth(raw: unknown): number {
    const value = Number(raw);
    if (raw === undefined || raw === null || !Number.isFinite(value)) {
        return FACTORY_CONTENT_WIDTH;
    }
    const stepped = Math.round(value / CONTENT_WIDTH_STEP) * CONTENT_WIDTH_STEP;
    return Math.min(CONTENT_WIDTH_MAX, Math.max(CONTENT_WIDTH_MIN, stepped));
}

/** A stored long-lines choice made valid; a missing one wraps on narrow screens, as is new to the page. */
export function normaliseCodeLines(raw: unknown): CodeLines {
    return CODE_LINES.find((value) => value === raw) ?? FACTORY_CODE_LINES;
}

/** A stored comments choice made valid; a missing one puts an output comment on the line below. */
export function normaliseCodeComments(raw: unknown): CodeComments {
    return CODE_COMMENTS.find((value) => value === raw) ?? FACTORY_CODE_COMMENTS;
}

/** A stored code width made valid; a missing or unusable one is the width the content is written at. */
export function normaliseCodeWidth(raw: unknown): number {
    const value = Number(raw);
    if (raw === undefined || raw === null || !Number.isFinite(value)) {
        return FACTORY_CODE_WIDTH;
    }
    const stepped = Math.round(value / CODE_WIDTH_STEP) * CODE_WIDTH_STEP;
    return Math.min(CODE_WIDTH_MAX, Math.max(CODE_WIDTH_MIN, stepped));
}

/** A stored reading speed made valid; a missing or unusable one is the voice's normal speed. */
export function normaliseSpeechRate(raw: unknown): number {
    const value = Number(raw);
    if (raw === undefined || raw === null || !Number.isFinite(value)) {
        return FACTORY_SPEECH_RATE;
    }
    // Counted in whole steps, so that sums such as 1.05 + 0.05 don't gather rounding errors.
    const perUnit = Math.round(1 / SPEECH_RATE_STEP);
    const stepped = Math.round(value * perUnit) / perUnit;
    return Math.min(SPEECH_RATE_MAX, Math.max(SPEECH_RATE_MIN, stepped));
}

/** A stored voice made valid. One this device lacks is kept: the default speaks in its place. */
export function normaliseSpeechVoice(raw: unknown): string {
    return typeof raw === "string" ? raw : "";
}

export function normaliseCodeFullScreen(raw: unknown): boolean {
    return typeof raw === "boolean" ? raw : FACTORY_CODE_FULL_SCREEN;
}

/** A stored Show setting made valid; boxes start hidden unless it was turned on. */
export function normaliseShow(raw: unknown): boolean {
    return raw === true;
}

export function normaliseRevision(raw: unknown): number {
    const value = Number(raw);
    return Number.isInteger(value) && value > 0 ? value : 0;
}

/** One field made valid, or undefined when the stored value is missing or unusable. */
function normaliseField<F extends FontField>(scope: FontScopeId, field: F, raw: unknown): FontGroupSettings[F] | undefined {
    if (field === "font") {
        return typeof raw === "string" && fontsFor(scope).some((font) => font.id === raw)
            ? (raw as FontGroupSettings[F])
            : undefined;
    }
    const value = Number(raw);
    if (raw === undefined || raw === null || !Number.isFinite(value)) {
        return undefined;
    }
    // A size snaps to the slider steps; a weight to one of the five offered weights, simulated if the font lacks it.
    return (field === "scale" ? clampScale(value) : nearestWeight(value)) as FontGroupSettings[F];
}

/** Turns stored or partial values into valid Application settings, so a bad localStorage entry can't break the page. */
export function normaliseAppSettings(raw: Partial<FontGroupSettings> | null | undefined): FontGroupSettings {
    return {
        font: normaliseField("app", "font", raw?.font) ?? factoryAppSettings.font,
        scale: normaliseField("app", "scale", raw?.scale) ?? factoryAppSettings.scale,
        weight: normaliseField("app", "weight", raw?.weight) ?? factoryAppSettings.weight,
    };
}

/** Keeps the valid fields of a part's own choices; anything else goes back to following the Application. */
export function normaliseOverrides(group: FontGroupId, raw: Partial<FontGroupSettings> | null | undefined): FontOverrides {
    const overrides: FontOverrides = {};
    for (const field of FONT_FIELDS) {
        const value = normaliseField(group, field, raw?.[field]);
        if (value !== undefined) {
            (overrides as Record<FontField, unknown>)[field] = value;
        }
    }
    return overrides;
}

/** What a part really uses: its own choice where it made one, the Application setting everywhere else. */
export function resolveGroup(layers: FontLayers, group: FontGroupId): FontGroupSettings {
    const own = layers[group];
    const app = layers.app;
    return {
        font: own.font ?? (group === "code" ? codeFontFromApp(app.font) : app.font),
        scale: effectiveScale(layers, group),
        weight: nearestWeight(app.weight + (own.weight ?? 0)),
    };
}

export function resolveGroups(layers: FontLayers): FontGroups {
    return {
        menu: resolveGroup(layers, "menu"),
        code: resolveGroup(layers, "code"),
        content: resolveGroup(layers, "content"),
    };
}

/** A real size, `value` percent of `unit`. */
const scaled = (unit: number, value: number) => Math.round((unit * value) / 100);

/** The font size a part really has, as a percentage of the standard size. */
export function effectiveScale(layers: FontLayers, scope: FontScopeId): number {
    const app = scaled(layers.base.app.scale ?? 100, layers.app.scale);
    const own = scope === "app" ? undefined : layers[scope].scale;
    if (own === undefined) {
        return app;
    }
    // A difference never takes a part past the slider, unless the Application is itself past it.
    return Math.min(Math.max(FONT_SCALE_MAX, app), Math.max(Math.min(FONT_SCALE_MIN, app), app + own));
}

/** The width the lesson column really has. Fit to screen always fills the screen. */
export function effectiveWidth(layers: FontLayers): number {
    const width = layers.fitScreen ? FACTORY_CONTENT_WIDTH : scaled(layers.base.contentWidth, layers.contentWidth);
    return Math.min(CONTENT_WIDTH_MAX, Math.max(CONTENT_WIDTH_MIN, width));
}

export function effectiveHeaderSize(layers: FontLayers, level: HeaderLevel): number {
    return scaled(layers.base.headerSizes[level], layers.headerSizes[level]);
}

export function effectiveItemSize(layers: FontLayers, level: HeaderLevel): number {
    return scaled(layers.base.itemSizes[level], layers.itemSizes[level]);
}

/** Where the badge sizes that go with each group of title sizes are kept. */
const BADGE_KEYS = { headerSizes: "headerBadgeSizes", itemSizes: "itemBadgeSizes" } as const;

export function effectiveBadgeSize(layers: FontLayers, sizes: keyof typeof BADGE_KEYS, level: HeaderLevel): number {
    const key = BADGE_KEYS[sizes];
    return scaled(layers.base[key][level], layers[key][level]);
}

/** What a level's headers are drawn with: its own weight, or the Application's. */
export function effectiveHeaderWeight(layers: FontLayers, level: HeaderLevel): number {
    return nearestWeight(layers.app.weight + (layers.headerWeights[level] ?? 0));
}

/** As above for the rows of the contents menu. */
export function effectiveItemWeight(layers: FontLayers, level: HeaderLevel): number {
    return nearestWeight(layers.app.weight + (layers.itemWeights[level] ?? 0));
}

/** What one "Same as default" box covers: fields of a tab's text, or one level's size and weight. */
export type DefaultTarget =
    { scope: FontScopeId; fields: readonly FontField[] } | { sizes: "headerSizes" | "itemSizes"; level: HeaderLevel };

/**
 * Puts the target back to its default: what the tab's own "Set as default" saved, or the Application's value where the
 * tab saved none.
 */
function toDefault(layers: FontLayers, target: DefaultTarget) {
    if ("level" in target) {
        const { sizes, level } = target;
        const weights = sizes === "headerSizes" ? "headerWeights" : "itemWeights";
        layers[sizes][level] = 100;
        layers[BADGE_KEYS[sizes]][level] = 100;
        const saved = layers.base[weights][level];
        delete layers[weights][level];
        if (saved !== undefined) {
            layers[weights][level] = saved;
        }
        return;
    }

    const { scope, fields } = target;
    for (const field of fields) {
        const own = layers[scope] as Record<FontField, unknown>;
        // The Application's saved size reads 100% of itself; a part's saved difference is put back as it is.
        const value = scope === "app" && field === "scale" ? 100 : layers.base[scope][field];
        delete own[field];
        if (value !== undefined) {
            own[field] = value;
        }
    }
}

export function effectiveRowSpacing(layers: FontLayers): number {
    return scaled(layers.base.rowSpacing, layers.rowSpacing);
}

export function effectiveSpeechRate(layers: FontLayers): number {
    const rate = Math.round(layers.base.speechRate * layers.speechRate * 100) / 100;
    return Math.min(SPEECH_RATE_MAX, Math.max(SPEECH_RATE_MIN, rate));
}

/** What each part really uses, with the real font sizes. */
export function effectiveGroups(layers: FontLayers): FontGroups & { app: FontGroupSettings } {
    const group = (id: FontGroupId) => ({ ...resolveGroup(layers, id), scale: effectiveScale(layers, id) });
    return {
        app: { ...layers.app, scale: effectiveScale(layers, "app") },
        menu: group("menu"),
        code: group("code"),
        content: group("content"),
    };
}

export function sameSettings(a: FontOverrides, b: FontOverrides): boolean {
    return FONT_FIELDS.every((field) => a[field] === b[field]);
}

/** The counters of changes to the Show settings, which change nothing on their own. */
const UNCOMPARED: readonly (keyof FontChoices)[] = ["examplesRevision", "exercisesRevision"];

/** Equal values, or records holding equal values. */
function sameValue(a: unknown, b: unknown): boolean {
    if (typeof a !== "object" || typeof b !== "object" || !a || !b) {
        return a === b;
    }
    const x = a as Record<string, unknown>;
    const y = b as Record<string, unknown>;
    return Object.keys({ ...x, ...y }).every((key) => x[key] === y[key]);
}

function sameChoices(a: FontChoices, b: FontChoices): boolean {
    return SETTING_KEYS.every((key) => UNCOMPARED.includes(key) || sameValue(a[key], b[key]));
}

export function sameLayers(a: FontLayers, b: FontLayers): boolean {
    return sameChoices(a, b) && sameChoices(a.base, b.base);
}

/** A copy that shares nothing with the state it came from. */
function copyChoices(layers: FontChoices): FontChoices {
    const copy = SETTING_KEYS.map((key) => {
        const value = layers[key];
        return [key, value && typeof value === "object" ? { ...value } : value];
    });

    return Object.fromEntries(copy) as unknown as FontChoices;
}

function copyLayers(layers: FontLayers): FontLayers {
    return { ...copyChoices(layers), base: copyChoices(layers.base) };
}

/** The defaults in `base` as choices on screen: every slider back at 100%. */
function fromBase(base: FontChoices): FontChoices {
    const choices = copyChoices(base);
    choices.app.scale = 100;
    choices.contentWidth = FACTORY_CONTENT_WIDTH;
    choices.headerSizes = normaliseHeaderSizes(undefined);
    choices.itemSizes = normaliseHeaderSizes(undefined);
    choices.speechRate = FACTORY_SPEECH_RATE;
    choices.rowSpacing = 100;
    choices.itemBadgeSizes = normaliseHeaderSizes(undefined);
    choices.headerBadgeSizes = normaliseHeaderSizes(undefined);
    return choices;
}

/** The settings each tab holds. */
const TAB_KEYS = Object.fromEntries(
    FONT_SCOPE_IDS.map((tab) => [tab, SETTING_KEYS.filter((key) => SETTINGS[key].tab === tab)]),
) as Record<FontScopeId, (keyof FontChoices)[]>;

function copyKeys(from: FontChoices, to: FontChoices, keys: readonly (keyof FontChoices)[]) {
    const source = copyChoices(from);
    Object.assign(to, Object.fromEntries(keys.map((key) => [key, source[key]])));
}

export const COLOR_KEYS: readonly ColorKey[] = ["headColor", "backColor", "headDark", "backDark"];

/** Whether a tab shows anything other than its saved defaults, so "Set as default" would change something. */
export function differsFromBase(layers: FontLayers, tab: FontScopeId): boolean {
    const merged = { ...copyChoices(layers) };
    copyKeys(fromBase(layers.base), merged, TAB_KEYS[tab]);
    return !sameChoices(layers, merged);
}

/** Whether Reset to defaults would change anything. */
export function sameAsBase(layers: FontLayers): boolean {
    return sameChoices(layers, fromBase(layers.base));
}

interface ScopePayload<T> {
    scope: FontScopeId;
    value: T;
}

function setField<F extends FontField>(state: FontSettingsState, scope: FontScopeId, field: F, raw: unknown) {
    const value = normaliseField(scope, field, raw);
    if (value === undefined) {
        return;
    }
    const own = state.current[scope] as Record<FontField, unknown>;
    if (scope === "app" || field === "font") {
        // Choosing a font in a part makes it the part's own, even if it matches the Application.
        own[field] = value;
        return;
    }
    const app = field === "scale" ? effectiveScale(state.current, "app") : state.current.app.weight;
    delete own[field];
    if (value !== app) {
        own[field] = (value as number) - app;
    }
}

const SHOW_KINDS = {
    example: { show: "showExamples", revision: "examplesRevision" },
    exercise: { show: "showExercises", revision: "exercisesRevision" },
} as const;

/** A change starts a new revision, so every box of that kind follows the new setting, whatever was ticked on it before. */
function setShow(state: FontSettingsState, kind: keyof typeof SHOW_KINDS, show: boolean) {
    const keys = SHOW_KINDS[kind];
    if (state.current[keys.show] !== show) {
        state.current[keys.show] = show;
        state.current[keys.revision] = Math.max(state.current[keys.revision], state.applied[keys.revision]) + 1;
    }
}

/** Shows `base` on every tab, and makes it the defaults on screen. */
function restore(state: FontSettingsState, base: FontChoices) {
    const { showExamples, examplesRevision, showExercises, exercisesRevision } = state.current;
    state.current = { ...fromBase(base), base: copyChoices(base) };
    Object.assign(state.current, { showExamples, examplesRevision, showExercises, exercisesRevision });
    setShow(state, "example", base.showExamples);
    setShow(state, "exercise", base.showExercises);
}

const fontSettingsSlice = createSlice({
    name: "fontSettings",
    initialState: initialFontSettings,
    reducers: {
        /** Changes that waited for Apply when the page was refreshed, back as they were (options/draft.ts). */
        draftRestored(state, action: PayloadAction<FontLayers>) {
            state.current = action.payload;
        },
        themeChanged(state, action: PayloadAction<Theme>) {
            state.current.theme = action.payload;
        },
        colorChanged(state, { payload: [key, value] }: PayloadAction<[ColorKey, string]>) {
            state.current[key] = key.startsWith("head") ? normaliseHeadColor(value) : normaliseBackColor(value, "");
        },
        /** The Theme color window's Apply: keeps its colors, and leaves every other change waiting. */
        colorsApplied(state) {
            for (const saved of [state.applied, state.defaults]) {
                copyKeys(state.current, saved, COLOR_KEYS);
            }
        },
        /** The Theme color window's Cancel and ×: back to the colors last applied. */
        colorsDiscarded(state) {
            copyKeys(state.applied, state.current, COLOR_KEYS);
        },
        // The new font simulates the chosen weight if it lacks it, so the weight is kept.
        fontChanged(state, action: PayloadAction<ScopePayload<string>>) {
            setField(state, action.payload.scope, "font", action.payload.value);
        },
        scaleChanged(state, action: PayloadAction<ScopePayload<number>>) {
            setField(state, action.payload.scope, "scale", action.payload.value);
        },
        /**
         * Puts every setting on every tab back to following the device, and forgets the user's defaults. It is saved at
         * once, so the screen asks first.
         */
        systemRestored(state, action: PayloadAction<number>) {
            const system = copyChoices(factoryFontLayers);
            system.followSystemSize = true;
            // Read again on every visit.
            system.app.scale = action.payload;
            restore(state, system);
            state.applied = copyLayers(state.current);
            state.defaults = copyLayers(state.current);
        },
        weightChanged(state, action: PayloadAction<ScopePayload<number>>) {
            setField(state, action.payload.scope, "weight", action.payload.value);
        },
        contentWidthChanged(state, action: PayloadAction<number>) {
            state.current.contentWidth = normaliseContentWidth(action.payload);
            if (state.current.contentWidth !== FACTORY_CONTENT_WIDTH) {
                state.current.fitScreen = false;
            }
        },
        /** Turning it on also sets the width to 100%; turning it off keeps the width. */
        fitScreenChanged(state, action: PayloadAction<boolean>) {
            state.current.fitScreen = action.payload;
            if (action.payload) {
                state.current.contentWidth = FACTORY_CONTENT_WIDTH;
            }
        },
        headerScaleChanged(state, action: PayloadAction<{ level: HeaderLevel; value: number }>) {
            state.current.headerSizes[action.payload.level] = normaliseHeadingScale(action.payload.value);
        },
        itemScaleChanged(state, action: PayloadAction<{ level: ContentLevel; value: number }>) {
            state.current.itemSizes[action.payload.level] = normaliseHeadingScale(action.payload.value);
        },
        rowSpacingChanged(state, action: PayloadAction<number>) {
            state.current.rowSpacing = normaliseRowSpacing(action.payload);
        },
        badgeSizeChanged(state, action: PayloadAction<{ sizes: keyof typeof BADGE_KEYS; level: ContentLevel; value: number }>) {
            const { sizes, level, value } = action.payload;
            state.current[BADGE_KEYS[sizes]][level] = normaliseHeadingScale(value);
        },
        headerWeightChanged(state, action: PayloadAction<{ level: HeaderLevel; value: number }>) {
            const { level, value } = action.payload;
            delete state.current.headerWeights[level];
            const difference = nearestWeight(value) - state.current.app.weight;
            if (difference) {
                state.current.headerWeights[level] = difference;
            }
        },
        itemWeightChanged(state, action: PayloadAction<{ level: ContentLevel; value: number }>) {
            const { level, value } = action.payload;
            delete state.current.itemWeights[level];
            const difference = nearestWeight(value) - state.current.app.weight;
            if (difference) {
                state.current.itemWeights[level] = difference;
            }
        },
        // Each slider holds to its own range, and what is saved is read through the normalise functions.
        sizesChanged(state, action: PayloadAction<Partial<Pick<FontChoices, "sizes" | "densityScale">>>) {
            Object.assign(state.current, action.payload);
        },
        densityChanged(state, action: PayloadAction<Density>) {
            state.current.density = action.payload;
            // Back on Automatic, the custom size starts over.
            if (action.payload === "auto") {
                state.current.densityScale = 100;
            }
        },
        codeLinesChanged(state, action: PayloadAction<CodeLines>) {
            state.current.codeLines = normaliseCodeLines(action.payload);
        },
        codeFullScreenChanged(state, action: PayloadAction<boolean>) {
            state.current.codeFullScreen = action.payload;
        },
        showExamplesChanged(state, action: PayloadAction<boolean>) {
            setShow(state, "example", action.payload);
        },
        showExercisesChanged(state, action: PayloadAction<boolean>) {
            setShow(state, "exercise", action.payload);
        },
        codeWidthChanged(state, action: PayloadAction<number>) {
            state.current.codeWidth = normaliseCodeWidth(action.payload);
        },
        codeCommentsChanged(state, action: PayloadAction<CodeComments>) {
            state.current.outputComments = normaliseCodeComments(action.payload);
        },
        speechRateChanged(state, action: PayloadAction<number>) {
            state.current.speechRate = normaliseSpeechRate(action.payload);
        },
        apiWaitChanged(state, action: PayloadAction<number>) {
            state.current.apiWait = normaliseApiWait(action.payload);
        },
        narrationChanged(state, action: PayloadAction<boolean>) {
            state.current.narration = action.payload;
        },
        speechVoiceChanged(state, action: PayloadAction<string>) {
            state.current.speechVoice = normaliseSpeechVoice(action.payload);
        },
        /** A ticked "Same as default" box. Like any change, it waits for Apply. */
        defaultTicked(state, action: PayloadAction<DefaultTarget>) {
            toDefault(state.current, action.payload);
        },
        /** Keeps the settings on screen and opens the app with them every time. */
        changesApplied(state) {
            state.applied = copyLayers(state.current);
            state.defaults = copyLayers(state.current);
        },
        /** Cancel on the Apply question: puts back what the app had on one tab. Other tabs' changes stay. */
        changesDiscarded(state, action: PayloadAction<FontScopeId>) {
            const keys = TAB_KEYS[action.payload];
            copyKeys(state.applied, state.current, keys);
            copyKeys(state.applied.base, state.current.base, keys);
        },
        /**
         * "Set as default": what the tab shows becomes its default, and its sliders for sizes of its own read 100% from
         * now on. It is saved at once, for that tab alone: the parts keep their differences from the Application.
         */
        baseSaved(state, action: PayloadAction<FontScopeId>) {
            const tab = action.payload;
            const current = state.current;
            const next = copyChoices(current);
            if (tab === "app") {
                next.app.scale = effectiveScale(current, "app");
                next.speechRate = effectiveSpeechRate(current);
                // A size changed by hand is the user's own from now on, not the device's.
                if (current.app.scale !== 100) {
                    next.followSystemSize = false;
                    current.followSystemSize = false;
                }
            }
            if (tab === "menu") {
                next.rowSpacing = effectiveRowSpacing(current);
                for (const level of CONTENT_LEVELS) {
                    next.itemSizes[level] = effectiveItemSize(current, level);
                    next.itemBadgeSizes[level] = effectiveBadgeSize(current, "itemSizes", level);
                }
            }
            if (tab === "content") {
                next.contentWidth = effectiveWidth(current);
                for (const level of HEADER_LEVELS) {
                    next.headerSizes[level] = effectiveHeaderSize(current, level);
                    next.headerBadgeSizes[level] = effectiveBadgeSize(current, "headerSizes", level);
                }
            }
            copyKeys(next, current.base, TAB_KEYS[tab]);
            copyKeys(fromBase(current.base), current, TAB_KEYS[tab]);
            for (const saved of [state.applied, state.defaults]) {
                copyKeys(current, saved, TAB_KEYS[tab]);
                copyKeys(current.base, saved.base, TAB_KEYS[tab]);
            }
        },
        /** "Reset to defaults" on a part's tab: back to what the tab's own "Set as default" saved, else Application. */
        tabBaseRestored(state, action: PayloadAction<FontGroupId>) {
            copyKeys(fromBase(state.current.base), state.current, TAB_KEYS[action.payload]);
        },
        /**
         * "Reset to app default", on a part's tab: everything on the tab follows the Application again, and the tab's own
         * defaults are forgotten. Like any change, it waits for Apply.
         */
        appDefaultRestored(state, action: PayloadAction<FontGroupId>) {
            const keys = TAB_KEYS[action.payload];
            copyKeys(factoryFontLayers, state.current, keys);
            copyKeys(factoryFontLayers, state.current.base, keys);
        },
        /** Shows the user's defaults on every tab. Like any change, it waits for Apply. */
        baseRestored(state) {
            restore(state, state.current.base);
        },
    },
});

export const {
    themeChanged,
    draftRestored,
    colorChanged,
    colorsApplied,
    colorsDiscarded,
    fontChanged,
    scaleChanged,
    systemRestored,
    weightChanged,
    contentWidthChanged,
    fitScreenChanged,
    headerScaleChanged,
    headerWeightChanged,
    itemScaleChanged,
    itemWeightChanged,
    rowSpacingChanged,
    badgeSizeChanged,
    sizesChanged,
    densityChanged,
    codeLinesChanged,
    codeFullScreenChanged,
    showExamplesChanged,
    showExercisesChanged,
    codeWidthChanged,
    codeCommentsChanged,
    speechRateChanged,
    speechVoiceChanged,
    apiWaitChanged,
    narrationChanged,
    defaultTicked,
    changesApplied,
    changesDiscarded,
    baseSaved,
    baseRestored,
    appDefaultRestored,
    tabBaseRestored,
} = fontSettingsSlice.actions;
export default fontSettingsSlice.reducer;
