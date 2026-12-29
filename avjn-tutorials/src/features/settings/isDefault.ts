/*
 * Whether a "Same as default" box is ticked. Only the Options window asks, so this stays out of the slice and of the
 * first screen's script.
 */
import fontSettingsReducer, {
    type DefaultTarget,
    defaultTicked,
    effectiveBadgeSize,
    effectiveHeaderSize,
    effectiveHeaderWeight,
    effectiveItemSize,
    effectiveItemWeight,
    effectiveScale,
    type FontField,
    type FontLayers,
    type FontScopeId,
    type HeaderLevel,
    resolveGroup,
} from "./fontSettingsSlice";

/** Whether the target already shows its default. */
export function isDefault(layers: FontLayers, target: DefaultTarget): boolean {
    const state = { current: layers, applied: layers, defaults: layers };
    const reset = fontSettingsReducer(state, defaultTicked(target)).current;

    if ("level" in target) {
        const { sizes, level } = target;
        const size = sizes === "headerSizes" ? effectiveHeaderSize : effectiveItemSize;
        const weight = sizes === "headerSizes" ? effectiveHeaderWeight : effectiveItemWeight;
        return (
            size(layers, level) === size(reset, level) &&
            effectiveBadgeSize(layers, sizes, level) === effectiveBadgeSize(reset, sizes, level) &&
            weight(layers, level) === weight(reset, level)
        );
    }

    const { scope, fields } = target;

    const shown = (from: FontLayers, field: FontField) => {
        if (field === "scale") {
            return effectiveScale(from, scope);
        }
        return (scope === "app" ? from.app : resolveGroup(from, scope))[field];
    };

    return fields.every((field) => shown(layers, field) === shown(reset, field));
}

/** Where a tab's text size slider stands by default. */
export function defaultScale(layers: FontLayers, scope: FontScopeId): number {
    const state = { current: layers, applied: layers, defaults: layers };
    const reset = fontSettingsReducer(state, defaultTicked({ scope, fields: ["scale"] })).current;
    return scope === "app" ? reset.app.scale : resolveGroup(reset, scope).scale;
}

export function headerFollows(layers: FontLayers, level: HeaderLevel): boolean {
    return isDefault(layers, { sizes: "headerSizes", level });
}

export function itemFollows(layers: FontLayers, level: HeaderLevel): boolean {
    return isDefault(layers, { sizes: "itemSizes", level });
}
