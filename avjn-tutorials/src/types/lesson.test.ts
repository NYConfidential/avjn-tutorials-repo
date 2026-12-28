import { type ContentNode, isSubsection } from "./lesson";
import { describe, expect, it } from "vitest";

describe("isSubsection", () => {
    it("tells the node that holds content from those that group", () => {
        expect(isSubsection({ level: "subsection" } as ContentNode)).toBe(true);
        expect(isSubsection({ level: "section" } as ContentNode)).toBe(false);
    });
});
