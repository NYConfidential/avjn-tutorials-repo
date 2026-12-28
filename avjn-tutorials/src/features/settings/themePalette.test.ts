import {
    backLook,
    backStyle,
    contrast,
    darkPartner,
    hardToRead,
    headGradient,
    pageColor,
    paintTheme,
    readable,
    saturate,
    themeVariables,
    vividOf,
} from "./themePalette";
import { describe, expect, it } from "vitest";

const HEAD = "#c98a0c,#c98a0c,55,70,90";

describe("readable colors", () => {
    it("measures contrast as the accessibility rules do", () => {
        expect(contrast("#000000", "#ffffff")).toBeCloseTo(21);
        expect(contrast("#ffffff", "#ffffff")).toBe(1);
    });

    it.each(["#ffee00", "#e8b400", "#0e8fc4", "#111827"])("shades %s until it reads on light and dark pages", (color) => {
        expect(contrast(readable(color, "#ffffff", 7), "#ffffff")).toBeGreaterThanOrEqual(7);
        expect(contrast(readable(color, "#16171d", 7), "#16171d")).toBeGreaterThanOrEqual(7);
    });

    it("grays a color at 0 and leaves it at 50", () => {
        expect(saturate("#c62f3b", 50)).toBe("#c62f3b");
        const gray = saturate("#c62f3b", 0);
        expect(gray.slice(1, 3)).toBe(gray.slice(3, 5));
        expect(saturate("#808080", 100)).toBe("#808080");
    });

    it("reads the Strength from the end of a value", () => {
        expect([vividOf(HEAD), vividOf(`${HEAD},s80`)]).toEqual([50, 80]);
    });
});

describe("a heading's gradient", () => {
    it("is straight or radial, with two colors or three", () => {
        expect(headGradient(HEAD)).toMatch(/^linear-gradient\(90deg,light-dark/);
        expect(headGradient(`${HEAD},r`)).toMatch(/^radial-gradient\(circle at 0% 50%,/);
        expect(headGradient(HEAD).match(/light-dark/g)).toHaveLength(2);
        expect(headGradient(`${HEAD},#2f7d32`).match(/light-dark/g)).toHaveLength(3);
    });

    it("colors every variable the app's blue draws", () => {
        const variables = themeVariables(HEAD);

        expect(variables["--head-bg"]).toBe(headGradient(HEAD));
        expect(Object.values(variables).every(Boolean)).toBe(true);
    });
});

describe("a page background", () => {
    it("follows the theme when pale, and else keeps one look", () => {
        expect(backLook("")).toBe("");
        expect(backLook("#fff6dc")).toBe("");
        expect(backLook("#0f1b30")).toBe("dark");
        expect(backLook("#b7c4d6")).toBe("light");
        expect(backLook("#fff6dc", true)).toBe("light");
    });

    it("gets a deep partner for the dark theme only when pale", () => {
        expect(darkPartner("#0f1b30")).toBe("#0f1b30");
        const partner = darkPartner("#fff6dc");
        expect(contrast(partner, "#b4bcc9")).toBeGreaterThanOrEqual(7);
    });

    it("warns of one that is hard to read on", () => {
        expect(hardToRead("#808080")).toBe(true);
        expect(hardToRead("#0f1b30")).toBe(false);
        expect(hardToRead("#fff6dc")).toBe(false);
    });

    it("draws a gradient over its average color", () => {
        expect(pageColor("linear,160,#000000,#ffffff")).toBe("#808080");
        expect(backStyle("linear,160,#0f1b30,#15384a").image).toBe("linear-gradient(160deg,#0f1b30,#15384a)");
        expect(backStyle("#0f1b30")).toEqual({ color: "#0f1b30", image: "" });
    });
});

describe("paintTheme", () => {
    const root = document.documentElement;
    const variable = (name: string) => root.style.getPropertyValue(name);

    it("writes the colors to the page, and takes them away again", () => {
        paintTheme(HEAD, "#0f1b30");

        expect(variable("--head-bg")).toBe(headGradient(HEAD));
        expect(variable("--bg")).toBe("#0f1b30");
        expect(root.dataset.theme).toBe("dark");
        expect(root).toHaveAttribute("data-theme-color");

        paintTheme("", "");

        expect([variable("--head-bg"), variable("--bg")]).toEqual(["", ""]);
        expect(root).not.toHaveAttribute("data-theme-color");
        expect(root.dataset.force).toBeUndefined();
    });

    it("uses the dark theme's own colors there", () => {
        root.dataset.scheme = "dark";

        paintTheme(HEAD, "#fff6dc", "auto", "#231a14");

        expect(variable("--bg")).toBe("#231a14");
        delete root.dataset.scheme;
        paintTheme("", "");
    });
});
