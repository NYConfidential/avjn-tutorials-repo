import { newStore, renderStoreHook } from "../../test/hooks";
import { resultOpened, searchOpened } from "./searchSlice";
import { useResultsOnReturn } from "./useResultsOnReturn";
import { describe, expect, it, vi } from "vitest";

function comeBack(stacked: boolean) {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: stacked } as MediaQueryList);
    const store = newStore();
    store.dispatch(searchOpened("all"));
    store.dispatch(resultOpened("1.1.1"));
    const { rerender } = renderStoreHook(useResultsOnReturn, false as boolean, store);
    rerender(true);
    return store.getState().search.scope;
}

describe("useResultsOnReturn", () => {
    it("goes back to the menu's results when the menu returns on a phone", () => {
        expect(comeBack(true)).toBe("all");
    });

    it("leaves the page's search beside the lesson", () => {
        expect(comeBack(false)).toBe("page");
    });
});
