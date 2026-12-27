import { strongWeight } from "./fonts";
import {
    CONTENT_LEVELS,
    effectiveScale,
    factoryFontLayers,
    FONT_FIELDS,
    FONT_GROUP_IDS,
    type FontChoices,
    type FontGroupId,
    type FontGroupSettings,
    type FontLayers,
    type FontOverrides,
    type FontSettingsState,
    HEADER_LEVELS,
    normaliseAppSettings,
    normaliseCodeComments,
    normaliseCodeFullScreen,
    normaliseCodeLines,
    normaliseCodeWidth,
    normaliseContentWidth,
    normaliseHeaderSizes,
    normaliseLevelWeights,
    normaliseOverrides,
    normaliseRevision,
    normaliseRowSpacing,
    normaliseShow,
    normaliseSpeechRate,
    normaliseSpeechVoice,
} from "./fontSettingsSlice";
import { normaliseBackColor, normaliseHeadColor } from "./headColor";
import { systemScale } from "./systemSize";
import { normaliseTheme } from "./theme";

/** The settings, kept in this device's local storage alone, so each device has its own. */
const STORAGE_KEY = "csharp-tutorial:font-settings:v4";
/** The third version saved the settings in use with every change, and each tab's defaults on their own. */
const V3_STORAGE_KEY = "csharp-tutorial:font-settings:v3";
/** The second version gave the menu, code and content their own settings, with no Application settings above them. */
const V2_STORAGE_KEY = "csharp-tutorial:font-settings:v2";
/** The first version kept one set of settings for the whole page. */
const V1_STORAGE_KEY = "csharp-tutorial:font-settings:v1";

/** Settings saved before the Content width or the Code tab's own settings existed lack them; they open at the factory values. */
type StoredLayers = Partial<Record<"app" | FontGroupId, Partial<FontGroupSettings>>> & {
    theme?: unknown;
    headColor?: unknown;
    backColor?: unknown;
    headDark?: unknown;
    backDark?: unknown;
    followSystemSize?: unknown;
    contentWidth?: unknown;
    fitScreen?: unknown;
    headerSizes?: unknown;
    itemSizes?: unknown;
    headerWeights?: unknown;
    itemWeights?: unknown;
    /** One weight for all the headers, before each level had its own. */
    headerWeight?: unknown;
    rowSpacing?: unknown;
    badgeSize?: unknown;
    codeLines?: unknown;
    codeFullScreen?: unknown;
    showExamples?: unknown;
    examplesRevision?: unknown;
    showExercises?: unknown;
    exercisesRevision?: unknown;
    codeWidth?: unknown;
    codeComments?: unknown;
    speechRate?: unknown;
    speechVoice?: unknown;
    base?: StoredLayers;
    /** Set once the parts' sizes and weights are saved as differences from the Application's. */
    differences?: boolean;
};

interface V3FontSettings {
    current?: StoredLayers;
}

interface V2FontSettings {
    current?: Partial<Record<FontGroupId, Partial<FontGroupSettings>>>;
    savedDefaults?: Partial<Record<FontGroupId, Partial<FontGroupSettings>>> | null;
}

interface V1FontSettings {
    textFont?: string;
    codeFont?: string;
    scale?: number;
    weight?: number;
}

/** A stored real size that a slider's 100% stands for. It needn't lie on the slider's steps. */
function normaliseUnit(raw: unknown, fallback: number): number {
    const value = Number(raw);
    return Number.isFinite(value) && value > 0 ? Math.min(1000, Math.max(0.1, value)) : fallback;
}

function parseBase(raw: StoredLayers | undefined): FontChoices {
    const base = parseChoices(raw);
    base.app.scale = normaliseUnit(raw?.app?.scale, 100);
    for (const group of FONT_GROUP_IDS) {
        if (base[group].scale !== undefined) {
            base[group].scale = normaliseUnit(raw?.[group]?.scale, 100);
        }
    }
    base.contentWidth = normaliseUnit(raw?.contentWidth, 100);
    for (const key of ["headerSizes", "itemSizes"] as const) {
        const sizes: Partial<Record<string, unknown>> = withBlock(raw?.[key]) ?? {};
        for (const level of HEADER_LEVELS) {
            base[key][level] = normaliseUnit(sizes[level], 100);
        }
    }
    base.speechRate = normaliseUnit(raw?.speechRate, 1);
    base.rowSpacing = normaliseUnit(raw?.rowSpacing, 100);
    base.badgeSize = normaliseUnit(raw?.badgeSize, 100);
    return base;
}

