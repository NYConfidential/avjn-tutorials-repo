import {
    appDefaultRestored,
    badgeSizeChanged,
    baseRestored,
    baseSaved,
    changesApplied,
    changesDiscarded,
    contentWidthChanged,
    effectiveBadgeSize,
    effectiveHeaderSize,
    effectiveHeaderWeight,
    effectiveItemSize,
    effectiveRowSpacing,
    effectiveScale,
    effectiveWidth,
    factoryFontLayers,
    type FontSettingsState,
    headerScaleChanged,
    headerWeightChanged,
    initialFontSettings,
    itemScaleChanged,
    rowSpacingChanged,
    sameLayers,
    scaleChanged,
    systemRestored,
    tabBaseRestored,
} from "./fontSettingsSlice";
import fontSettingsReducer from "./fontSettingsSlice";
import type { UnknownAction } from "@reduxjs/toolkit";
import { describe, expect, it } from "vitest";

const run = (...actions: UnknownAction[]): FontSettingsState => actions.reduce(fontSettingsReducer, initialFontSettings);

describe("Set as default", () => {
    it("moves font sizes in steps of 5", () => {
        const state = run(scaleChanged({ scope: "content", value: 85 }), scaleChanged({ scope: "menu", value: 87 }));

        expect(effectiveScale(state.current, "content")).toBe(85);
        expect(effectiveScale(state.current, "menu")).toBe(85);
    });

    it("shows the menu's row spacing as 100% once saved", () => {
        const state = run(rowSpacingChanged(150), baseSaved("menu"));

        expect(state.current.rowSpacing).toBe(100);
        expect(effectiveRowSpacing(state.defaults)).toBe(150);
    });

    it("shows the menu's badge size as 100% once saved", () => {
        const state = run(badgeSizeChanged({ sizes: "itemSizes", level: "topic", value: 70 }), baseSaved("menu"));

        expect(state.current.itemBadgeSizes.topic).toBe(100);
        expect(effectiveBadgeSize(state.defaults, "itemSizes", "topic")).toBe(70);
        expect(effectiveBadgeSize(state.defaults, "itemSizes", "module")).toBe(100);
    });

    it("saves the header sizes with the Contents tab", () => {
        const state = run(headerScaleChanged({ level: "module", value: 130 }), baseSaved("content"));

        expect(state.current.headerSizes.module).toBe(100);
        expect(effectiveHeaderSize(state.defaults, "module")).toBe(130);
    });

    it("saves the menu item sizes with the Menu tab, apart from the headers", () => {
        const state = run(itemScaleChanged({ level: "lesson", value: 120 }), baseSaved("menu"));

        expect(state.current.itemSizes.lesson).toBe(100);
        expect(effectiveItemSize(state.defaults, "lesson")).toBe(120);
        expect(effectiveHeaderSize(state.defaults, "lesson")).toBe(100);
    });

    it("keeps the header weight, which starts at Regular", () => {
        expect(effectiveHeaderWeight(initialFontSettings.current, "topic")).toBe(400);
        const picked = (value: number) => headerWeightChanged({ level: "topic", value });

        const state = run(picked(500), baseSaved("content"), picked(800), baseRestored());

        expect(effectiveHeaderWeight(state.current, "topic")).toBe(500);
    });

    it("shows the saved size as 100% and keeps the look", () => {
        const state = run(scaleChanged({ scope: "app", value: 90 }), baseSaved("app"));

        expect(state.current.app.scale).toBe(100);
        expect(effectiveScale(state.current, "app")).toBe(90);
        expect(effectiveScale(state.defaults, "menu")).toBe(90);
        expect(sameLayers(state.current, state.applied)).toBe(true);
    });

    it("is where Reset to defaults goes back to", () => {
        const state = run(
            contentWidthChanged(80),
            baseSaved("content"),
            contentWidthChanged(150),
            changesApplied(),
            baseRestored(),
        );

        expect(state.current.contentWidth).toBe(100);
        expect(effectiveWidth(state.current)).toBe(80);
    });

    it("keeps the other tabs' differences, when used on Application", () => {
        const state = run(
            scaleChanged({ scope: "menu", value: 120 }),
            baseSaved("menu"),
            scaleChanged({ scope: "app", value: 110 }),
            baseSaved("app"),
        );

        for (const layers of [state.current, state.applied, state.defaults]) {
            expect(effectiveScale(layers, "app")).toBe(110);
            expect(effectiveScale(layers, "menu")).toBe(130);
        }
    });

    it("resets every tab to the device with Reset to system default", () => {
        const state = run(
            scaleChanged({ scope: "menu", value: 130 }),
            contentWidthChanged(80),
            baseSaved("content"),
            systemRestored(125),
        );

        expect(state.current.menu).toEqual({});
        expect(effectiveScale(state.current, "menu")).toBe(125);
        expect(effectiveWidth(state.current)).toBe(100);
        expect(state.defaults.base.contentWidth).toBe(100);
        expect(state.defaults.menu).toEqual({});
    });

    it("saves only the tab it is used on", () => {
        const state = run(contentWidthChanged(80), scaleChanged({ scope: "menu", value: 130 }), baseSaved("menu"));

        expect(effectiveScale(state.defaults, "menu")).toBe(130);
        expect(effectiveScale(state.current, "menu")).toBe(130);
        expect(state.defaults.contentWidth).toBe(factoryFontLayers.contentWidth);
    });

    it("takes the device's size with Reset to system default, saved at once", () => {
        const state = run(systemRestored(125));

        expect(effectiveScale(state.current, "app")).toBe(125);
        expect(state.current.app.scale).toBe(100);
        expect(sameLayers(state.current, state.applied)).toBe(true);
    });
});

describe("Reset to app default", () => {
    it("makes a tab follow the Application again, past the tab's own default", () => {
        const state = run(
            scaleChanged({ scope: "menu", value: 85 }),
            rowSpacingChanged(150),
            baseSaved("menu"),
            scaleChanged({ scope: "content", value: 80 }),
            appDefaultRestored("menu"),
        );

        expect(state.current.menu).toEqual({});
        expect(state.current.base.menu).toEqual({});
        expect(effectiveRowSpacing(state.current)).toBe(100);
        expect(effectiveScale(state.current, "content")).toBe(80);
        expect(sameLayers(state.current, state.applied)).toBe(false);
    });
});

describe("Reset to defaults on a part's tab", () => {
    it("goes back to the tab's own default, and leaves the other tabs alone", () => {
        const state = run(
            rowSpacingChanged(150),
            baseSaved("menu"),
            rowSpacingChanged(75),
            scaleChanged({ scope: "content", value: 80 }),
            tabBaseRestored("menu"),
        );

        expect(effectiveRowSpacing(state.current)).toBe(150);
        expect(effectiveScale(state.current, "content")).toBe(80);
    });
});

describe("Cancel", () => {
    it("undoes the current tab's changes only, back to that tab's default", () => {
        const state = run(
            rowSpacingChanged(150),
            baseSaved("menu"),
            rowSpacingChanged(75),
            scaleChanged({ scope: "content", value: 80 }),
            changesDiscarded("menu"),
        );

        expect(effectiveRowSpacing(state.current)).toBe(150);
        expect(state.current.rowSpacing).toBe(100);
        expect(effectiveScale(state.current, "content")).toBe(80);
    });
});
