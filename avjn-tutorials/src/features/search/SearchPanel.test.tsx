import { appStore, renderApp, stubLayout } from "../../test/content";
import { SearchPanel } from "./SearchPanel";
import { DEFAULT_OPTIONS, optionsChanged, queryChanged, searchOpened } from "./searchSlice";
import type { MenuSearch } from "./useMenuSearch";
import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => void stubLayout());

function found(over: Partial<Record<keyof MenuSearch, unknown>> = {}) {
    const empty = { active: true, hits: [], index: 0, error: "", loading: 0, total: 0, failed: 0, step: vi.fn() };
    return { ...empty, ...over } as unknown as MenuSearch;
}

function show(search: MenuSearch, options = DEFAULT_OPTIONS) {
    const store = appStore();
    store.dispatch(searchOpened("all"));
    store.dispatch(queryChanged("ab"));
    store.dispatch(optionsChanged(options));
    renderApp(<SearchPanel search={search} />, store);
    return store;
}

const status = () => screen.getByRole("status").textContent;

describe("SearchPanel", () => {
    it.each([
        ["where it is among the matches", { hits: [1, 2], index: 1 }, "2 of 2"],
        ["there are none", {}, "No matches."],
        ["it is still looking", { loading: 2, total: 5 }, "Searching…"],
        ["the pattern is bad", { error: "Bad pattern." }, "Bad pattern."],
        ["nothing is searched yet", { active: false }, ""],
    ])("says %s", (_what, over, text) => {
        show(found(over));
        expect(status()).toBe(text);
    });

    it("says how much is still loading and when a file didn't load", () => {
        show(found({ loading: 2, total: 5, failed: 1 }));
        expect(screen.getByText("Loading lessons… 3 of 5")).toBeInTheDocument();
        expect(screen.getByText(/Some files didn't load/)).toBeInTheDocument();
    });

    it("warns when there is nowhere to look", () => {
        const areas = { text: false, types: false, quizzes: false, interview: false };
        show(found(), { ...DEFAULT_OPTIONS, titles: false, code: false, areas });
        expect(screen.getByRole("alert")).toBeInTheDocument();
        expect(status()).toBe("");
    });

    it("steps, types and closes", () => {
        const step = vi.fn();
        const store = show(found({ hits: [1, 2], step }));
        fireEvent.click(screen.getByRole("button", { name: "Next match" }));
        expect(step).toHaveBeenCalledWith(1);
        fireEvent.change(screen.getByRole("searchbox"), { target: { value: "abc" } });
        expect(store.getState().search.query).toBe("abc");
        fireEvent.click(screen.getByRole("button", { name: "Close search" }));
        expect(store.getState().search.open).toBe(false);
    });
});
