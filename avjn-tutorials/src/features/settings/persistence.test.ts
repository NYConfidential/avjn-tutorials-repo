import { factoryFontLayers, type FontSettingsState } from "./fontSettingsSlice";
import { loadFontSettings, migrateV1FontSettings, saveFontSettings } from "./persistence";
import { describe, expect, it, vi } from "vitest";

const V1 = "csharp-tutorial:font-settings:v1";
const V3 = "csharp-tutorial:font-settings:v3";
const V4 = "csharp-tutorial:font-settings:v4";

const stateOf = (layers: typeof factoryFontLayers): FontSettingsState => ({
    current: layers,
    applied: layers,
    defaults: layers,
});

describe("saved settings", () => {
    it("open at the factory values when nothing is saved, or the save is broken", () => {
        expect(loadFontSettings().current).toEqual(factoryFontLayers);

        localStorage.setItem(V4, "{");
        expect(loadFontSettings().current).toEqual(factoryFontLayers);
    });

    it("come back as they were saved", () => {
        const layers = {
            ...factoryFontLayers,
            theme: "dark" as const,
            code: { scale: -10, weight: 100 },
            itemWeights: { module: 200 },
        };

        saveFontSettings(stateOf(layers));

        expect(loadFontSettings().defaults).toEqual(layers);
    });

    it("replace the older versions once saved", () => {
        localStorage.setItem(V1, "{}");
        localStorage.setItem(V3, "{}");

        saveFontSettings(stateOf(factoryFontLayers));

        expect([localStorage.getItem(V1), localStorage.getItem(V3)]).toEqual([null, null]);
    });

    it("carry over the first version's one set of settings", () => {
        localStorage.setItem(V1, JSON.stringify({ textFont: "inter", codeFont: "fira-code", scale: 120, weight: 500 }));

        const { current } = loadFontSettings();

        expect(current.app).toEqual({ font: "inter", scale: 120, weight: 500 });
        expect(current.code.font).toBe("fira-code");
        expect(migrateV1FontSettings({}).code).toEqual({});
    });

    it("read the device's size again when it is followed", () => {
        vi.spyOn(window, "getComputedStyle").mockReturnValue({ fontSize: "20px" } as CSSStyleDeclaration);
        const followed = { ...factoryFontLayers, followSystemSize: true };
        saveFontSettings(stateOf({ ...followed, base: { ...followed.base, app: { ...followed.app, scale: 100 } } }));

        expect(loadFontSettings().current.base.app.scale).toBe(125);
    });

    it("go on when storage is full", () => {
        vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new Error("full");
        });

        expect(() => saveFontSettings(stateOf(factoryFontLayers))).not.toThrow();
    });
});