function parseLayers(raw: StoredLayers | undefined): FontLayers {
    const choices = parseChoices(raw);
    const base = parseBase(raw?.base);
    if (choices.followSystemSize) {
        // The system size may have changed since the settings were saved, so it is read again.
        base.followSystemSize = true;
        base.app.scale = systemScale();
        // Settings saved before there were defaults of one's own held the system size itself.
        if (!raw?.base) {
            choices.app.scale = 100;
        }
    }
    const layers = { ...choices, base };
    if (!raw?.differences) {
        return toDifferences(foldMenuText(layers));
    }
    readDifferences(layers, raw);
    readDifferences(layers.base, raw.base);
    return layers;
}

/** Saved differences as they are: they may be below zero, and aren't sizes or weights to be snapped to a slider. */
function readDifferences(choices: FontChoices, raw: StoredLayers | undefined) {
    for (const group of FONT_GROUP_IDS) {
        Object.assign(choices[group], raw?.[group]);
    }
    choices.headerWeights = { ...(raw?.headerWeights as object) };
    choices.itemWeights = { ...(raw?.itemWeights as object) };
}

/** Takes `app` off each value there is, and drops a difference of nothing. */
function subtract<K extends string>(values: Partial<Record<K, number | string>>, key: K, app: number) {
    const value = values[key];
    if (typeof value === "number") {
        values[key] = Math.round(value - app);
        if (!values[key]) {
            delete values[key];
        }
    }
}

/**
 * Settings saved as sizes and weights of their own become differences from the Application's, so that everything looks
 * as it did. A part's size was a percentage of its own saved size, where it had one.
 */
function toDifferences(layers: FontLayers): FontLayers {
    const size = effectiveScale(layers, "app");
    for (const group of FONT_GROUP_IDS) {
        const own = layers[group];
        const saved = layers.base[group];
        if (own.scale !== undefined) {
            own.scale *= (saved.scale ?? 100) / 100;
            subtract(own, "scale", size);
        }
        subtract(saved, "scale", layers.base.app.scale);
    }
    for (const choices of [layers, layers.base]) {
        const { weight } = choices.app;
        for (const group of FONT_GROUP_IDS) {
            subtract(choices[group], "weight", weight);
        }
        for (const level of HEADER_LEVELS) {
            subtract(choices.headerWeights, level, weight);
            subtract(choices.itemWeights, level, weight);
        }
    }
    return layers;
}

/** The one old header weight, given to every level. The old factory one, bold, was nobody's choice, so it follows. */
const OLD_FACTORY_HEADER_WEIGHT = 700;

function oldHeaderWeights(weight: unknown) {
    return weight === undefined || Number(weight) === OLD_FACTORY_HEADER_WEIGHT
        ? {}
        : Object.fromEntries(HEADER_LEVELS.map((level) => [level, weight]));
}

/** Settings saved before the block headings had their own took the subsection's, so they start from it. */
function withBlock(raw: unknown) {
    const stored = raw as Partial<Record<string, unknown>> | undefined;
    return stored && { block: stored.subsection, ...stored };
}

/**
 * The Menu tab once had a size and a weight of its own for the whole menu. They are folded into the five levels, so
 * that the menu looks as it did.
 */
function foldMenuText(layers: FontLayers): FontLayers {
    const own = layers.menu.scale;

    const factor =
        own === undefined ? 1 : Math.round(((layers.base.menu.scale ?? 100) * own) / 100) / effectiveScale(layers, "app");

    for (const choices of [layers, layers.base]) {
        const weight = choices.menu.weight;
        if (weight !== undefined) {
            for (const level of CONTENT_LEVELS) {
                choices.itemWeights[level] ??= level === "module" ? strongWeight(weight) : weight;
            }
        }
    }
    for (const level of CONTENT_LEVELS) {
        layers.base.itemSizes[level] *= factor;
    }
    for (const choices of [layers, layers.base]) {
        delete choices.menu.scale;
        delete choices.menu.weight;
    }
    return layers;
}

/** A dark theme's color; one never stored still follows the light theme's. */
const darkColor = (raw: unknown, normalise: (value: unknown) => string) =>
    typeof raw === "string" && raw !== "auto" ? normalise(raw) : "auto";

