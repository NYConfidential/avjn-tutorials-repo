import { PRESETS } from "./presets";
import { describe, expect, it } from "vitest";

const all = Object.values(PRESETS).flatMap((theme) =>
    Object.entries(theme).flatMap(([count, presets]) => presets.map((preset) => ({ ...preset, count: Number(count) }))),
);

describe("the ready-made gradients", () => {
    it("each have a name and as many valid colors as their list says", () => {
        const wrong = all.filter(
            ({ name, colors, count }) =>
                !name || colors.length !== count || !colors.every((color) => /^#[0-9a-f]{6}$/.test(color)),
        );

        expect(wrong).toEqual([]);
    });

    it("don't repeat a name", () => {
        const names = all.map((preset) => preset.name);

        expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
    });
});
