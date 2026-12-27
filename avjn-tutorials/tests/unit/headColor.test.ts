import { PRESETS } from "../../src/components/headerColor/presets";
import {
    BACK_GRADIENTS,
    headColorName,
    hexToShade,
    joinBack,
    joinParts,
    PALETTE,
    parseCode,
    shadesOf,
    shadeToHex,
    splitBack,
    splitParts,
    THEMES,
    variationsOf,
} from "../../src/components/headerColor/themes";
import { normaliseBackColor, normaliseHeadColor } from "../../src/features/settings/headColor";
import {
    backLook,
    contrast,
    darkPartner,
    hardToRead,
    headGradient,
    paintTheme,
    readable,
    saturate,
} from "../../src/features/settings/themePalette";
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
                "light-dark(color-mix(in srgb,#0f8a83 36%,#fff),color-mix(in srgb,#0f8a83 45%,#16171d))," +
                "light-dark(color-mix(in srgb,#0f8a83 18%,#fff),color-mix(in srgb,#0f8a83 23%,#16171d)))",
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
        paintTheme("#0f8a83,#0f8a83,55,70,90", "");
        for (const name of ["--head-bg", "--accent", "--level-badge-text", "--code-accent"]) {
            expect(style.getPropertyValue(name)).not.toBe("");
        }
        paintTheme("", "");
        expect(style.getPropertyValue("--accent")).toBe("");
        expect(style.getPropertyValue("--head-bg")).toBe("");
    });

    it("paints the background apart from the headings", () => {
        const { style } = document.documentElement;
        paintTheme("", "#fff6dc");
        expect(style.getPropertyValue("--bg")).toContain("light-dark(#fff6dc,");
        expect(style.getPropertyValue("--accent")).toBe("");
        paintTheme("#0f8a83,#0f8a83,55,70,90", "");
        expect(style.getPropertyValue("--bg")).toBe("");
        expect(style.getPropertyValue("--accent")).not.toBe("");
        paintTheme("", "");
    });

    it("keeps the background picked, under the text that reads best on it", () => {
        expect(backLook("#fff6dc")).toBe("");
        expect(backLook("#0f1b30")).toBe("dark");
        expect(backLook("#ff0000")).toBe("light");
        expect(backLook("#1d5fd6")).toBe("dark");
        for (const value of ["#808080", "#ff0000", "#1d5fd6", "#00ff00", "#000000"]) {
            expect(normaliseBackColor(value, "")).toBe(value);
            expect(contrast(value, backLook(value) === "light" ? "#000000" : "#ffffff")).toBeGreaterThanOrEqual(4.5);
        }
        expect(hardToRead("linear,160,#ffffff,#000000")).toBe(true);
        expect(hardToRead("#000000")).toBe(false);
    });

    it("keeps gradients through storage, for the page and the headings", () => {
        for (const { value } of BACK_GRADIENTS) {
            expect(normaliseBackColor(value, "")).toBe(value);
            expect(joinBack(splitBack(value))).toBe(value);
        }

        const three = joinParts({
            kind: "radial",
            angle: 0,
            colors: ["#111111", "#222222", "#333333"],
            strength: 55,
            fade: 70,
        });

        expect(normaliseHeadColor(three)).toBe(three);
        expect(joinParts(splitParts(three))).toBe(three);
        expect(headGradient(three)).toContain("radial-gradient");
    });

    it("makes colors stronger or grayer around a Strength of 50", () => {
        expect(saturate("#3a7ac8", 50)).toBe("#3a7ac8");
        expect(saturate("#3a7ac8", 0)).toBe("#818181");
        expect(saturate("#3a7ac8", 100)).toBe("#0375ff");
        expect(saturate("#808080", 100)).toBe("#808080");

        const soft = splitParts("#c62f3b,#c62f3b,55,70,90");
        expect(soft.vivid).toBe(50);
        expect(joinParts(soft)).toBe("#c62f3b,#c62f3b,55,70,90");

        const stronger = joinParts({ ...soft, vivid: 90 });
        expect(normaliseHeadColor(stronger)).toBe(stronger);
        expect(splitParts(stronger).vivid).toBe(90);
        expect(headGradient(stronger)).not.toBe(headGradient(joinParts(soft)));
    });

    it("paints a gradient behind the page", () => {
        const { style } = document.documentElement;
        paintTheme("", "linear,160,#cdeffd,#d7f7e4");
        expect(style.getPropertyValue("--page-image")).toContain("linear-gradient(160deg,light-dark(#cdeffd,");
        expect(document.documentElement.hasAttribute("data-page-gradient")).toBe(true);
        paintTheme("", "");
        expect(style.getPropertyValue("--page-image")).toBe("");
        expect(document.documentElement.hasAttribute("data-page-gradient")).toBe(false);
    });

    it("paints each theme its own colors, the dark one following until it has some", () => {
        const root = document.documentElement;
        root.dataset.scheme = "dark";
        paintTheme("", "#fff6dc", "auto", "#e2f6ea");
        expect(root.style.getPropertyValue("--bg")).toBe("#e2f6ea");
        paintTheme("", "#fff6dc", "auto", "auto");
        expect(root.style.getPropertyValue("--bg")).toContain("light-dark(#fff6dc,");
        root.dataset.scheme = "light";
        paintTheme("", "#fff6dc", "", "#0f1b30");
        expect(root.style.getPropertyValue("--bg")).toContain("light-dark(#fff6dc,");
        expect(darkPartner("#0f1b30")).toBe("#0f1b30");
        expect(backLook(darkPartner("linear,160,#cdeffd,#d7f7e4"))).toBe("dark");
        paintTheme("", "");
    });

    it("offers shades from white to dark of the color at hand", () => {
        const all = (scheme: "light" | "dark") => PALETTE[scheme].flatMap((group) => group.colors);
        expect(all("light")).toContain("#ffffff");
        expect(all("dark")).toContain("#000000");
        expect(all("dark")).not.toContain("#ffffff");
        const shades = shadesOf("#0f8a83");
        expect(contrast(shades[0], "#ffffff")).toBeLessThan(1.2);
        expect(contrast(shades[shades.length - 1], "#000000")).toBeLessThan(1.5);
        expect(shades).toContain("#0f8a83");
        expect(variationsOf(["#cdeffd", "#d7f7e4"])).toContainEqual(["#cdeffd", "#d7f7e4"]);
    });

    it("brings the old tint switch over as a background color", () => {
        const tinted = "#0f8a83,#0f8a83,55,70,90,1";
        expect(normaliseHeadColor(tinted)).toBe("#0f8a83,#0f8a83,55,70,90");
        expect(normaliseBackColor(undefined, tinted)).toBe("#f1f8f8");
        expect(normaliseBackColor(undefined, "#0f8a83,#0f8a83,55,70,90")).toBe("");
        expect(normaliseBackColor("", tinted)).toBe("");
    });

    it("turns a color into a shade and back", () => {
        for (const hex of ["#0f8a83", "#c62f3b", "#1d5fd6"]) {
            expect(shadeToHex(hexToShade(hex))).toBe(hex);
        }
    });

    it("takes any typed color", () => {
        expect(parseCode("0F8A83")).toBe("#0f8a83");
        expect(parseCode("#ffffff")).toBe("#ffffff");
        expect(parseCode("#12")).toBeNull();
    });
});

describe("Ready-made themes", () => {
    it("are many, each with its own name, as many colors as its list says, and no purple", () => {
        for (const scheme of ["light", "dark"] as const) {
            const names = [...PRESETS[scheme][2], ...PRESETS[scheme][3]].map((preset) => preset.name);
            expect(new Set(names).size).toBe(names.length);
            for (const count of [2, 3] as const) {
                expect(PRESETS[scheme][count].length).toBeGreaterThanOrEqual(32);
                for (const { name, colors } of PRESETS[scheme][count]) {
                    expect(colors, name).toHaveLength(count);
                    for (const color of colors) {
                        expect(color, name).toMatch(/^#[0-9a-f]{6}$/);
                        const [red, green, blue] = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));
                        // Purple: red and blue both well above green.
                        expect(Math.min(red, blue) - green > 40 && blue > red * 0.8, `${name} ${color}`).toBe(false);
                    }
                }
            }
        }
    });
});
