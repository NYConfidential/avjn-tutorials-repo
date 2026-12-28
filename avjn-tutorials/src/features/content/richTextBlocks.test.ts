import { toBlocks } from "./richTextBlocks";
import { describe, expect, it } from "vitest";

describe("toBlocks", () => {
    it("splits paragraphs at blank lines, and lists from their lead-in", () => {
        expect(toBlocks("One.\n\nTwo:\n- a\n- b\n1. c\n2. d\n")).toEqual([
            { kind: "p", lines: ["One."] },
            { kind: "p", lines: ["Two:"] },
            { kind: "ul", lines: ["a", "b"] },
            { kind: "ol", lines: ["c", "d"] },
        ]);
    });
});