function parseChoices(raw: StoredLayers | undefined): FontChoices {
    return {
        theme: normaliseTheme(raw?.theme),
        headColor: normaliseHeadColor(raw?.headColor),
        backColor: normaliseBackColor(raw?.backColor, raw?.headColor),
        headDark: darkColor(raw?.headDark, normaliseHeadColor),
        backDark: darkColor(raw?.backDark, (value) => normaliseBackColor(value, "")),
        app: normaliseAppSettings(raw?.app),
        followSystemSize: raw?.followSystemSize === true,
        menu: normaliseOverrides("menu", raw?.menu),
        code: normaliseOverrides("code", raw?.code),
        content: normaliseOverrides("content", raw?.content),
        // Settings saved before "Fit to screen" measured the width against a fixed column, so theirs starts at 100%.
        contentWidth: normaliseContentWidth(raw?.fitScreen === undefined ? undefined : raw.contentWidth),
        fitScreen: raw?.fitScreen === true,
        // Sizes saved under the older names were measured differently, so they are left behind.
        headerSizes: normaliseHeaderSizes(withBlock(raw?.headerSizes)),
        itemSizes: normaliseHeaderSizes(raw?.itemSizes),
        headerWeights: normaliseLevelWeights(withBlock(raw?.headerWeights) ?? oldHeaderWeights(raw?.headerWeight)),
        itemWeights: normaliseLevelWeights(raw?.itemWeights),
        rowSpacing: normaliseRowSpacing(raw?.rowSpacing),
        badgeSize: normaliseRowSpacing(raw?.badgeSize),
        codeLines: normaliseCodeLines(raw?.codeLines),
        codeFullScreen: normaliseCodeFullScreen(raw?.codeFullScreen),
        showExamples: normaliseShow(raw?.showExamples),
        examplesRevision: normaliseRevision(raw?.examplesRevision),
        showExercises: normaliseShow(raw?.showExercises),
        exercisesRevision: normaliseRevision(raw?.exercisesRevision),
        codeWidth: normaliseCodeWidth(raw?.codeWidth),
        codeComments: normaliseCodeComments(raw?.codeComments),
        speechRate: normaliseSpeechRate(raw?.speechRate),
        speechVoice: normaliseSpeechVoice(raw?.speechVoice),
    };
}

/** What each part used out of the box in version 2. A value still equal to it was never changed by the user. */
const V2_FACTORY: Record<FontGroupId, FontGroupSettings> = {
    menu: { font: "system", scale: 100, weight: 400 },
    code: { font: "system-mono", scale: 100, weight: 400 },
    content: { font: "system", scale: 100, weight: 400 },
};

/**
 * Turns a version 2 part into its own choices: every value the user changed is kept as the part's own, and the
 * values still at the old factory setting follow the Application, which starts at that same value. The page looks
 * exactly as it did.
 */
function v2Overrides(group: FontGroupId, raw: Partial<FontGroupSettings> | undefined): FontOverrides {
    const valid = normaliseOverrides(group, raw);
    const own: FontOverrides = {};
    for (const field of FONT_FIELDS) {
        const value = valid[field];
        if (value !== undefined && value !== V2_FACTORY[group][field]) {
            (own as Record<string, unknown>)[field] = value;
        }
    }
    return own;
}

/** The settings version 2 had in use become the defaults; the saved defaults it had are dropped, as nothing returns to them now. */
export function migrateV2FontSettings(v2: V2FontSettings): FontLayers {
    const own = (group: FontGroupId) => v2Overrides(group, v2.current?.[group]);
    return parseLayers({ menu: own("menu"), code: own("code"), content: own("content") });
}

/** The one old setting was for the whole page, which is what the Application settings are now. */
export function migrateV1FontSettings(v1: V1FontSettings): FontLayers {
    const app = normaliseAppSettings({ font: v1.textFont, scale: v1.scale, weight: v1.weight });
    const code = normaliseOverrides("code", { font: v1.codeFont });

    return parseLayers({ app, code: code.font && code.font !== "system-mono" ? code : {} });
}

function readJson<T>(storage: Storage, key: string): T | null {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
}

/** The saved defaults, or what an older version had in use, so the page looks as it did before. */
function loadDefaults(): FontLayers {
    const v4 = readJson<StoredLayers>(localStorage, STORAGE_KEY);
    if (v4) {
        return parseLayers(v4);
    }
    const v3 = readJson<V3FontSettings>(localStorage, V3_STORAGE_KEY);
    if (v3) {
        return parseLayers(v3.current);
    }
    const v2 = readJson<V2FontSettings>(localStorage, V2_STORAGE_KEY);
    if (v2) {
        return migrateV2FontSettings(v2);
    }
    const v1 = readJson<V1FontSettings>(localStorage, V1_STORAGE_KEY);
    return v1 ? migrateV1FontSettings(v1) : factoryFontLayers;
}

/** The app opens with the settings saved on this device. */
export function loadFontSettings(): FontSettingsState {
    let defaults = factoryFontLayers;
    try {
        defaults = loadDefaults();
    } catch {
        // A broken entry falls back to the factory values.
    }
    return { current: defaults, applied: defaults, defaults };
}

/** Writes the saved settings. Unapplied changes are not kept. */
export function saveFontSettings(settings: FontSettingsState): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...settings.defaults, differences: true }));
        localStorage.removeItem(V3_STORAGE_KEY);
        localStorage.removeItem(V2_STORAGE_KEY);
        localStorage.removeItem(V1_STORAGE_KEY);
    } catch {
        // Storage can be full or disabled (private mode); the settings then last only until the page is closed.
    }
}
