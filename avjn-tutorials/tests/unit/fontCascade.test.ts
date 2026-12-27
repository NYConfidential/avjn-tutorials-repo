import {
    baseSaved,
    defaultTicked,
    effectiveHeaderWeight,
    effectiveItemSize,
    effectiveItemWeight,
    effectiveScale,
    headerScaleChanged,
    headerWeightChanged,
    initialFontSettings,
    itemScaleChanged,
    itemWeightChanged,
    scaleChanged,
    systemRestored,
    weightChanged,
} from "../../src/features/settings/fontSettingsSlice";
import reducer from "../../src/features/settings/fontSettingsSlice";
import { headerFollows, isDefault, itemFollows } from "../../src/features/settings/isDefault";
import { loadFontSettings, migrateV2FontSettings } from "../../src/features/settings/persistence";
import { beforeEach, describe, expect, it } from "vitest";

type Action = Parameters<typeof reducer>[1];
const run = (...actions: Action[]) => actions.reduce(reducer, initialFontSettings);
const STORAGE_KEY = "csharp-tutorial:font-settings:v4";

describe("levels cascade from the Application settings", () => {
    it("follows until changed, and only the changed level stops", () => {
        const state = run(headerWeightChanged({ level: "lesson", value: 500 }), itemScaleChanged({ level: "topic", value: 110 }));

        expect(headerFollows(state.current, "lesson")).toBe(false);
        expect(headerFollows(state.current, "module")).toBe(true);
        expect(itemFollows(state.current, "topic")).toBe(false);
        expect(itemFollows(state.current, "module")).toBe(true);
    });

    it("stores nothing when the weight picked is the one it would have anyway", () => {
        const state = run(itemWeightChanged({ level: "module", value: 500 }), itemWeightChanged({ level: "module", value: 400 }));

        expect(state.current.itemWeights).toEqual({});
    });

    it("moves followers with the Application weight, Regular until then", () => {
        const state = run(weightChanged({ scope: "app", value: 600 }));

        expect(effectiveItemWeight(state.current, "lesson")).toBe(600);
        expect(effectiveItemWeight(state.current, "module")).toBe(600);
        expect(effectiveHeaderWeight(state.current, "topic")).toBe(600);
        expect(effectiveHeaderWeight(initialFontSettings.current, "topic")).toBe(400);
        expect(effectiveItemWeight(initialFontSettings.current, "module")).toBe(400);
    });

    it("makes every level follow again on Set as default on the Application tab", () => {
        const state = run(
            headerScaleChanged({ level: "module", value: 120 }),
            itemWeightChanged({ level: "lesson", value: 700 }),
            baseSaved("menu"),
            weightChanged({ scope: "app", value: 500 }),
            baseSaved("app"),
        );

        expect(headerFollows(state.current, "module")).toBe(true);
        expect(itemFollows(state.current, "lesson")).toBe(true);
        expect(effectiveItemWeight(state.current, "lesson")).toBe(500);
    });

    it("makes every level follow again on Reset to system default", () => {
        const state = run(itemScaleChanged({ level: "section", value: 80 }), baseSaved("menu"), systemRestored(100));

        expect(itemFollows(state.current, "section")).toBe(true);
    });
});

describe("settings saved before each level had its own weight", () => {
    beforeEach(() => localStorage.clear());

    it("keeps the menu looking as it did, without a size and weight for the whole menu", () => {
        const sizes = { module: 100, lesson: 100, topic: 100, section: 100, subsection: 100 };
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ app: { scale: 100 }, menu: { scale: 120, weight: 500 }, itemSizes: sizes, headerWeight: 800 }),
        );
        const { current } = loadFontSettings();

        expect(current.menu).toEqual({});
        expect(effectiveItemSize(current, "lesson")).toBe(120);
        expect(effectiveItemWeight(current, "lesson")).toBe(500);
        expect(effectiveItemWeight(current, "module")).toBe(700);
        expect(effectiveHeaderWeight(current, "topic")).toBe(800);
    });

    it("leaves the old bold headers following", () => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ headerWeight: 700 }));

        expect(loadFontSettings().current.headerWeights).toEqual({});
    });

    it("folds a menu size from the version before too", () => {
        const layers = migrateV2FontSettings({ current: { menu: { scale: 110 } } });

        expect(effectiveItemSize(layers, "module")).toBe(110);
        expect(layers.menu.scale).toBeUndefined();
    });
});

describe("Same as default", () => {
    it("is unticked by a different value, and ticking it goes back to the tab's own default", () => {
        const target = { scope: "content", fields: ["scale", "weight"] } as const;
        const saved = run(scaleChanged({ scope: "content", value: 80 }), baseSaved("content"));
        expect(isDefault(saved.current, target)).toBe(true);

        const changed = reducer(saved, scaleChanged({ scope: "content", value: 120 }));
        expect(isDefault(changed.current, target)).toBe(false);

        const ticked = reducer(changed, defaultTicked(target));
        expect(isDefault(ticked.current, target)).toBe(true);
        expect(effectiveScale(ticked.current, "content")).toBe(effectiveScale(saved.current, "content"));
    });
});
