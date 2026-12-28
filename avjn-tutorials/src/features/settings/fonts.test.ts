import { CODE_FONTS, findFont, nearestWeight, resolveWeight, strongWeight, TEXT_FONTS, WEIGHT_STEPS } from "./fonts";
import { describe, expect, it } from "vitest";

const arial = findFont(TEXT_FONTS, "arial");

describe("fonts", () => {
    it("draws a weight the font has as it is", () => {
        expect(resolveWeight(arial, 700)).toEqual({ weight: 700, stroke: "0", simulated: false });
    });

    it("makes up a missing weight with an outline on the next lighter one", () => {
        expect(resolveWeight(arial, 600)).toEqual({ weight: 400, stroke: "0.04em", simulated: true });
        expect(resolveWeight(arial, 800)).toEqual({ weight: 700, stroke: "0.02em", simulated: true });
    });

    it("takes the lightest there is, without an outline, for a weight below it", () => {
        expect(resolveWeight(arial, 300)).toEqual({ weight: 400, stroke: "0", simulated: true });
    });

    it("moves an old saved weight to the nearest offered one, the heavier on a tie", () => {
        expect([300, 900, 450].map(nearestWeight)).toEqual([400, 800, 500]);
        expect(WEIGHT_STEPS.map(nearestWeight)).toEqual([...WEIGHT_STEPS]);
    });

    it("keeps strong text heavier than the body", () => {
        expect([400, 500, 800].map(strongWeight)).toEqual([600, 700, 800]);
    });

    it("falls back on the first font for one it doesn't know", () => {
        expect(findFont(CODE_FONTS, "gone")).toBe(CODE_FONTS[0]);
    });
});
