import { buildMatcher } from "../../src/features/search/matcher";
import { DEFAULT_OPTIONS, type WordPart } from "../../src/features/search/searchSlice";
import { describe, expect, it } from "vitest";

const finds = (part: WordPart, text: string) => buildMatcher("sync", { ...DEFAULT_OPTIONS, part })?.test(text);

describe("the part of a word a search matches", () => {
    it("finds the letters anywhere, at a word's start, or as a whole word", () => {
        expect(finds("contains", "Async methods")).toBe(true);
        expect(finds("starts", "Async methods")).toBe(false);
        expect(finds("starts", "a Synchronous call")).toBe(true);
        expect(finds("word", "a Synchronous call")).toBe(false);
        expect(finds("word", "keep in sync.")).toBe(true);
    });
});
