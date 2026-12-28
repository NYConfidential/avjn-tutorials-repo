import { isAbout } from "./related";
import { describe, expect, it } from "vitest";

describe("isAbout", () => {
    it("goes by the first place a question names", () => {
        expect(isAbout(["1.1.1.2.1"], "1.1.1.2")).toBe(true);
        expect(isAbout(["1.1.1.2"], "1.1.1.2")).toBe(true);
        expect(isAbout(["1.1.1.21"], "1.1.1.2")).toBe(false);
        expect(isAbout(["1.1.1.1", "1.1.1.2"], "1.1.1.2")).toBe(false);
        expect(isAbout([], "1.1.1.2")).toBe(false);
    });
});
