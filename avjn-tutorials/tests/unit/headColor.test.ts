import { headColorName, parseHex, THEMES } from "../../src/components/headerColor/themes";
import { headGradient, normaliseHeadColor } from "../../src/features/settings/headColor";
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

    it("keeps typed colors readable", () => {
        expect(parseHex("0F8A83")).toBe("#0f8a83");
        expect(parseHex("#ffffff")).toBe("#9e9e9e");
        expect(parseHex("#12")).toBeNull();
    });
});
