import {
    backColorName,
    BACKGROUNDS,
    fromNumbers,
    GRADIENT_PALETTE,
    gradientGroups,
    halfway,
    headColorName,
    hexToShade,
    HUE_MAX,
    hueOf,
    joinBack,
    joinParts,
    PALETTE,
    parseCode,
    shadesOf,
    shadeToHex,
    splitBack,
    splitParts,
    STANDARD,
    THEMES,
    toNumbers,
    variationsOf,
} from "./themes";
import { describe, expect, it } from "vitest";

describe("a heading's value", () => {
    it.each([
        "#c62f3b,#c62f3b,55,70,90",
        "#d0453f,#f08aa0,40,60,45",
        "#d0453f,#f08aa0,55,70,90,r",
        "#d0453f,#f08aa0,55,70,90,#2f7d32",
        "#d0453f,#f08aa0,55,70,90,r,#2f7d32,s80",
    ])("is read and written back unchanged: %s", (value) => {
        expect(joinParts(splitParts(value))).toBe(value);
    });

    it("starts the picker at the app's blue", () => {
        expect(splitParts("")).toMatchObject({ kind: "solid", strength: STANDARD.strength, fade: STANDARD.fade, vivid: 50 });
    });
});

describe("a background's value", () => {
    it("is read and written back unchanged", () => {
        for (const value of ["#fff6dc", "linear,160,#ffffff,#eceff4", "radial,0,#5a2320,#160d0c"]) {
            expect(joinBack(splitBack(value))).toBe(value);
        }
        expect(splitBack("")).toEqual({ kind: "solid", angle: 160, colors: ["#ffffff"] });
    });

    it("has its name, and so does a heading's", () => {
        expect(backColorName(BACKGROUNDS[1].value)).toBe("Gray");
        expect(backColorName("#010203")).toBe("Custom");
        expect(headColorName(THEMES[1].value)).toBe("Crimson");
        expect(headColorName("x")).toBe("Custom");
    });
});

describe("the picker's colors", () => {
    it.each(["#c62f3b", "#1d5fd6", "#2f7d32", "#ffffff", "#000000", "#808080"])(
        "keeps %s through every way of writing it",
        (color) => {
            expect(fromNumbers(toNumbers(color, "rgb"), "rgb")).toBe(color);
            expect(shadeToHex(hexToShade(color))).toBe(color);
        },
    );

    it("keeps typed numbers within their range", () => {
        expect(fromNumbers([999, -5, NaN], "rgb")).toBe("#ff0000");
        expect(fromNumbers([0, 100, 50], "hsl")).toBe("#ff0000");
    });

    it.each([
        ["ABCDEF", "#abcdef"],
        [" #123456 ", "#123456"],
        ["#12345", null],
        ["red", null],
    ])("reads the typed code %j as %j", (typed, color) => {
        expect(parseCode(typed)).toBe(color);
    });

    it("puts a purple at the nearer end of the hue slider", () => {
        expect(hueOf("#8000ff")).toBe(HUE_MAX);
        expect(hueOf("#ff0040")).toBe(0);
    });

    it("shows a color among its shades, pale to deep, and a gradient among its variations", () => {
        const shades = shadesOf("#1d5fd6");

        expect(shades).toHaveLength(10);
        expect(shades).toContain("#1d5fd6");
        expect(new Set(shades).size).toBe(10);
        expect(variationsOf(["#1d5fd6", "#0f8a83"])).toContainEqual(["#1d5fd6", "#0f8a83"]);
        expect(halfway("#000000", "#ffffff")).toBe("#808080");
    });

    it("offers forty gradients of each kind, all in a group", () => {
        for (const all of [GRADIENT_PALETTE.light[2], GRADIENT_PALETTE.dark[3]]) {
            expect(all).toHaveLength(40);
            expect(gradientGroups(all).flatMap((group) => group.colors)).toHaveLength(40);
        }
        expect(PALETTE.light.map((group) => group.colors.length)).toEqual([8, 12, 12, 12, 12, 12, 12]);
    });
});
