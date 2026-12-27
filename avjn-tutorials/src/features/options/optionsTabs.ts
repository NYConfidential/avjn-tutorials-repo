import {
    CONTENT_LEVELS,
    FONT_FIELDS,
    FONT_SCOPE_IDS,
    type FontField,
    type FontGroupId,
    type FontLayers,
    type FontScopeId,
    HEADER_LEVELS,
} from "../settings/fontSettingsSlice";
import { headerFollows, isDefault, itemFollows } from "../settings/isDefault";

export const SCOPE_LABELS: Record<FontScopeId, { tab: string; heading: string; hint: string }> = {
    app: {
        tab: "Application",
        heading: "Application",
        hint: "The base font, font size and weight for the whole app. Menu, Code and Contents build on these: a size or weight you change there is kept as a difference, so it moves with these. The header and this Options window use them too.",
    },
    menu: {
        tab: "Menu",
        heading: "Contents menu",
        hint: "The tree of modules and lessons on the left.",
    },
    code: {
        tab: "Code",
        heading: "Code boxes",
        hint: "Code examples and their output: fonts (only monospace ones), the width code is formatted for, long lines and the Full screen button.",
    },
    content: {
        tab: "Contents",
        heading: "Lesson content",
        hint: "Lesson text, the headers' sizes, and the width of the lesson column with everything in it.",
    },
};

/** The tabs of the Options window: one for each part of the app with its own fonts, and, for the owner, Azure usage. */
export type OptionsTab = FontScopeId | "usage";

export const OPTIONS_TABS: readonly OptionsTab[] = FONT_SCOPE_IDS;

export function tabLabel(tab: OptionsTab): string {
    if (tab === "usage") return "Usage";
    return SCOPE_LABELS[tab].tab;
}

const FIELD_NAMES: Record<FontField, string> = { font: "font", scale: "font size", weight: "weight" };

/** "font and font size", "font, font size and weight". */
export function listNames(names: readonly string[]): string {
    return names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** What a part has of its own, in words: its own font, size or weight, and any level with its own. */
export function ownNames(layers: FontLayers, group: FontGroupId): string[] {
    const names = FONT_FIELDS.filter((field) => !isDefault(layers, { scope: group, fields: [field] })).map(
        (field) => FIELD_NAMES[field],
    );

    if (group === "menu" && !CONTENT_LEVELS.every((level) => itemFollows(layers, level))) {
        names.push("menu item sizes or weights");
    }
    if (group === "content" && !HEADER_LEVELS.every((level) => headerFollows(layers, level))) {
        names.push("header sizes or weights");
    }
    return names;
}
