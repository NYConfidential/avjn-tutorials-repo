import { bringUp } from "./bringUp";
import { describe, expect, it, vi } from "vitest";

/** A part that sits at `before`, and at `after` once scrolled to. */
function part(before: number, after: number) {
    let top = before;
    return Object.assign(document.createElement("div"), {
        getBoundingClientRect: () => ({ top }) as DOMRect,
        scrollIntoView: vi.fn(() => {
            top = after;
        }),
    });
}

describe("bringUp", () => {
    it("says whether anything moved, so a header already there can close its box", () => {
        expect(bringUp(part(300, 0))).toBe(true);
        expect(bringUp(part(1, 0))).toBe(false);
    });
});
