import { OUTLINE } from "../../test/render";
import { listPages, pageIdOf } from "./pages";
import { describe, expect, it } from "vitest";

describe("pages", () => {
    it("lists each module, then each lesson and its topics, in reading order", () => {
        expect(listPages(OUTLINE.modules).map((page) => page.id)).toEqual([
            "1",
            "1.1",
            "1.1.1",
            "1.1.2",
            "1.2",
            "1.2.1",
            "2",
            "2.1",
            "2.1.1",
        ]);
    });

    it("finds the page that shows a node", () => {
        expect(pageIdOf("2.1.3.1.4")).toBe("2.1.3");
        expect(pageIdOf("2.1")).toBe("2.1");
    });
});
