import reducer, { factoryFontLayers, initialFontSettings, scaleChanged, weightChanged } from "./fontSettingsSlice";
import { headerFollows, isDefault, itemFollows } from "./isDefault";
import { describe, expect, it } from "vitest";

const after = (action: Parameters<typeof reducer>[1]) => reducer(initialFontSettings, action).current;

describe("isDefault", () => {
    it("ticks every box out of the box", () => {
        expect(isDefault(factoryFontLayers, { scope: "app", fields: ["font", "scale", "weight"] })).toBe(true);
        expect(headerFollows(factoryFontLayers, "topic")).toBe(true);
        expect(itemFollows(factoryFontLayers, "topic")).toBe(true);
    });

    it("unticks only the box of what changed", () => {
        const layers = after(scaleChanged({ scope: "code", value: 120 }));

        expect(isDefault(layers, { scope: "code", fields: ["scale"] })).toBe(false);
        expect(isDefault(layers, { scope: "code", fields: ["font", "weight"] })).toBe(true);
        expect(isDefault(layers, { scope: "menu", fields: ["scale"] })).toBe(true);
    });

    it("counts a part that shows the default as ticked", () => {
        const layers = after(weightChanged({ scope: "app", value: 700 }));

        expect(isDefault(layers, { scope: "app", fields: ["weight"] })).toBe(false);
        expect(isDefault(layers, { scope: "menu", fields: ["weight"] })).toBe(true);
    });
});
