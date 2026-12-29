import {
    contentWidthChanged,
    effectiveRowSpacing,
    effectiveScale,
    effectiveWidth,
    factoryFontLayers,
    foldTabDefaults,
    type FontSettingsState,
    globalRestored,
    initialFontSettings,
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

describe("Reset to Default on a part's tab", () => {
    it("makes that tab follow the Application again, and waits for Apply", () => {
        const state = run(
            scaleChanged({ scope: "menu", value: 85 }),
            rowSpacingChanged(150),
            scaleChanged({ scope: "content", value: 80 }),
            scaleChanged({ scope: "app", value: 110 }),
            tabBaseRestored("menu"),
        );

        expect(state.current.menu).toEqual({});
        expect(effectiveRowSpacing(state.current)).toBe(100);
        expect(effectiveScale(state.current, "menu")).toBe(110);
        expect(effectiveScale(state.current, "content")).toBe(90);
        expect(sameLayers(state.current, state.applied)).toBe(false);
    });
});

describe("Reset to Global Default", () => {
    it("takes the shared theme with every other setting as built in, saved at once", () => {
        const value = "#c9dcff,#f0fdff,100,0,90";
        const state = run(contentWidthChanged(80), scaleChanged({ scope: "app", value: 120 }), globalRestored(value));

        expect(state.current.headColor).toBe(value);
        expect(state.current.headDark).toBe(value);
        expect(effectiveScale(state.current, "app")).toBe(100);
        expect(effectiveWidth(state.current)).toBe(100);
        expect(sameLayers(state.current, state.applied)).toBe(true);
        expect(state.defaults.headColor).toBe(value);
    });
});

describe("Reset to System Settings", () => {
    it("takes the device's size, without colors, saved at once", () => {
        const state = run(scaleChanged({ scope: "menu", value: 130 }), systemRestored(125));

        expect(state.current.menu).toEqual({});
        expect(effectiveScale(state.current, "app")).toBe(125);
        expect(state.current.app.scale).toBe(100);
        expect(state.current.headColor).toBe("");
        expect(sameLayers(state.current, state.applied)).toBe(true);
    });
});

describe("defaults a tab saved of its own, before", () => {
    it("become the tab's own sizes, so that nothing looks different", () => {
        const base = {
            ...factoryFontLayers.base,
            rowSpacing: 150,
            contentWidth: 80,
            itemSizes: { ...factoryFontLayers.base.itemSizes, lesson: 120 },
        };

        const folded = foldTabDefaults({ ...factoryFontLayers, rowSpacing: 90, base });

        expect(folded.rowSpacing).toBe(135);
        expect(folded.contentWidth).toBe(80);
        expect(folded.itemSizes.lesson).toBe(120);
        expect(folded.base.rowSpacing).toBe(100);
        expect(folded.base.itemSizes.lesson).toBe(100);
    });
});
