import {
    baseSaved,
    defaultTicked,
    effectiveBadgeSize,
    effectiveHeaderSize,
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
} from "./fontSettingsSlice";
import reducer from "./fontSettingsSlice";
import { headerFollows, isDefault, itemFollows } from "./isDefault";
import { loadFontSettings, migrateV2FontSettings, saveFontSettings } from "./persistence";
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

    it("moves every part with the Application, keeping its difference", () => {
        const changed = run(
            scaleChanged({ scope: "code", value: 120 }),
            headerWeightChanged({ level: "lesson", value: 600 }),
            headerScaleChanged({ level: "module", value: 120 }),
        );

        const moved = [scaleChanged({ scope: "app", value: 110 }), weightChanged({ scope: "app", value: 500 }), baseSaved("app")];
        const { current } = moved.reduce(reducer, changed);

        expect(effectiveScale(current, "code")).toBe(130);
        expect(effectiveScale(current, "content")).toBe(110);
        expect(effectiveHeaderWeight(current, "lesson")).toBe(700);
        expect(effectiveHeaderSize(current, "module")).toBe(120);
        expect(headerFollows(current, "module")).toBe(false);
    });

    it("keeps a difference the offered weights can't show, for when the Application comes back", () => {
        const state = run(headerWeightChanged({ level: "topic", value: 700 }), weightChanged({ scope: "app", value: 800 }));
        expect(effectiveHeaderWeight(state.current, "topic")).toBe(800);

        const back = reducer(state, weightChanged({ scope: "app", value: 400 }));
        expect(effectiveHeaderWeight(back.current, "topic")).toBe(700);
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

describe("the one badge size saved before each level had its own", () => {
    beforeEach(() => localStorage.clear());

    it("starts every menu level, and leaves the page headers alone", () => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ badgeSize: 120, base: { badgeSize: 80 }, differences: true }));
        const { current } = loadFontSettings();

        expect(effectiveBadgeSize(current, "itemSizes", "module")).toBe(96);
        expect(effectiveBadgeSize(current, "itemSizes", "subsection")).toBe(96);
        expect(effectiveBadgeSize(current, "headerSizes", "module")).toBe(100);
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

describe("settings saved as sizes and weights of their own", () => {
    beforeEach(() => localStorage.clear());

    const old = {
        app: { scale: 120, weight: 500 },
        code: { scale: 90, weight: 700 },
        content: { scale: 100 },
        headerWeights: { module: 700, lesson: 500 },
        itemWeights: { topic: 400 },
        base: { app: { scale: 110 }, content: { scale: 150 } },
    };

    it("turns them into differences that look the same", () => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(old));
        const { current } = loadFontSettings();

        expect(effectiveScale(current, "app")).toBe(132);
        expect(effectiveScale(current, "code")).toBe(90);
        expect(effectiveScale(current, "content")).toBe(150);
        expect(current.code).toEqual({ scale: -42, weight: 200 });
        expect(current.headerWeights).toEqual({ module: 200 });
        expect(current.itemWeights).toEqual({ topic: -100 });
        expect(effectiveHeaderWeight(current, "module")).toBe(700);
        expect(effectiveHeaderWeight(current, "lesson")).toBe(500);
        expect(effectiveItemWeight(current, "topic")).toBe(400);
    });

    it("loads what it saves without converting it again", () => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(old));
        const first = loadFontSettings();
        saveFontSettings(first);

        expect(loadFontSettings().current).toEqual(first.current);
    });
});
