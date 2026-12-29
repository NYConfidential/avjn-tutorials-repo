import reducer, {
    colorChanged,
    contentWidthChanged,
    factoryFontLayers,
    fontChanged,
    type FontSettingsState,
    initialFontSettings,
    scaleChanged,
    themeChanged,
    weightChanged,
} from "../settings/fontSettingsSlice";
import { settingChanges } from "./changes";
import { describe, expect, it } from "vitest";

const changed = (...actions: Parameters<typeof reducer>[1][]) =>
    actions.reduce<FontSettingsState>(reducer, initialFontSettings).current;

const changes = (...actions: Parameters<typeof reducer>[1][]) =>
    settingChanges(factoryFontLayers, changed(...actions), (uri) => uri || "Device default");

describe("settingChanges", () => {
    it("lists nothing when nothing differs", () => {
        expect(changes()).toEqual([]);
    });

    it("words each change as the Options window does", () => {
        expect(changes(themeChanged("dark"), contentWidthChanged(120))).toEqual(
            [
                { name: "Theme", from: "Same as device", to: "Dark" },
                { name: "Lesson width", from: "100%", to: "120%" },
                { name: "Fit to screen", from: "Off", to: "Off" },
            ].filter((row) => row.from !== row.to),
        );
    });

    it("says a part followed the default before it got its own", () => {
        expect(changes(weightChanged({ scope: "menu", value: 700 }))).toContainEqual({
            name: "Menu weight",
            from: "Same as default",
            to: "Bold",
        });
    });

    it("names the font, size and color chosen", () => {
        const rows = changes(
            fontChanged({ scope: "app", value: "inter" }),
            scaleChanged({ scope: "content", value: 120 }),
            colorChanged(["headColor", "#2f7d32,#2f7d32,55,70,90"]),
        );

        expect(rows).toEqual([
            { name: "Font", from: "System default", to: "Inter" },
            { name: "Header color", from: "White (default)", to: "Forest" },
            { name: "Content font size", from: "Same as default", to: "120%" },
        ]);
    });
});
