import { backColorName, headColorName } from "../../components/headerColor/themes";
import { LEVEL_NAMES } from "../outline/levelLabels";
import { findFont, WEIGHT_NAMES } from "../settings/fonts";
import {
    CONTENT_LEVELS,
    effectiveBadgeSize,
    effectiveHeaderSize,
    effectiveHeaderWeight,
    effectiveItemSize,
    effectiveItemWeight,
    effectiveRowSpacing,
    effectiveScale,
    effectiveSpeechRate,
    effectiveWidth,
    FACTORY_CODE_WIDTH,
    FONT_GROUP_IDS,
    type FontField,
    type FontGroupId,
    type FontLayers,
    type FontScopeId,
    fontsFor,
    HEADER_LEVELS,
    type HeaderLevel,
    resolveGroup,
} from "../settings/fontSettingsSlice";
import { CODE_COMMENTS_LABELS, CODE_LINES_LABELS, DENSITY_LABELS, SIZE_FIELDS, THEME_LABELS } from "./labels";

export interface SettingChange {
    name: string;
    from: string;
    to: string;
}

const GROUP_NAMES: Record<FontGroupId, string> = { menu: "Menu", code: "Code", content: "Contents" };

const headerName = (level: HeaderLevel) => (level === "block" ? "Block" : LEVEL_NAMES[level]);

const onOff = (value: boolean) => (value ? "On" : "Off");

/** One font field as the Options window words it; a part without its own value follows Application. */
function fieldValue(layers: FontLayers, scope: FontScopeId, field: FontField): string {
    const value = layers[scope][field];
    if (value === undefined) {
        return "Same as default";
    }
    if (field === "font") {
        return findFont(fontsFor(scope), String(value)).label;
    }
    if (field === "scale") {
        return `${effectiveScale(layers, scope)}%`;
    }
    return WEIGHT_NAMES[scope === "app" ? layers.app.weight : resolveGroup(layers, scope).weight];
}

/** The settings that differ between the two, in the order of the Options tabs. */
export function settingChanges(before: FontLayers, after: FontLayers, voiceName: (uri: string) => string): SettingChange[] {
    const rows: SettingChange[] = [];

    const add = (name: string, read: (layers: FontLayers) => string) => {
        const from = read(before);
        const to = read(after);
        if (from !== to) {
            rows.push({ name, from, to });
        }
    };

    const addFont = (scope: FontScopeId) => {
        const named = (word: string) =>
            scope === "app" ? word : `${GROUP_NAMES[scope]} ${word.charAt(0).toLowerCase()}${word.slice(1)}`;

        add(named("Font"), (l) => fieldValue(l, scope, "font"));
        add(scope === "content" ? "Content font size" : named("Font size"), (l) => fieldValue(l, scope, "scale"));
        add(named("Weight"), (l) => fieldValue(l, scope, "weight"));
    };

    add("Wait for API", (l) => `${l.apiWait} s`);
    add("Narration", (l) => onOff(l.narration));
    addFont("app");
    add("Font size follows system", (l) => onOff(l.followSystemSize));
    add("Show examples", (l) => onOff(l.showExamples));
    add("Show exercises", (l) => onOff(l.showExercises));
    add("Narration speed", (l) => `${Math.round(effectiveSpeechRate(l) * 100)}%`);
    add("Voice", (l) => voiceName(l.speechVoice));
    for (const { label, name } of SIZE_FIELDS) {
        add(label, (l) => (l.sizes[name] === undefined ? "As designed" : `${l.sizes[name]} px`));
    }

    add("Density", (l) => DENSITY_LABELS[l.density]);
    add("Custom density", (l) => `${l.densityScale}%`);
    add("Theme", (l) => THEME_LABELS[l.theme]);
    add("Header color", (l) => headColorName(l.headColor));
    add("Background color", (l) => backColorName(l.backColor));
    add("Dark header color", (l) => (l.headDark === "auto" ? "Same as light" : headColorName(l.headDark)));
    add("Dark background color", (l) => (l.backDark === "auto" ? "Same as light" : backColorName(l.backDark)));
    FONT_GROUP_IDS.forEach(addFont);
    add("Menu row spacing", (l) => `${effectiveRowSpacing(l)}%`);
    add("Long lines", (l) => CODE_LINES_LABELS[l.codeLines].label);
    add("Format code for", (l) => `${Math.round((l.codeWidth * 100) / FACTORY_CODE_WIDTH)}%`);
    add("Output comments", (l) => CODE_COMMENTS_LABELS[l.outputComments].label);
    add("Full screen button", (l) => onOff(l.codeFullScreen));
    add("Lesson width", (l) => `${effectiveWidth(l)}%`);
    add("Fit to screen", (l) => onOff(l.fitScreen));
    CONTENT_LEVELS.forEach((level) => add(`${LEVEL_NAMES[level]} menu item font size`, (l) => `${effectiveItemSize(l, level)}%`));
    HEADER_LEVELS.forEach((level) => add(`${headerName(level)} header font size`, (l) => `${effectiveHeaderSize(l, level)}%`));
    CONTENT_LEVELS.forEach((level) => {
        add(`${LEVEL_NAMES[level]} menu badge size`, (l) => `${effectiveBadgeSize(l, "itemSizes", level)}%`);
        add(`${LEVEL_NAMES[level]} header badge size`, (l) => `${effectiveBadgeSize(l, "headerSizes", level)}%`);
    });
    CONTENT_LEVELS.forEach((level) =>
        add(`${LEVEL_NAMES[level]} menu item weight`, (l) => WEIGHT_NAMES[effectiveItemWeight(l, level)]),
    );
    HEADER_LEVELS.forEach((level) =>
        add(`${headerName(level)} header weight`, (l) => WEIGHT_NAMES[effectiveHeaderWeight(l, level)]),
    );
    return rows;
}
