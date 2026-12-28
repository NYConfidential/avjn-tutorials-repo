import reducer, { factoryFontLayers, fontChanged, initialFontSettings, scaleChanged } from "../settings/fontSettingsSlice";
import { listNames, ownNames, tabLabel } from "./optionsTabs";
import { describe, expect, it } from "vitest";

describe("options tabs", () => {
    it("labels each tab", () => {
        expect([tabLabel("app"), tabLabel("content"), tabLabel("usage")]).toEqual(["Application", "Contents", "Usage"]);
    });

    it("joins names into words", () => {
        expect(listNames([])).toBe("");
        expect(listNames(["font"])).toBe("font");
        expect(listNames(["font", "font size", "weight"])).toBe("font, font size and weight");
    });

    it("names what a part has of its own", () => {
        expect(ownNames(factoryFontLayers, "code")).toEqual([]);

        const state = [fontChanged({ scope: "code", value: "courier" }), scaleChanged({ scope: "code", value: 120 })].reduce(
            reducer,
            initialFontSettings,
        );

        expect(ownNames(state.current, "code")).toEqual(["font", "font size"]);
    });
});
