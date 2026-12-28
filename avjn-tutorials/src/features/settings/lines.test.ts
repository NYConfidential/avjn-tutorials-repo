import { rewriteDeclarations } from "./lines";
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
