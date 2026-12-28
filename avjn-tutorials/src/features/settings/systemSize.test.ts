import { systemScale } from "./systemSize";
import { describe, expect, it, vi } from "vitest";

const size = (fontSize: string) => vi.spyOn(window, "getComputedStyle").mockReturnValue({ fontSize } as CSSStyleDeclaration);

describe("systemScale", () => {
    it("is the reader's text size against the standard 16 px", () => {
        size("20px");

        expect(systemScale()).toBe(125);
        expect(document.querySelector("span")).toBeNull();
    });

    it("is 100 where the size can't be told", () => {
        size("");

        expect(systemScale()).toBe(100);
    });
});
