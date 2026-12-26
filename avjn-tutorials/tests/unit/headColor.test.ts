import { headColorName, hexToShade, parseHex, shadeToHex, THEMES, withTint } from "../../src/components/headerColor/themes";
import { normaliseHeadColor } from "../../src/features/settings/headColor";
import { blend, contrast, headGradient, paintTheme, readable } from "../../src/features/settings/themePalette";
import { describe, expect, it } from "vitest";

describe("header color", () => {
    it("keeps every theme through storage", () => {
        for (const theme of THEMES) {
            expect(normaliseHeadColor(theme.value)).toBe(theme.value);
            expect(headColorName(theme.value)).toBe(theme.name);
        }
    });

    it("drops a stored value it can't draw", () => {
        expect(normaliseHeadColor("red")).toBe("");
        expect(normaliseHeadColor(undefined)).toBe("");
    });

    it("draws both themes from one value", () => {
        expect(headGradient("#0f8a83,#0f8a83,60,50,180")).toBe(
            "linear-gradient(180deg," +
                "light-dark(color-mix(in srgb,#0f8a83 30%,#fff),color-mix(in srgb,#0f8a83 42%,#16171d))," +
                "light-dark(color-mix(in srgb,#0f8a83 15%,#fff),color-mix(in srgb,#0f8a83 21%,#16171d)))",
        );
    });

    it("keeps every theme's text readable on both pages", () => {
        for (const { value } of THEMES.slice(1)) {
            const main = value.slice(0, 7);
            expect(contrast(readable(main, "#ffffff", 6.2), "#ffffff")).toBeGreaterThanOrEqual(6.2);
            expect(contrast(readable(main, "#16171d", 7), "#16171d")).toBeGreaterThanOrEqual(7);
        }
    });

    it("colors the whole app, and takes it all back for the blue", () => {
        const { style } = document.documentElement;
        paintTheme("#0f8a83,#0f8a83,55,70,90");
        for (const name of ["--head-bg", "--accent", "--level-badge-text", "--code-accent"]) {
            expect(style.getPropertyValue(name)).not.toBe("");
        }
        paintTheme("");
        expect(style.getPropertyValue("--accent")).toBe("");
        expect(style.getPropertyValue("--head-bg")).toBe("");
    });

    it("tints the background only when asked, whichever the color", () => {
        const { style } = document.documentElement;
        const tintedBlue = withTint("", true);
        expect(normaliseHeadColor(tintedBlue)).toBe(tintedBlue);
        paintTheme(tintedBlue);
        expect(style.getPropertyValue("--bg")).toContain("light-dark(");
        expect(style.getPropertyValue("--accent")).toBe("");
        paintTheme(withTint("#0f8a83,#0f8a83,55,70,90", false));
        expect(style.getPropertyValue("--bg")).toBe("");
        expect(withTint(tintedBlue, false)).toBe("");
    });

    it("keeps text readable on every tinted background", () => {
        for (const { value } of THEMES.slice(1)) {
            const main = value.slice(0, 7);
            expect(contrast("#454c5a", blend(main, 6, "#ffffff"))).toBeGreaterThanOrEqual(7);
            expect(contrast("#b4bcc9", blend(main, 7, "#16171d"))).toBeGreaterThanOrEqual(7);
        }
    });

    it("turns a color into a shade and back", () => {
        for (const hex of ["#0f8a83", "#c62f3b", "#1d5fd6"]) {
            expect(shadeToHex(hexToShade(hex))).toBe(hex);
        }
    });

    it("keeps typed colors readable", () => {
        expect(parseHex("0F8A83")).toBe("#0f8a83");
        expect(parseHex("#ffffff")).toBe("#9e9e9e");
        expect(parseHex("#12")).toBeNull();
    });
});
