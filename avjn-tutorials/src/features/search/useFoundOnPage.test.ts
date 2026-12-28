import { newStore, renderStoreHook } from "../../test/hooks";
import { DEFAULT_OPTIONS, optionsChanged, queryChanged, searchOpened } from "./searchSlice";
import { useFoundOnPage } from "./useFoundOnPage";
import { describe, expect, it } from "vitest";

function found(query: string, options = DEFAULT_OPTIONS, scope: "page" | "all" = "page", area: "code" | "types" = "code") {
    const store = newStore();
    store.dispatch(searchOpened(scope));
    store.dispatch(queryChanged(query));
    store.dispatch(optionsChanged(options));
    return renderStoreHook(() => useFoundOnPage("var span = 1;", area), undefined, store).result.current;
}

describe("useFoundOnPage", () => {
    it("is what is searched for on the page, when the text holds it", () => {
        expect(found(" span ")).toBe("span");
        expect(found("list")).toBe("");
    });

    it("is nothing while the menu is searched, or that area isn't looked in", () => {
        expect(found("span", DEFAULT_OPTIONS, "all")).toBe("");
        expect(found("span", { ...DEFAULT_OPTIONS, code: false })).toBe("");
        const noTypes = { ...DEFAULT_OPTIONS, areas: { ...DEFAULT_OPTIONS.areas, types: false } };
        expect(found("span", noTypes, "page", "types")).toBe("");
    });

    it("is nothing for a regular expression half typed", () => {
        expect(found("sp(", { ...DEFAULT_OPTIONS, regex: true })).toBe("");
    });
});
