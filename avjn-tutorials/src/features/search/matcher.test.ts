import { buildMatcher } from "./matcher";
import { DEFAULT_OPTIONS, type SearchOptions } from "./searchSlice";
import { describe, expect, it } from "vitest";

const match = (query: string, options: Partial<SearchOptions> = {}) => buildMatcher(query, { ...DEFAULT_OPTIONS, ...options })!;

describe("buildMatcher", () => {
    it("searches for nothing shorter than two characters", () => {
        expect(buildMatcher(" a ", DEFAULT_OPTIONS)).toBeNull();
    });

    it("finds a phrase across any white space, whatever the case", () => {
        expect(match("async  await").ranges("Async\nAwait, async await")).toEqual([
            [0, 11],
            [13, 24],
        ]);
    });

    it("takes regex characters as they are typed", () => {
        expect(match("a[0].b").test("x = a[0].b;")).toBe(true);
        expect(match("a.b").test("aXb")).toBe(false);
    });

    it("finds each word on its own, leaving out one-letter words beside longer ones", () => {
        const any = match("a record struct", { match: "any" });

        expect(any.ranges("a struct or record")).toEqual([
            [2, 8],
            [12, 18],
        ]);
    });

    it("can keep to the start of words, or to whole words", () => {
        expect(match("list", { part: "starts" }).test("lists")).toBe(true);
        expect(match("list", { part: "starts" }).test("ArrayList")).toBe(false);
        expect(match("list", { part: "word" }).test("lists")).toBe(false);
        expect(match("list", { part: "word" }).test("a List<T>")).toBe(true);
    });

    it("can match case", () => {
        expect(match("List", { matchCase: true }).test("list")).toBe(false);
    });

    it("reads a regular expression as one, and ignores empty matches", () => {
        expect(match("ab+", { regex: true, part: "word" }).ranges("xabbb")).toEqual([[1, 5]]);
        expect(match("z*", { regex: true }).ranges("abc")).toEqual([]);
        expect(() => match("a(", { regex: true })).toThrow(SyntaxError);
    });
});
