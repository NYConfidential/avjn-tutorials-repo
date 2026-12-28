import reducer, {
    DEFAULT_OPTIONS,
    elsewhereOpened,
    firstShown,
    nothingPicked,
    queryChanged,
    resultOpened,
    saveSearchOptions,
    searchClosed,
    searchOpened,
    startReached,
} from "./searchSlice";
import { beforeEach, describe, expect, it, vi } from "vitest";

const fresh = async () => {
    vi.resetModules();
    const slice = await import("./searchSlice");
    return slice.default(undefined, { type: "init" });
};

beforeEach(() => localStorage.clear());

describe("kept search options", () => {
    it("keeps how to match, but not where to look", async () => {
        const chosen = { ...DEFAULT_OPTIONS, matchCase: true, part: "word" as const, titles: false, code: false };

        saveSearchOptions(chosen);

        expect((await fresh()).options).toEqual({ ...DEFAULT_OPTIONS, matchCase: true, part: "word" });
    });

    it("carries over the first version's whole-word choice", async () => {
        localStorage.setItem("csharp-tutorial:search-options", JSON.stringify({ wholeWord: true, regex: true }));

        expect((await fresh()).options).toMatchObject({ part: "word", regex: true });
    });

    it("uses the defaults when the saved ones are broken", async () => {
        localStorage.setItem("csharp-tutorial:search-options:v2", "{");

        expect((await fresh()).options).toEqual(DEFAULT_OPTIONS);
    });
});

describe("searchSlice", () => {
    const open = reducer(reducer(undefined, searchOpened("page")), queryChanged("span"));

    it("remembers that a page search came from the menu", () => {
        const state = reducer(open, resultOpened("1.1.1"));

        expect(state).toMatchObject({ scope: "page", fromMenu: true, start: "1.1.1" });
        expect(reducer(state, startReached()).start).toBeNull();
    });

    it("sends Elsewhere to the whole tutorial's first match", () => {
        const state = reducer(open, elsewhereOpened());

        expect(state).toMatchObject({ scope: "all", toFirst: true, query: "span" });
        expect(reducer(state, firstShown()).toFirst).toBe(false);
    });

    it("clears what was typed on closing", () => {
        expect(reducer(open, searchClosed())).toMatchObject({ open: false, query: "" });
    });

    it("knows when there is nowhere to look", () => {
        const areas = { text: false, types: false, quizzes: false, interview: false };

        expect(nothingPicked({ ...DEFAULT_OPTIONS, titles: false, code: false, areas })).toBe(true);
        expect(nothingPicked({ ...DEFAULT_OPTIONS, areas })).toBe(false);
    });
});
