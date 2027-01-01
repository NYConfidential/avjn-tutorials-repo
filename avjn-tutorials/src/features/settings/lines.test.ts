import type { FontChoices } from "./fontSettingsSlice";
import { applyDeclaration, drawSizes, rewriteDeclarations, rewriteSpaces } from "./lines";
import { describe, expect, it } from "vitest";

describe("rewriteDeclarations", () => {
    it("names a border's width, keeping what it was as the fallback", () => {
        expect(rewriteDeclarations("border: 1px solid var(--border); border-radius: 6px;")).toBe(
            "border: var(--line, 1px) solid var(--border); border-radius: 6px;",
        );
        expect(rewriteDeclarations("--expand-line: 3px solid red;")).toBe("--expand-line: var(--emphasis, 3px) solid red;");
    });

    it("leaves icons drawn with borders, and keeps a box or radio visible", () => {
        expect(rewriteDeclarations("border: 2px solid;", ".tree-action-icon")).toBe("border: 2px solid;");
        expect(rewriteDeclarations("border: 1px solid red;", 'input[type="radio"]')).toBe(
            "border: max(1px, var(--line, 1px)) solid red;",
        );
    });

    it("grows the control heights with the border, once", () => {
        const once = rewriteDeclarations("--control-height: 27px;");
        expect(once).toBe("--control-height: calc(27px + var(--grow, 0px));");
        expect(rewriteDeclarations(once)).toBe(once);
    });
});

describe("rewriteSpaces", () => {
    it("points gaps at the slider of their direction", () => {
        expect(rewriteSpaces("gap: 6px 12px;")).toBe("gap: var(--gap-y, 6px) var(--gap-x, 12px);");
        expect(rewriteSpaces("gap: var(--button-gap);")).toBe(
            "gap: var(--frames-y, var(--button-gap)) var(--frames-x, var(--button-gap));",
        );
        expect(rewriteSpaces("column-gap: var(--space);")).toBe("column-gap: var(--gap-x, 5px);");
    });

    it("replaces the margins above and below a box, and only those", () => {
        expect(rewriteSpaces("margin: 14px 0px 4px;")).toBe("margin: var(--gap-y, 14px) 0px var(--gap-y, 4px);");
        expect(rewriteSpaces("margin-top: -1px; margin-left: auto;")).toBe("margin-top: -1px; margin-left: auto;");
    });

    it("leaves reading text alone, and does its work once", () => {
        expect(rewriteSpaces("margin-bottom: 8px;", ".lesson-page p")).toBe("margin-bottom: 8px;");
        const once = rewriteSpaces("gap: 8px;");
        expect(rewriteSpaces(once)).toBe(once);
    });
});

describe("declare", () => {
    it("sets only what changed, leaving the rest of the rule alone", () => {
        const set: string[][] = [];
        const style = { setProperty: (name: string, value: string) => set.push([name, value]) };
        applyDeclaration(
            style as unknown as CSSStyleDeclaration,
            "font: inherit; gap: 8px;",
            "font: inherit; gap: var(--gap-y, 8px);",
        );
        expect(set).toEqual([["gap", "var(--gap-y, 8px)"]]);
    });
});

describe("drawSizes", () => {
    it("sets the shade's width from its slider, and leaves the style sheets' own until moved", () => {
        const { style } = document.documentElement;
        const draw = (shade?: number) => drawSizes({ density: "auto", densityScale: 100, sizes: { shade } } as FontChoices);

        draw(0);
        expect(style.getPropertyValue("--frame-size")).toBe("0px");
        draw(20);
        expect(style.getPropertyValue("--frame-size")).toBe("8px");
        draw();
        expect(style.getPropertyValue("--frame-size")).toBe("");
    });
});
